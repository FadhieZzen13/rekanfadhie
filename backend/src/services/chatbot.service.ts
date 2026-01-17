import { GoogleGenerativeAI } from '@google/generative-ai';
import prisma from '../config/database';
import { cacheService } from '../config/redis';
import { AppError } from '../middlewares/errorHandler';
import { logger } from '../utils/logger';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const SYSTEM_PROMPT = `You are a helpful campus assistant for UPM (Universitas Pertamina) university. Help students with: 
- Campus navigation and facilities
- Course registration and academic info
- Student services and support
- Mental health resources
- Event information
- Mentorship program guidance
Keep responses friendly, concise (under 200 words), and helpful. If you don't know something specific about UPM, provide general academic guidance.`;

export class ChatbotService {
  // Send message and get AI response
  async sendMessage(userId: string, message: string) {
    try {
      // Get user profile for personalization
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { profile: true },
      });

      const profile = user?.profile as any; // Type assertion for extended fields
      
      // Build personalized context
      let userContext = '';
      if (profile) {
        const contextParts = [];
        if (profile.fullName) contextParts.push(`Student's name: ${profile.fullName}`);
        if (profile.faculty) contextParts.push(`Faculty: ${profile.faculty}`);
        if (profile.year) contextParts.push(`Year: ${profile.year}`);
        if (profile.interests?.length) contextParts.push(`Interests: ${profile.interests.join(', ')}`);
        if (profile.challenges?.length) contextParts.push(`Challenges they face: ${profile.challenges.join(', ')}`);
        if (profile.personality) contextParts.push(`Personality type: ${profile.personality}`);
        userContext = contextParts.length > 0 ? `\n\nStudent Profile:\n${contextParts.join('\n')}` : '';
      }

      // Get last 5 messages for context
      const history = await prisma.chatbotMessage.findMany({
        where: { userId },
        orderBy:  { createdAt: 'desc' },
        take: 5,
      });

      // Build conversation history
      const conversationHistory:  { role: 'user' | 'assistant'; content: string }[] = history
        .reverse()
        .flatMap(msg => [
          { role: 'user' as const, content: msg.message },
          { role: 'assistant' as const, content: msg.response },
        ]);

      // Call Gemini API
      let aiResponse: string;
      try {
        const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
        
        // Build conversation context
        const context = conversationHistory
          .map(msg => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`)
          .join('\n');
        
        const prompt = `${SYSTEM_PROMPT}${userContext}\n\nConversation History:\n${context}\n\nUser: ${message}\n\nAssistant:`;
        
        const result = await model.generateContent(prompt);
        const response = await result.response;
        aiResponse = response.text() || 'I apologize, I could not generate a response.';
      } catch (geminiError: any) {
        logger.error('Gemini API error:', geminiError);
        aiResponse = "I'm having trouble connecting right now. Please try again in a moment.";
      }

      // Store in database
      const chatMessage = await prisma.chatbotMessage.create({
        data: {
          userId,
          message,
          response: aiResponse,
          intent: this.detectIntent(message),
        },
      });

      // Invalidate history cache
      await cacheService. del(`chatbot-history:${userId}`);

      logger.info(`Chatbot response generated for user ${userId}`);

      return {
        id: chatMessage.id,
        message: aiResponse,
        timestamp: chatMessage.createdAt,
      };
    } catch (error:  any) {
      logger.error('Chatbot service error:', error);
      throw new AppError('Failed to process message', 500);
    }
  }

  // Get chat history (paginated with caching)
  async getHistory(userId: string, page: number = 1, limit: number = 20) {
    const cacheKey = `chatbot-history:${userId}: ${page}:${limit}`;
    const cached = await cacheService.get(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all([
      prisma.chatbotMessage.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.chatbotMessage.count({ where: { userId } }),
    ]);

    const result = {
      messages:  messages.reverse(),
      pagination: {
        page,
        limit,
        total,
        pages: Math. ceil(total / limit),
      },
    };

    // Cache for 2 minutes
    await cacheService.set(cacheKey, JSON.stringify(result), 120);

    return result;
  }

  // Clear chat history
  async clearHistory(userId: string) {
    await prisma.chatbotMessage. deleteMany({
      where: { userId },
    });

    // Invalidate cache
    await cacheService.del(`chatbot-history:${userId}`);

    logger.info(`Chatbot history cleared for user ${userId}`);

    return { message: 'Chat history cleared successfully' };
  }

  // Simple intent detection
  private detectIntent(message: string): string {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('register') || lowerMessage.includes('enroll')) {
      return 'registration';
    }
    if (lowerMessage.includes('mentor') || lowerMessage.includes('mentorship')) {
      return 'mentorship';
    }
    if (lowerMessage.includes('schedule') || lowerMessage.includes('class')) {
      return 'schedule';
    }
    if (lowerMessage.includes('help') || lowerMessage.includes('support')) {
      return 'support';
    }
    if (lowerMessage.includes('event') || lowerMessage.includes('activity')) {
      return 'events';
    }
    return 'general';
  }
}