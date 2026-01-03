import apiClient from '@/lib/api-client';

export interface SendMessageData {
  recipientId: string;
  content: string;
}

export const messageService = {
  async sendMessage(data: SendMessageData) {
    const response = await apiClient.post('/messages/send', data);
    return response.data.data;
  },

  async getConversations() {
    const response = await apiClient.get('/messages/conversations');
    return response.data.data;
  },

  async getMessages(conversationId: string, page = 1, limit = 50) {
    const response = await apiClient.get(`/messages/${conversationId}`, {
      params: { page, limit },
    });
    return response.data.data;
  },

  async markAsRead(messageId: string) {
    const response = await apiClient.put(`/messages/${messageId}/read`);
    return response.data.data;
  },

  async markConversationAsRead(conversationId: string) {
    const response = await apiClient.put(`/messages/conversation/${conversationId}/read`);
    return response.data;
  },
};
