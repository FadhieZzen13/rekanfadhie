import { Server as SocketIOServer, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { logger } from '../utils/logger';
import prisma from './database';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userRole?: string;
}

export const initializeSocketIO = (io: SocketIOServer): void => {
  // Authentication middleware for Socket.IO
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];

      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      if (!process.env.JWT_SECRET) {
        return next(new Error('Server configuration error'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET) as {
        id: string;
        role: string;
      };

      socket.userId = decoded.id;
      socket.userRole = decoded.role;

      next();
    } catch (error) {
      logger.error('Socket authentication error:', error);
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    logger.info(`User connected: ${socket.userId}`);

    // Join user's personal room
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }

    // Join conversation room
    socket.on('join_room', async (data: { conversationId: string }) => {
      try {
        const { conversationId } = data;

        // Verify user is part of the conversation
        const participant = await prisma.conversationUser.findFirst({
          where: {
            conversationId,
            userId: socket.userId,
          },
        });

        if (!participant) {
          socket.emit('error', { message: 'You are not part of this conversation' });
          return;
        }

        socket.join(`conversation:${conversationId}`);
        logger.info(`User ${socket.userId} joined conversation ${conversationId}`);

        socket.emit('joined_room', { conversationId });
      } catch (error) {
        logger.error('Error joining room:', error);
        socket.emit('error', { message: 'Failed to join conversation' });
      }
    });

    // Send message
    socket.on('send_message', async (data: {
      conversationId: string;
      content: string;
      type?: 'TEXT' | 'IMAGE' | 'FILE';
    }) => {
      try {
        const { conversationId, content, type = 'TEXT' } = data;

        if (!socket.userId) {
          socket.emit('error', { message: 'Authentication required' });
          return;
        }

        // Verify user is part of the conversation
        const participant = await prisma.conversationUser.findFirst({
          where: {
            conversationId,
            userId: socket.userId,
          },
        });

        if (!participant) {
          socket.emit('error', { message: 'You are not part of this conversation' });
          return;
        }

        // Create message
        const message = await prisma.message.create({
          data: {
            conversationId,
            senderId: socket.userId,
            content,
            type,
          },
          include: {
            sender: {
              select: {
                id: true,
                email: true,
                profile: {
                  select: {
                    fullName: true,
                    avatarUrl: true,
                  },
                },
              },
            },
          },
        });

        // Update conversation
        await prisma.conversation.update({
          where: { id: conversationId },
          data: {
            lastMessage: content,
            lastMessageAt: new Date(),
          },
        });

        // Increment unread count for other participants
        await prisma.conversationUser.updateMany({
          where: {
            conversationId,
            userId: { not: socket.userId },
          },
          data: {
            unreadCount: { increment: 1 },
          },
        });

        // Emit message to all users in the conversation
        io.to(`conversation:${conversationId}`).emit('new_message', message);

        logger.info(`Message sent in conversation ${conversationId} by user ${socket.userId}`);
      } catch (error) {
        logger.error('Error sending message:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Typing indicator
    socket.on('typing', (data: { conversationId: string; isTyping: boolean }) => {
      const { conversationId, isTyping } = data;
      socket.to(`conversation:${conversationId}`).emit('user_typing', {
        userId: socket.userId,
        isTyping,
      });
    });

    // Mark message as read
    socket.on('mark_read', async (data: { messageId: string }) => {
      try {
        const { messageId } = data;

        await prisma.message.update({
          where: { id: messageId },
          data: {
            isRead: true,
            readAt: new Date(),
          },
        });

        const message = await prisma.message.findUnique({
          where: { id: messageId },
          select: { conversationId: true, senderId: true },
        });

        if (message) {
          // Notify sender that message was read
          io.to(`user:${message.senderId}`).emit('message_read', { messageId });
        }
      } catch (error) {
        logger.error('Error marking message as read:', error);
      }
    });

    // Leave conversation
    socket.on('leave_room', (data: { conversationId: string }) => {
      const { conversationId } = data;
      socket.leave(`conversation:${conversationId}`);
      logger.info(`User ${socket.userId} left conversation ${conversationId}`);
    });

    // Disconnect
    socket.on('disconnect', () => {
      logger.info(`User disconnected: ${socket.userId}`);
    });

    // Handle errors
    socket.on('error', (error) => {
      logger.error('Socket error:', error);
    });
  });

  logger.info('Socket.IO initialized successfully');
};

// Helper function to emit notifications to specific users
export const emitNotification = (
  io: SocketIOServer,
  userId: string,
  notification: {
    type: string;
    title: string;
    message: string;
    data?: any;
  }
): void => {
  io.to(`user:${userId}`).emit('notification', notification);
};
