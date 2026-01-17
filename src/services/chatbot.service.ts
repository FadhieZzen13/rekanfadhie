import apiClient from '@/lib/api-client';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  sentiment?: {
    score: number;
    label: string;
  };
}

export interface ChatResponse {
  message: string;
  sentiment?: {
    score: number;
    label: string;
  };
  suggestedActions?: string[];
}

export const chatbotService = {
  async sendMessage(message: string): Promise<ChatResponse> {
    const response = await apiClient.post('/chatbot/query', { message });
    return response.data.data;
  },

  async getHistory(page = 1, limit = 20): Promise<{ messages: ChatMessage[]; total: number }> {
    const response = await apiClient.get('/chatbot/history', {
      params: { page, limit },
    });
    return response.data.data;
  },

  async clearHistory(): Promise<void> {
    await apiClient.delete('/chatbot/history');
  },
};
