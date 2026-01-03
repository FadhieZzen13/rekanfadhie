import apiClient from '@/lib/api-client';

export interface CreateBookingData {
  mentorId: string;
  startTime: string;
  endTime: string;
  message?: string;
}

export type BookingStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'COMPLETED' | 'CANCELLED';

export const bookingService = {
  async requestBooking(data: CreateBookingData) {
    const response = await apiClient.post('/bookings/request', data);
    return response.data.data;
  },

  async getStudentBookings(status?: BookingStatus) {
    const params = status ? `?status=${status}` : '';
    const response = await apiClient.get(`/bookings/student${params}`);
    return response.data.data;
  },

  async getMentorBookings(status?: BookingStatus) {
    const params = status ? `?status=${status}` : '';
    const response = await apiClient.get(`/bookings/mentor${params}`);
    return response.data.data;
  },

  async acceptBooking(bookingId: string, meetingLink?: string) {
    const response = await apiClient.put(`/bookings/${bookingId}/accept`, {
      meetingLink,
    });
    return response.data.data;
  },

  async rejectBooking(bookingId: string, reason?: string) {
    const response = await apiClient.put(`/bookings/${bookingId}/reject`, {
      reason,
    });
    return response.data.data;
  },

  async completeBooking(bookingId: string) {
    const response = await apiClient.put(`/bookings/${bookingId}/complete`);
    return response.data.data;
  },

  async cancelBooking(bookingId: string, reason?: string) {
    const response = await apiClient.put(`/bookings/${bookingId}/cancel`, {
      reason,
    });
    return response.data.data;
  },
};
