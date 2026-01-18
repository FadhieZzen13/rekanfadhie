import apiClient from '@/lib/api-client';

export interface MatchingPreferences {
  skills?: string[];
  availability?: any;
  experienceLevel?: string;
  languages?: string[];
  // Onboarding data for enhanced matching
  faculty?: string;
  interests?: string[];
  challenges?: string[];
  personality?: string;
  commStyle?: string;
  availableDays?: string[];
  timeSlots?: string[];
}

export const matchingService = {
  async getRecommendations(preferences: MatchingPreferences, isMentor: boolean = false) {
    const response = await apiClient.post('/matching/recommend', preferences);
    return response.data.data;
  },
};
