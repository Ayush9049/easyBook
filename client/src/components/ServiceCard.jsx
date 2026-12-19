import { Link } from 'react-router-dom';
import { Clock, ArrowRight } from 'lucide-react';
import { formatCurrency, formatDuration } from '../utils/dateUtils.js';
import GlowCard from './GlowCard.jsx';

export default function ServiceCard({ service, onBookClick }) {
  const category = service.category || 'Maintenance';

  return (
    <GlowCard style={{ height: '100%' }}>
      <article style={{ display: 'flex', flexDirection: 'column', gap: '16px', height: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          <span className="badge category">{category}</span>
          <span className="muted small" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <Clock size={13} /> {formatDuration(service.durationMinutes)}
          </span>
        </div>

        <div style={{ flex: 1 }}>
          <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '6px' }}>{service.title}</h3>
          <p className="muted" style={{ fontSize: '13px', lineHeight: 1.55 }}>
            {service.description || 'Scheduled vehicle service bay appointment.'}
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '14px',
            borderTop: '1px solid var(--border-subtle)',
            gap: '12px',
          }}
        >
          <span style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
            {formatCurrency(service.price)}
          </span>

          {onBookClick ? (
            <button
              type="button"
              onClick={() => onBookClick(service)}
              className="btn btn-primary"
            >
              Book Slot <ArrowRight size={14} />
            </button>
          ) : (
            <Link to={`/book/${service._id}`} className="btn btn-primary">
              Book Slot <ArrowRight size={14} />
            </Link>
          )}
        </div>
      </article>
    </GlowCard>
  );
}
