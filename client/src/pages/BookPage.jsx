import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, LogIn, X } from 'lucide-react';
import { useServices } from '../hooks/useServices.js';
import { useBookings } from '../hooks/useBookings.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCurrency, formatDateISO, formatDuration, formatReadableDate } from '../utils/dateUtils.js';
import SlotPicker from '../components/SlotPicker.jsx';
import DatePicker from '../components/DatePicker.jsx';
import BookingForm from '../components/BookingForm.jsx';
import AlertMessage from '../components/AlertMessage.jsx';
import GlowCard from '../components/GlowCard.jsx';

export default function BookPage() {
  const { serviceId } = useParams();
  const location = useLocation();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { services } = useServices();
  const { fetchAvailability, submitBooking } = useBookings(false);

  const [selectedDate, setSelectedDate] = useState(formatDateISO());
  const [slots, setSlots] = useState([]);
  const [bays, setBays] = useState(['Bay 1', 'Bay 2', 'Bay 3', 'Bay 4']);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [slotDetails, setSlotDetails] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [selectedBay, setSelectedBay] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const service = useMemo(
    () => services.find((s) => s._id === serviceId),
    [services, serviceId]
  );

  useEffect(() => {
    let active = true;
    async function loadSlots() {
      if (!serviceId || !selectedDate) return;
      setLoadingSlots(true);
      setError('');
      setSelectedSlot('');
      setSelectedBay('');
      try {
        const data = await fetchAvailability(serviceId, selectedDate);
        if (active) {
          setSlots(data.allSlots || []);
          setBays(data.bays || ['Bay 1', 'Bay 2', 'Bay 3', 'Bay 4']);
          setBookedSlots(data.bookedSlots || []);
          setSlotDetails(data.slotDetails || []);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || err.message || 'Failed to load available time slots.');
        }
      } finally {
        if (active) setLoadingSlots(false);
      }
    }
    loadSlots();
    return () => {
      active = false;
    };
  }, [serviceId, selectedDate, fetchAvailability]);

  const handleSelectSlot = (slot) => {
    setSelectedSlot(slot);
    setSelectedBay('');
  };

  const handleBookingSubmit = async (formValues) => {
    setSubmitting(true);
    setError('');
    try {
      const created = await submitBooking({
        serviceId,
        date: selectedDate,
        timeSlot: selectedSlot,
        bay: selectedBay,
        ...formValues,
      });
      setConfirmedBooking(created);
      setSelectedSlot('');
      setSelectedBay('');

      // Refresh slot availability without overriding booking confirmation on transient error
      try {
        const updated = await fetchAvailability(serviceId, selectedDate);
        setSlots(updated.allSlots || []);
        setBays(updated.bays || bays);
        setBookedSlots(updated.bookedSlots || []);
        setSlotDetails(updated.slotDetails || []);
      } catch {
        // Availability will refresh on next date change
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not complete booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section>
      <div style={{ marginBottom: '16px' }}>
        <Link to="/" className="btn btn-ghost" style={{ paddingLeft: 0 }}>
          <ArrowLeft size={15} /> Back to Services
        </Link>
      </div>

      <div className="page-header">
        <div>
          <span className="eyebrow">RESERVE SERVICE BAY</span>
          <h1 className="page-title">{service ? service.title : 'Book Vehicle Service'}</h1>
          <p className="page-subtitle">
            {service?.description || 'Pick your preferred date, choose an open bay slot, and enter vehicle details.'}
          </p>
        </div>

        {service && (
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <span className="badge category">
              <Clock size={12} /> {formatDuration(service.durationMinutes)}
            </span>
            <span className="badge confirmed">{formatCurrency(service.price)}</span>
          </div>
        )}
      </div>

      <AlertMessage type="error" message={error} onDismiss={() => setError('')} />

      <div className="two-col-layout equal-height">
        <GlowCard style={{ height: '100%' }} bodyStyle={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div>
            <span className="eyebrow">DATE &amp; BAY AVAILABILITY</span>
            <h2 style={{ fontSize: '18px', fontWeight: 700, marginTop: '4px' }}>Select Date &amp; Time Slot</h2>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="booking-date">
              Appointment Date
            </label>
            <DatePicker
              id="booking-date"
              min={formatDateISO()}
              value={selectedDate}
              onChange={setSelectedDate}
            />
          </div>

          <SlotPicker
            slots={slots}
            bays={bays}
            bookedSlots={bookedSlots}
            slotDetails={slotDetails}
            selectedSlot={selectedSlot}
            selectedBay={selectedBay}
            onSelectSlot={handleSelectSlot}
            onSelectBay={setSelectedBay}
            loading={loadingSlots}
          />
        </GlowCard>

        {isAuthenticated ? (
          <BookingForm
            service={service}
            selectedDate={selectedDate}
            selectedSlot={selectedSlot}
            selectedBay={selectedBay}
            defaultName={user?.name || ''}
            defaultEmail={user?.email || ''}
            onSubmit={handleBookingSubmit}
            submitting={submitting}
          />
        ) : (
          <GlowCard bodyStyle={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <span className="eyebrow">SIGN IN REQUIRED</span>
            <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Sign In to Reserve This Slot</h2>
            <p className="muted small">
              Please sign in to confirm your vehicle service bay booking.
            </p>
            <div>
              <Link
                to="/login"
                state={{ from: location.pathname }}
                className="btn btn-primary"
              >
                <LogIn size={15} /> Sign In to Book
              </Link>
            </div>
          </GlowCard>
        )}
      </div>

      {confirmedBooking && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-confirmed-title"
          onClick={() => setConfirmedBooking(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  className="icon-badge"
                  style={{
                    backgroundColor: 'var(--accent-green-soft)',
                    borderColor: 'rgba(52, 211, 153, 0.3)',
                    color: 'var(--accent-green)',
                  }}
                >
                  <CheckCircle2 size={20} />
                </div>
                <div>
                  <span className="eyebrow">BOOKING SUBMITTED</span>
                  <h2 id="booking-confirmed-title" style={{ fontSize: '20px', fontWeight: 700, marginTop: '2px' }}>
                    Bay Reserved — Pending Confirmation
                  </h2>
                </div>
              </div>
              <button
                type="button"
                className="btn-ghost"
                aria-label="Close confirmation popup"
                onClick={() => setConfirmedBooking(null)}
              >
                <X size={16} />
              </button>
            </div>

            <div className="confirm-details">
              <div className="confirm-row">
                <span className="muted">Status</span>
                <span className={`badge ${confirmedBooking.status || 'pending'}`}>
                  {confirmedBooking.status === 'confirmed' ? 'Confirmed' : 'Pending Approval'}
                </span>
              </div>
              <div className="confirm-row">
                <span className="muted">Service</span>
                <strong>{service?.title || 'Vehicle Service'}</strong>
              </div>
              <div className="confirm-row">
                <span className="muted">Date &amp; Slot</span>
                <strong>
                  {formatReadableDate(confirmedBooking.date)} · {confirmedBooking.timeSlot}
                </strong>
              </div>
              {confirmedBooking.bay && (
                <div className="confirm-row">
                  <span className="muted">Bay</span>
                  <strong>{confirmedBooking.bay}</strong>
                </div>
              )}
              {service && (
                <>
                  <div className="confirm-row">
                    <span className="muted">Timing</span>
                    <strong>{formatDuration(service.durationMinutes)}</strong>
                  </div>
                  <div className="confirm-row">
                    <span className="muted">Total Price</span>
                    <strong>{formatCurrency(service.price)}</strong>
                  </div>
                </>
              )}
              <div
                style={{
                  borderTop: '1px solid var(--border-subtle)',
                  paddingTop: '10px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                <div className="confirm-row">
                  <span className="muted">Vehicle</span>
                  <span>{confirmedBooking.vehicleInfo}</span>
                </div>
                <div className="confirm-row">
                  <span className="muted">Owner</span>
                  <span>{confirmedBooking.customerName}</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setConfirmedBooking(null)}
              >
                Book Another Slot
              </button>
              <Link to="/bookings" className="btn btn-primary">
                {isAdmin ? 'Go to All Bookings' : 'Go to My Bookings'}
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
