import apiClient from './apiClient.js';

export const getBookings = (params) => apiClient.get('/bookings', { params });
export const getAvailability = (serviceId, date) =>
  apiClient.get('/bookings/availability', { params: { serviceId, date } });
export const createBooking = (data) => apiClient.post('/bookings', data);
export const confirmBooking = (id) => apiClient.patch(`/bookings/${id}/confirm`);
export const cancelBooking = (id) => apiClient.patch(`/bookings/${id}/cancel`);
