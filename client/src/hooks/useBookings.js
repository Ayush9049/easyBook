import { useCallback, useEffect, useState } from 'react';
import * as bookingApi from '../api/bookingApi.js';
import { useDemo } from '../context/DemoContext.jsx';
import { SAMPLE_BAYS, SAMPLE_SLOTS } from '../utils/sampleData.js';

const ACTIVE_STATUSES = ['pending', 'confirmed'];

export function useBookings(autoFetch = true) {
  const { demoMode, demoBookings, setDemoBookings, demoServices } = useDemo();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(autoFetch);
  const [error, setError] = useState('');

  const fetchBookings = useCallback(
    async (params = {}) => {
      setLoading(true);
      setError('');
      if (demoMode) {
        let filtered = [...demoBookings];
        if (params.status) {
          filtered = filtered.filter((b) => b.status === params.status);
        }
        if (params.email) {
          const q = params.email.toLowerCase();
          filtered = filtered.filter((b) => b.customerEmail.toLowerCase().includes(q));
        }
        setBookings(filtered);
        setLoading(false);
        return;
      }

      try {
        const res = await bookingApi.getBookings(params);
        setBookings(res.data?.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load bookings from backend API.');
      } finally {
        setLoading(false);
      }
    },
    [demoMode, demoBookings]
  );

  useEffect(() => {
    if (autoFetch) {
      fetchBookings();
    }
  }, [autoFetch, fetchBookings]);

  const fetchAvailability = useCallback(
    async (_serviceId, date) => {
      if (demoMode) {
        const slotDetails = SAMPLE_SLOTS.map((timeSlot) => {
          const bookedBays = demoBookings
            .filter(
              (b) =>
                b.date === date &&
                b.timeSlot === timeSlot &&
                ACTIVE_STATUSES.includes(b.status)
            )
            .map((b) => b.bay || 'Bay 1');
          const availableBays = SAMPLE_BAYS.filter((bay) => !bookedBays.includes(bay));
          return {
            timeSlot,
            bookedBays,
            availableBays,
            openCount: availableBays.length,
            totalBays: SAMPLE_BAYS.length,
            isFull: availableBays.length === 0,
          };
        });
        const bookedSlots = slotDetails.filter((s) => s.isFull).map((s) => s.timeSlot);
        return {
          allSlots: SAMPLE_SLOTS,
          bays: SAMPLE_BAYS,
          bookedSlots,
          slotDetails,
        };
      }
      const res = await bookingApi.getAvailability(_serviceId, date);
      return (
        res.data?.data || {
          allSlots: SAMPLE_SLOTS,
          bays: SAMPLE_BAYS,
          bookedSlots: [],
          slotDetails: [],
        }
      );
    },
    [demoMode, demoBookings]
  );

  const submitBooking = async (payload) => {
    if (demoMode) {
      const bayConflict = demoBookings.some(
        (b) =>
          b.date === payload.date &&
          b.timeSlot === payload.timeSlot &&
          (b.bay || 'Bay 1') === payload.bay &&
          ACTIVE_STATUSES.includes(b.status)
      );
      if (bayConflict) {
        throw new Error(`${payload.bay} is already reserved at ${payload.timeSlot}.`);
      }
      const svc = demoServices.find((s) => s._id === payload.serviceId) || {
        _id: payload.serviceId,
        title: 'Vehicle Service',
      };
      const created = {
        _id: `bkg-${Date.now()}`,
        service: svc,
        ...payload,
        status: 'pending',
      };
      setDemoBookings((prev) => [created, ...prev]);
      return created;
    }

    const res = await bookingApi.createBooking(payload);
    return res.data?.data;
  };

  const confirmBooking = async (id) => {
    if (demoMode) {
      setDemoBookings((prev) =>
        prev.map((b) => (b._id === id ? { ...b, status: 'confirmed' } : b))
      );
      return { emailSent: true };
    }
    const res = await bookingApi.confirmBooking(id);
    await fetchBookings();
    return res.data;
  };

  const cancelBooking = async (id) => {
    if (demoMode) {
      setDemoBookings((prev) =>
        prev.map((b) => (b._id === id ? { ...b, status: 'cancelled' } : b))
      );
      return;
    }
    await bookingApi.cancelBooking(id);
    await fetchBookings();
  };

  return {
    bookings,
    loading,
    error,
    setError,
    fetchBookings,
    fetchAvailability,
    submitBooking,
    confirmBooking,
    cancelBooking,
  };
}
