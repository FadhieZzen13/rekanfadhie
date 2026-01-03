import apiClient from '@/lib/api-client';

export const dashboardService = {
  async getStudentDashboard() {
    const response = await apiClient.get('/dashboard/student');
    return response.data.data;
  },

  async getMentorDashboard() {
    const response = await apiClient.get('/dashboard/mentor');
    return response.data.data;
  },
};
