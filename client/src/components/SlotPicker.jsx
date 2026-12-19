import { Clock, Layers } from 'lucide-react';

export default function SlotPicker({
  slots = [],
  bays = ['Bay 1', 'Bay 2', 'Bay 3', 'Bay 4'],
  bookedSlots = [],
  slotDetails = [],
  selectedSlot,
  selectedBay,
  onSelectSlot,
  onSelectBay,
  loading = false,
}) {
  if (loading) {
    return (
      <p className="muted small" style={{ padding: '16px 0' }}>
        Checking bay availability...
      </p>
    );
  }

  if (slots.length === 0) {
    return (
      <p className="muted small" style={{ padding: '16px 0' }}>
        No service slots configured for this date.
      </p>
    );
  }

  const detailMap = new Map(slotDetails.map((d) => [d.timeSlot, d]));
  const availableSlotCount = slots.filter((slot) => {
    const info = detailMap.get(slot);
    return info ? !info.isFull : !bookedSlots.includes(slot);
  }).length;

  const activeSlotInfo = selectedSlot ? detailMap.get(selectedSlot) : null;
  const bookedBaysForSelected = activeSlotInfo?.bookedBays || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', flex: 1 }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '4px' }}>
          <span className="field-label" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Clock size={14} /> Time Slots (4 Bays / Slot)
          </span>
          <span className="muted small">
            {availableSlotCount} of {slots.length} slots open
          </span>
        </div>

        <div className="slots-list">
          {slots.map((slot) => {
            const info = detailMap.get(slot);
            const openCount = info ? info.openCount : bookedSlots.includes(slot) ? 0 : bays.length;
            const totalBays = info ? info.totalBays : bays.length;
            const isFull = info ? info.isFull : bookedSlots.includes(slot);
            const isSelected = selectedSlot === slot;

            const statusLabel = isFull
              ? 'Booked (4/4 full)'
              : `${openCount}/${totalBays} bays open`;

            return (
              <button
                key={slot}
                type="button"
                disabled={isFull}
                onClick={() => onSelectSlot(slot)}
                className={`slot-btn ${isSelected ? 'selected' : ''}`}
                title={isFull ? 'All 4 bays are booked' : `Select ${slot}`}
              >
                <span>{slot}</span>
                <span className="slot-status">{statusLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {selectedSlot && (
        <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span className="field-label" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Layers size={14} /> Choose Bay for {selectedSlot}
            </span>
            <span className="muted small">
              {bays.length - bookedBaysForSelected.length} of {bays.length} free
            </span>
          </div>

          <div className="bays-grid">
            {bays.map((bay) => {
              const isBayBooked = bookedBaysForSelected.includes(bay);
              const isBaySelected = selectedBay === bay;
              return (
                <button
                  key={bay}
                  type="button"
                  disabled={isBayBooked}
                  onClick={() => onSelectBay(bay)}
                  className={`slot-btn ${isBaySelected ? 'selected' : ''}`}
                >
                  <span>{bay}</span>
                  <span className="slot-status">
                    {isBayBooked ? 'Booked' : isBaySelected ? 'Selected' : 'Open'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
