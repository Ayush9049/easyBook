import { Calendar, Clock, Car, Mail, CheckCircle2, XCircle } from 'lucide-react';
import { formatReadableDate } from '../utils/dateUtils.js';
import GlowCard from './GlowCard.jsx';

const STATUS_LABELS = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  cancelled: 'Cancelled',
};

export default function BookingList({
  bookings = [],
  isAdmin = false,
  onConfirm,
  onCancel,
  confirmingId,
  cancellingId,
}) {
  if (bookings.length === 0) {
    return (
      <GlowCard bodyClassName="empty-state">
        <p style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)' }}>
          No vehicle bookings found
        </p>
        <p className="muted small" style={{ marginTop: '6px' }}>
          Try clearing your filters or book a new vehicle service slot.
        </p>
      </GlowCard>
    );
  }

  return (
    <div className="booking-rows">
      {bookings.map((booking) => {
        const serviceTitle = booking.service?.title || 'Vehicle Service';
        const isPending = booking.status === 'pending';
        const isActive = booking.status === 'pending' || booking.status === 'confirmed';

        return (
          <GlowCard key={booking._id} bodyClassName="booking-row">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: '1 1 320px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 700 }}>{serviceTitle}</h3>
                <span className={`badge ${booking.status}`}>
                  {STATUS_LABELS[booking.status] || booking.status}
                </span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }} className="muted small">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <Calendar size={14} /> {formatReadableDate(booking.date)}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={14} /> {booking.timeSlot}
                  {booking.bay ? ` · ${booking.bay}` : ''}
                </span>
                {booking.vehicleInfo && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-primary)' }}>
                    <Car size={14} /> {booking.vehicleInfo}
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px' }} className="muted small">
                <span>Owner: <strong style={{ color: 'var(--text-primary)' }}>{booking.customerName}</strong></span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <Mail size={13} /> {booking.customerEmail}
                </span>
              </div>

              {booking.notes && (
                <p className="muted small" style={{ fontStyle: 'italic' }}>
                  Note: &ldquo;{booking.notes}&rdquo;
                </p>
              )}
            </div>

            {isActive && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {isAdmin && isPending && onConfirm && (
                  <button
                    type="button"
                    className="btn btn-confirm"
                    disabled={confirmingId === booking._id || cancellingId === booking._id}
                    onClick={() => onConfirm(booking._id)}
                  >
                    <CheckCircle2 size={15} />
                    {confirmingId === booking._id ? 'Confirming...' : 'Confirm Booking'}
                  </button>
                )}

                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={cancellingId === booking._id || confirmingId === booking._id}
                  onClick={() => onCancel(booking._id)}
                >
                  <XCircle size={15} />
                  {cancellingId === booking._id ? 'Cancelling...' : 'Cancel Booking'}
                </button>
              </div>
            )}
          </GlowCard>
        );
      })}
    </div>
  );
}
