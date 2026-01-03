import apiClient from '@/lib/api-client';

export interface MatchingPreferences {
  skills?: string[];
  budget?: {
    min: number;
    max: number;
  };
  availability?: any;
  experienceLevel?: string;
  languages?: string[];
}

export const matchingService = {
  async getRecommendations(preferences: MatchingPreferences) {
    const response = await apiClient.post('/matching/recommend', preferences);
    return response.data.data;
  },
};
