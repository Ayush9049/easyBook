import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export default function AlertMessage({ type = 'error', message, onDismiss }) {
  if (!message) return null;

  const Icon = type === 'success' ? CheckCircle2 : type === 'info' ? Info : AlertCircle;

  return (
    <div className={`alert ${type}`} role="alert">
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <Icon size={17} />
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          className="btn-ghost"
          onClick={onDismiss}
          aria-label="Dismiss message"
          style={{ padding: '4px' }}
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}
