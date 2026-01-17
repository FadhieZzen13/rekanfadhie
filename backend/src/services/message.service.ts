import prisma from '../config/database';
import { cacheService } from '../config/redis';
import { AppError } from '../middlewares/errorHandler';
import { logger } from '../utils/logger';

export class MessageService {
  async sendMessage(senderId: string, recipientId: string, content: string) {
    // Find or create conversation
    let conversation = await prisma.conversation.findFirst({
      where: {
        participants: {
          every: {
            OR: [
              { userId: senderId },
              { userId: recipientId },
            ],
          },
        },
      },
      include: {
        participants: true,
      },
    });

    // Check if both users are participants
    if (conversation) {
      const participantIds = conversation.participants.map(p => p.userId);
      if (!participantIds.includes(senderId) || !participantIds.includes(recipientId)) {
        conversation = null;
      }
    }

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          participants: {
            create: [
              { userId: senderId },
              { userId: recipientId },
            ],
          },
        },
        include: {
          participants: true,
        },
      });
    }

    // Create message
    const message = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId,
        content,
      },
      include: {
        sender: {
          include: {
            profile: true,
          },
        },
      },
    });

    // Update conversation lastMessage
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: {
        lastMessage: content,
        lastMessageAt: new Date(),
      },
    });

    // Invalidate cache
    await Promise.all([
      cacheService.del(`conversations:${senderId}`),
      cacheService.del(`conversations:${recipientId}`),
      cacheService.del(`messages:${conversation.id}`),
    ]);

    logger.info(`Message sent from ${senderId} to ${recipientId}`);

    return message;
  }

  async getConversations(userId: string) {
    const cacheKey = `conversations:${userId}`;
    const cached = await cacheService.get(cacheKey);

    if (cached) {
      return cached;
    }

    const conversationUsers = await prisma.conversationUser.findMany({
      where: {
        userId,
      },
      include: {
        conversation: {
          include: {
            participants: {
              include: {
                user: {
                  include: {
                    profile: true,
                  },
                },
              },
            },
            messages: {
              orderBy: {
                createdAt: 'desc',
              },
              take: 1,
            },
          },
        },
      },
      orderBy: {
        conversation: {
          lastMessageAt: 'desc',
        },
      },
    });

    // Format conversations with unread count
    const formattedConversations = await Promise.all(
      conversationUsers.map(async (convUser) => {
        const conv = convUser.conversation;
        const otherParticipant = conv.participants.find(p => p.userId !== userId);

        return {
          id: conv.id,
          otherParticipant: otherParticipant
            ? {
                id: otherParticipant.user.id,
                email: otherParticipant.user.email,
                role: otherParticipant.user.role,
                profile: otherParticipant.user.profile,
              }
            : null,
          lastMessage: conv.messages[0] || null,
          lastMessageAt: conv.lastMessageAt,
          unreadCount: convUser.unreadCount,
        };
      })
    );

    await cacheService.set(cacheKey, formattedConversations, 120); // 2 minutes

    return formattedConversations;
  }

  async getMessages(conversationId: string, userId: string, page: number, limit: number) {
    // Verify user is participant
    const conversationUser = await prisma.conversationUser.findFirst({
      where: {
        conversationId,
        userId,
      },
    });

    if (!conversationUser) {
      throw new AppError('You are not a participant in this conversation', 403);
    }

    const skip = (page - 1) * limit;

    const messages = await prisma.message.findMany({
      where: {
        conversationId,
      },
      include: {
        sender: {
          include: {
            profile: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      skip,
      take: limit,
    });

    const total = await prisma.message.count({
      where: { conversationId },
    });

    return {
      messages: messages.reverse(), // Reverse to show oldest first
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async markAsRead(messageId: string, userId: string) {
    const message = await prisma.message.findUnique({
      where: { id: messageId },
    });

    if (!message) {
      throw new AppError('Message not found', 404);
    }

    // Only mark as read if the user is not the sender
    if (message.senderId === userId) {
      throw new AppError('Cannot mark your own message as read', 400);
    }

    const updatedMessage = await prisma.message.update({
      where: { id: messageId },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    // Update unread count for the user
    await prisma.conversationUser.updateMany({
      where: {
        conversationId: message.conversationId,
        userId,
      },
      data: {
        unreadCount: {
          decrement: 1,
        },
      },
    });

    // Invalidate conversation cache
    await cacheService.del(`conversations:${userId}`);

    return updatedMessage;
  }

  async markConversationAsRead(conversationId: string, userId: string) {
    // Verify user is participant
    const conversationUser = await prisma.conversationUser.findFirst({
      where: {
        conversationId,
        userId,
      },
    });

    if (!conversationUser) {
      throw new AppError('You are not a participant in this conversation', 403);
    }

    // Mark all unread messages as read (messages not sent by user)
    await prisma.message.updateMany({
      where: {
        conversationId,
        senderId: { not: userId },
        isRead: false,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    // Reset unread count
    await prisma.conversationUser.update({
      where: { id: conversationUser.id },
      data: {
        unreadCount: 0,
      },
    });

    // Invalidate cache
    await Promise.all([
      cacheService.del(`conversations:${userId}`),
      cacheService.del(`messages:${conversationId}`),
    ]);

    logger.info(`Conversation ${conversationId} marked as read by user ${userId}`);
  }
}
