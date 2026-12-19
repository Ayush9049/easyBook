import { useEffect, useState } from 'react';
import { CalendarCheck2, Clock } from 'lucide-react';
import { formatCurrency, formatDuration } from '../utils/dateUtils.js';
import GlowCard from './GlowCard.jsx';

export default function BookingForm({
  service,
  selectedDate,
  selectedSlot,
  selectedBay,
  defaultName = '',
  defaultEmail = '',
  onSubmit,
  submitting,
}) {
  const [customerName, setCustomerName] = useState(defaultName);
  const [customerEmail, setCustomerEmail] = useState(defaultEmail);

  useEffect(() => {
    if (defaultName) setCustomerName(defaultName);
    if (defaultEmail) setCustomerEmail(defaultEmail);
  }, [defaultName, defaultEmail]);
  const [vehicleInfo, setVehicleInfo] = useState('');
  const [notes, setNotes] = useState('');
  const [validationError, setValidationError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (!selectedSlot) {
      setValidationError('Please select an available time slot first.');
      return;
    }
    if (!selectedBay) {
      setValidationError('Please choose an open service bay (Bay 1–Bay 4).');
      return;
    }
    if (customerName.trim().length < 2) {
      setValidationError('Please enter your full name.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(customerEmail.trim())) {
      setValidationError('Please enter a valid email address.');
      return;
    }
    if (vehicleInfo.trim().length < 3) {
      setValidationError('Please enter your vehicle make/model or registration number.');
      return;
    }

    await onSubmit({
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      vehicleInfo: vehicleInfo.trim(),
      notes: notes.trim(),
    });
  };

  return (
    <GlowCard style={{ height: '100%' }}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', height: '100%' }}>
      <div>
        <span className="eyebrow">VEHICLE & OWNER DETAILS</span>
        <h2 style={{ fontSize: '18px', fontWeight: 700, marginTop: '4px' }}>Confirm Your Bay Reservation</h2>
      </div>

      {validationError && (
        <div className="alert error" style={{ marginBottom: 0 }}>
          <span>{validationError}</span>
        </div>
      )}

      <div className="field-group">
        <label className="field-label" htmlFor="customerName">
          Full Name *
        </label>
        <input
          id="customerName"
          type="text"
          className="field-input"
          placeholder="e.g., Aarav Mehta"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          required
        />
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="customerEmail">
          Email Address *
        </label>
        <input
          id="customerEmail"
          type="email"
          className="field-input"
          placeholder="e.g., aarav@example.com"
          value={customerEmail}
          onChange={(e) => setCustomerEmail(e.target.value)}
          required
        />
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="vehicleInfo">
          Vehicle Model & Plate *
        </label>
        <input
          id="vehicleInfo"
          type="text"
          className="field-input"
          placeholder="e.g., 2022 Honda Civic — MH12AB4821"
          value={vehicleInfo}
          onChange={(e) => setVehicleInfo(e.target.value)}
          required
        />
      </div>

      <div className="field-group">
        <label className="field-label" htmlFor="notes">
          Service Notes (Optional)
        </label>
        <textarea
          id="notes"
          rows={3}
          className="field-input"
          placeholder="Any specific issues or requests for the mechanic..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <div
        style={{
          backgroundColor: 'var(--bg-input)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-md)',
          padding: '14px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          fontSize: '13px',
          marginTop: 'auto',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
          <span className="muted">Selected Schedule</span>
          <span style={{ fontWeight: 600 }}>
            {selectedDate}
            {selectedSlot ? ` · ${selectedSlot}` : ' (No slot)'}
            {selectedBay ? ` · ${selectedBay}` : ''}
          </span>
        </div>

        {service && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
              <span className="muted" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Clock size={13} /> Service Timing
              </span>
              <span style={{ fontWeight: 600 }}>{formatDuration(service.durationMinutes)}</span>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                paddingTop: '10px',
                borderTop: '1px solid var(--border-subtle)',
              }}
            >
              <span className="muted">Total Price</span>
              <span style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
                {formatCurrency(service.price)}
              </span>
            </div>
          </>
        )}
      </div>

      <button type="submit" className="btn btn-primary" disabled={submitting || !selectedSlot || !selectedBay}>
        <CalendarCheck2 size={16} />
        {submitting ? 'Confirming Booking...' : 'Confirm Vehicle Booking'}
      </button>
      </form>
    </GlowCard>
  );
}
