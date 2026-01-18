import apiClient from '@/lib/api-client';

export interface UpdateProfileData {
  fullName?: string;
  bio?: string;
  location?: string;
  phoneNumber?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  studentId?: string;
  faculty?: string;
  year?: string;
  program?: string;
  interests?: string[];
  aboutYou?: string;
  challenges?: string[];
  otherChallenge?: string;
  personality?: string;
  availableDays?: string[];
  timeSlots?: string[];
  commStyle?: string[];
  // Mentor-specific fields
  expertise?: string[];
  mentoringApproach?: string;
  availability?: Record<string, string[]>;
  meetingLocations?: string[];
  commitment?: string;
  menteeCapacity?: string;
  whyMentor?: string;
  challengeOvercome?: string;
  goodMentor?: string;
  motto?: string;
}

export const userService = {
  async getProfile() {
    const response = await apiClient.get('/users/profile');
    return response.data.data;
  },

  async updateProfile(data: UpdateProfileData) {
    const response = await apiClient.put('/users/profile', data);
    if (response.data.success) {
      // Update local storage
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      user.profile = { ...user.profile, ...data };
      localStorage.setItem('user', JSON.stringify(user));
    }
    return response.data.data;
  },

  async uploadAvatar(file: File) {
    const formData = new FormData();
    formData.append('avatar', file);

    const response = await apiClient.post('/users/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data;
  },

  async getUserById(userId: string) {
    const response = await apiClient.get(`/users/${userId}`);
    return response.data.data;
  },
};
