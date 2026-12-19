import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, RotateCcw, LogIn, X } from 'lucide-react';
import { useServices } from '../hooks/useServices.js';
import { useDemo } from '../context/DemoContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import ServiceCard from '../components/ServiceCard.jsx';
import AlertMessage from '../components/AlertMessage.jsx';
import GlowCard from '../components/GlowCard.jsx';

const CATEGORIES = ['All', 'Maintenance', 'Brakes & Tires', 'Diagnostics'];

export default function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { services, loading, error, setError } = useServices();
  const { demoMode, setDemoMode } = useDemo();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [signInPrompt, setSignInPrompt] = useState(null);

  const activeServices = useMemo(() => {
    return services
      .filter((s) => s.isActive !== false)
      .filter((s) => selectedCategory === 'All' || (s.category || 'Maintenance') === selectedCategory)
      .filter((s) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          s.title.toLowerCase().includes(q) ||
          (s.description || '').toLowerCase().includes(q)
        );
      });
  }, [services, selectedCategory, searchQuery]);

  const handleBookClick = (service) => {
    const targetPath = `/book/${service._id}`;
    if (isAuthenticated) {
      navigate(targetPath);
      return;
    }
    setSignInPrompt({
      message: `Please sign in to book a slot for ${service.title}.`,
      redirectTo: targetPath,
    });
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <span className="eyebrow">SERVICE CATALOG</span>
          <h1 className="page-title">Vehicle Maintenance &amp; Bay Booking</h1>
          <p className="page-subtitle">
            Choose a service package to inspect live bay availability and reserve your time slot.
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

      {demoMode && (
        <AlertMessage
          type="info"
          message="Preview Data mode is active — showing sample vehicle services in memory."
        />
      )}

      <div className="toolbar">
        <div className="pill-tabs" role="tablist" aria-label="Service categories">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category}
              className={`pill-tab ${selectedCategory === category ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="toolbar-group">
          <div className="input-wrap">
            <Search size={15} className="input-icon" />
            <input
              type="search"
              className="input-pill with-icon"
              placeholder="Search vehicle services..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {(selectedCategory !== 'All' || searchQuery) && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
            >
              <RotateCcw size={14} /> Reset
            </button>
          )}

          <Link to="/bookings" className="btn btn-secondary">
            View Scheduled Bookings
          </Link>
        </div>
      </div>

      {loading ? (
        <GlowCard bodyClassName="empty-state">Loading vehicle services...</GlowCard>
      ) : activeServices.length === 0 ? (
        <GlowCard bodyClassName="empty-state">
          <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>No matching services found</p>
        </GlowCard>
      ) : (
        <div className="services-grid">
          {activeServices.map((service) => (
            <ServiceCard key={service._id} service={service} onBookClick={handleBookClick} />
          ))}
        </div>
      )}

      {signInPrompt && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="signin-popup-title"
          onClick={() => setSignInPrompt(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
              <div>
                <span className="eyebrow">SIGN IN REQUIRED</span>
                <h2 id="signin-popup-title" style={{ fontSize: '20px', fontWeight: 700, marginTop: '4px' }}>
                  Please sign in
                </h2>
              </div>
              <button
                type="button"
                className="btn-ghost"
                aria-label="Close sign in popup"
                onClick={() => setSignInPrompt(null)}
              >
                <X size={16} />
              </button>
            </div>

            <p className="muted" style={{ fontSize: '14px', marginTop: '10px' }}>
              {signInPrompt.message}
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '22px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSignInPrompt(null)}
              >
                Cancel
              </button>
              <Link
                to="/login"
                state={{ from: signInPrompt.redirectTo }}
                className="btn btn-primary"
              >
                <LogIn size={15} /> Sign In
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
