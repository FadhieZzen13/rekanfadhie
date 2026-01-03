import apiClient from '@/lib/api-client';

export interface MentorFilters {
  skills?: string[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  isVerified?: boolean;
  page?: number;
  limit?: number;
}

export interface UpdateMentorProfileData {
  expertise?: string[];
  hourlyRate?: number;
  currency?: string;
  yearsExperience?: number;
  languages?: string[];
  bio?: string;
  company?: string;
  jobTitle?: string;
}

export const mentorService = {
  async getMentors(filters: MentorFilters = {}) {
    const params = new URLSearchParams();
    
    if (filters.skills?.length) {
      filters.skills.forEach(skill => params.append('skills', skill));
    }
    if (filters.minPrice) params.append('minPrice', filters.minPrice.toString());
    if (filters.maxPrice) params.append('maxPrice', filters.maxPrice.toString());
    if (filters.minRating) params.append('minRating', filters.minRating.toString());
    if (filters.isVerified !== undefined) params.append('isVerified', filters.isVerified.toString());
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());

    const response = await apiClient.get(`/mentors?${params.toString()}`);
    return response.data.data;
  },

  async getMentorById(mentorId: string) {
    const response = await apiClient.get(`/mentors/${mentorId}`);
    return response.data.data;
  },

  async updateMentorProfile(data: UpdateMentorProfileData) {
    const response = await apiClient.put('/mentors/profile', data);
    return response.data.data;
  },

  async updateAvailability(availability: any) {
    const response = await apiClient.put('/mentors/availability', { availability });
    return response.data.data;
  },

  async verifyMentor(mentorId: string) {
    const response = await apiClient.post('/mentors/verify', { mentorId });
    return response.data.data;
  },
};
