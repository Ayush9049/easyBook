import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useBookings } from '../hooks/useBookings.js';
import { useDemo } from '../context/DemoContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import BookingList from '../components/BookingList.jsx';
import AlertMessage from '../components/AlertMessage.jsx';
import GlowCard from '../components/GlowCard.jsx';

const STATUS_TABS = [
  { key: 'all', label: 'All Bookings' },
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'cancelled', label: 'Cancelled' },
];

export default function MyBookingsPage() {
  const { bookings, loading, error, setError, confirmBooking, cancelBooking } = useBookings(true);
  const { demoMode, setDemoMode } = useDemo();
  const { isAdmin } = useAuth();
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmingId, setConfirmingId] = useState('');
  const [cancellingId, setCancellingId] = useState('');
  const [feedback, setFeedback] = useState('');
  const [emailPreviewUrl, setEmailPreviewUrl] = useState('');

  const stats = useMemo(() => {
    const total = bookings.length;
    const pending = bookings.filter((b) => b.status === 'pending').length;
    const confirmed = bookings.filter((b) => b.status === 'confirmed').length;
    const cancelled = bookings.filter((b) => b.status === 'cancelled').length;
    return { total, pending, confirmed, cancelled };
  }, [bookings]);

  const visibleBookings = useMemo(() => {
    return bookings
      .filter((b) => statusFilter === 'all' || b.status === statusFilter)
      .filter((b) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          (b.customerName || '').toLowerCase().includes(q) ||
          (b.customerEmail || '').toLowerCase().includes(q) ||
          (b.vehicleInfo || '').toLowerCase().includes(q)
        );
      });
  }, [bookings, statusFilter, searchQuery]);

  const handleConfirm = async (id) => {
    setConfirmingId(id);
    setFeedback('');
    setEmailPreviewUrl('');
    setError('');
    try {
      const result = await confirmBooking(id);
      if (result?.emailSent) {
        setFeedback('Booking confirmed and confirmation email sent to customer.');
        if (result.emailPreviewUrl) {
          setEmailPreviewUrl(result.emailPreviewUrl);
        }
      } else {
        setFeedback('Booking confirmed (email delivery was skipped).');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to confirm booking.');
    } finally {
      setConfirmingId('');
    }
  };

  const handleCancel = async (id) => {
    setCancellingId(id);
    setFeedback('');
    setError('');
    try {
      await cancelBooking(id);
      setFeedback('Booking cancelled. That service bay slot is now open again.');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to cancel booking.');
    } finally {
      setCancellingId('');
    }
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <span className="eyebrow">SCHEDULE TRACKER</span>
          <h1 className="page-title">{isAdmin ? 'All Workshop Bookings' : 'My Vehicle Bookings'}</h1>
          <p className="page-subtitle">
            {isAdmin
              ? 'Review new bookings, confirm pending bay reservations, or manage cancellations.'
              : 'Track your vehicle service reservations and manage upcoming bays.'}
          </p>
        </div>
      </div>

      {error && (
        <div className="alert error" style={{ flexWrap: 'wrap' }}>
          <span>{error}</span>
          {!demoMode && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setError('');
                setDemoMode(true);
              }}
            >
              Load Preview Data
            </button>
          )}
        </div>
      )}

      <AlertMessage
        type="success"
        message={
          feedback ? (
            <span>
              {feedback}{' '}
              {emailPreviewUrl && (
                <a
                  href={emailPreviewUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ textDecoration: 'underline', fontWeight: 600 }}
                >
                  View Test Email
                </a>
              )}
            </span>
          ) : (
            ''
          )
        }
        onDismiss={() => {
          setFeedback('');
          setEmailPreviewUrl('');
        }}
      />

      <div className="stats-grid">
        <GlowCard>
          <div className="stat-label" style={{ marginTop: 0 }}>Total Bookings</div>
          <div className="stat-value" style={{ marginTop: '6px' }}>{stats.total}</div>
        </GlowCard>

        <GlowCard>
          <div className="stat-label" style={{ marginTop: 0 }}>New / Pending</div>
          <div className="stat-value" style={{ marginTop: '6px' }}>{stats.pending}</div>
        </GlowCard>

        <GlowCard>
          <div className="stat-label" style={{ marginTop: 0 }}>Confirmed Bays</div>
          <div className="stat-value" style={{ marginTop: '6px' }}>{stats.confirmed}</div>
        </GlowCard>

        <GlowCard>
          <div className="stat-label" style={{ marginTop: 0 }}>Cancelled</div>
          <div className="stat-value" style={{ marginTop: '6px' }}>{stats.cancelled}</div>
        </GlowCard>
      </div>

      <div className="toolbar">
        <div className="pill-tabs" role="tablist" aria-label="Booking status filter">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab.key}
              className={`pill-tab ${statusFilter === tab.key ? 'active' : ''}`}
              onClick={() => setStatusFilter(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="input-wrap">
          <Search size={15} className="input-icon" />
          <input
            type="search"
            className="input-pill with-icon"
            placeholder="Search email, owner, or plate..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <GlowCard bodyClassName="empty-state">Loading bookings...</GlowCard>
      ) : (
        <BookingList
          bookings={visibleBookings}
          isAdmin={isAdmin}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
          confirmingId={confirmingId}
          cancellingId={cancellingId}
        />
      )}
    </section>
  );
}
