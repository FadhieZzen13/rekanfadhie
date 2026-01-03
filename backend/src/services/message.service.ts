import prisma from '../config/database';
import { cacheService } from '../config/redis';
import { AppError } from '../middlewares/errorHandler';
import { logger } from '../utils/logger';

export class MessageService {
  async sendMessage(senderId: string, recipientId: string, content: string) {
    // Find or create conversation
    let conversation = await prisma.conversation.findFirst({
      where: {
        OR: [
          {
            participant1Id: senderId,
            participant2Id: recipientId,
          },
          {
            participant1Id: recipientId,
            participant2Id: senderId,
          },
        ],
      },
    });

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          participant1Id: senderId,
          participant2Id: recipientId,
        },
      });
    }

    // Create message
    const message = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId,
        recipientId,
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
      return JSON.parse(cached);
    }

    const conversations = await prisma.conversation.findMany({
      where: {
        OR: [
          { participant1Id: userId },
          { participant2Id: userId },
        ],
      },
      include: {
        participant1: {
          include: {
            profile: true,
          },
        },
        participant2: {
          include: {
            profile: true,
          },
        },
        messages: {
          orderBy: {
            createdAt: 'desc',
          },
          take: 1,
        },
      },
      orderBy: {
        lastMessageAt: 'desc',
      },
    });

    // Format conversations with unread count
    const formattedConversations = await Promise.all(
      conversations.map(async (conv) => {
        const otherParticipant =
          conv.participant1Id === userId ? conv.participant2 : conv.participant1;

        const unreadCount = await prisma.message.count({
          where: {
            conversationId: conv.id,
            recipientId: userId,
            isRead: false,
          },
        });

        return {
          id: conv.id,
          otherParticipant: {
            id: otherParticipant.id,
            email: otherParticipant.email,
            role: otherParticipant.role,
            profile: otherParticipant.profile,
          },
          lastMessage: conv.messages[0] || null,
          lastMessageAt: conv.lastMessageAt,
          unreadCount,
        };
      })
    );

    await cacheService.set(cacheKey, JSON.stringify(formattedConversations), 120); // 2 minutes

    return formattedConversations;
  }

  async getMessages(conversationId: string, userId: string, page: number, limit: number) {
    // Verify user is participant
    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation) {
      throw new AppError('Conversation not found', 404);
    }

    if (
      conversation.participant1Id !== userId &&
      conversation.participant2Id !== userId
    ) {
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

    if (message.recipientId !== userId) {
      throw new AppError('You can only mark your own messages as read', 403);
    }

    const updatedMessage = await prisma.message.update({
      where: { id: messageId },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    // Invalidate conversation cache
    await cacheService.del(`conversations:${userId}`);

    return updatedMessage;
  }

  async markConversationAsRead(conversationId: string, userId: string) {
    // Verify user is participant
    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation) {
      throw new AppError('Conversation not found', 404);
    }

    if (
      conversation.participant1Id !== userId &&
      conversation.participant2Id !== userId
    ) {
      throw new AppError('You are not a participant in this conversation', 403);
    }

    // Mark all unread messages as read
    await prisma.message.updateMany({
      where: {
        conversationId,
        recipientId: userId,
        isRead: false,
      },
      data: {
        isRead: true,
        readAt: new Date(),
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
