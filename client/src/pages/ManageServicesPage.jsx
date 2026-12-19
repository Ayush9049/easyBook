import { useState } from 'react';
import { Plus, Trash2, Power } from 'lucide-react';
import { useServices } from '../hooks/useServices.js';
import { useDemo } from '../context/DemoContext.jsx';
import { formatCurrency, formatDuration } from '../utils/dateUtils.js';
import AlertMessage from '../components/AlertMessage.jsx';
import GlowCard from '../components/GlowCard.jsx';

const INITIAL_FORM = {
  title: '',
  category: 'Maintenance',
  description: '',
  durationValue: 45,
  durationUnit: 'minutes',
  price: 999,
};

export default function ManageServicesPage() {
  const { services, loading, error, setError, addService, editService, removeService } = useServices();
  const { demoMode, setDemoMode } = useDemo();

  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');

    if (form.title.trim().length < 2) {
      setError('Service title must be at least 2 characters.');
      return;
    }

    const rawDuration = Number(form.durationValue);
    const durationMinutes =
      form.durationUnit === 'hours' ? Math.round(rawDuration * 60) : Math.round(rawDuration);

    if (!Number.isFinite(durationMinutes) || durationMinutes < 15 || durationMinutes > 1440) {
      setError('Duration must be between 15 minutes (0.25 hrs) and 24 hours.');
      return;
    }

    setSaving(true);
    try {
      await addService({
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim(),
        durationMinutes,
        price: Number(form.price),
        isActive: true,
      });
      setForm(INITIAL_FORM);
      setFeedback('Vehicle service added to catalog.');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to add service.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (service) => {
    setError('');
    try {
      await editService(service._id, { isActive: !service.isActive });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update service status.');
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await removeService(id);
      setFeedback('Service removed.');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to delete service.');
    }
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <span className="eyebrow">WORKSHOP MANAGEMENT</span>
          <h1 className="page-title">Manage Vehicle Services</h1>
          <p className="page-subtitle">
            Add new workshop packages, toggle bay availability, or remove outdated services.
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

      <AlertMessage type="success" message={feedback} onDismiss={() => setFeedback('')} />

      <div className="two-col-layout">
        <GlowCard>
          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div>
            <span className="eyebrow">NEW PACKAGE</span>
            <h2 style={{ fontSize: '18px', fontWeight: 700, marginTop: '4px' }}>Add Vehicle Service</h2>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="svc-title">
              Service Name *
            </label>
            <input
              id="svc-title"
              type="text"
              className="field-input"
              placeholder="e.g., Ceramic Wash & Interior Detailing"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              required
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="svc-category">
              Category
            </label>
            <select
              id="svc-category"
              className="field-input"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            >
              <option value="Maintenance">Maintenance</option>
              <option value="Brakes & Tires">Brakes &amp; Tires</option>
              <option value="Diagnostics">Diagnostics</option>
            </select>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="svc-duration">
              Duration
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: '8px' }}>
              <input
                id="svc-duration"
                type="number"
                min={form.durationUnit === 'hours' ? 0.25 : 15}
                max={form.durationUnit === 'hours' ? 24 : 1440}
                step={form.durationUnit === 'hours' ? '0.25' : '5'}
                className="field-input"
                value={form.durationValue}
                onChange={(e) => setForm((f) => ({ ...f, durationValue: e.target.value }))}
                required
              />
              <select
                aria-label="Duration unit"
                className="field-input"
                value={form.durationUnit}
                onChange={(e) => {
                  const nextUnit = e.target.value;
                  setForm((f) => {
                    if (f.durationUnit === nextUnit) return f;
                    const current = Number(f.durationValue) || 0;
                    const converted =
                      nextUnit === 'hours'
                        ? Number((current / 60).toFixed(2))
                        : Math.round(current * 60);
                    return { ...f, durationUnit: nextUnit, durationValue: converted };
                  });
                }}
              >
                <option value="minutes">Minutes</option>
                <option value="hours">Hours</option>
              </select>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="svc-price">
              Price (₹)
            </label>
            <input
              id="svc-price"
              type="number"
              min={0}
              className="field-input"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              required
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="svc-desc">
              Description
            </label>
            <textarea
              id="svc-desc"
              rows={3}
              className="field-input"
              placeholder="What's included in this vehicle service..."
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Plus size={16} />
            {saving ? 'Adding...' : 'Add Service'}
          </button>
          </form>
        </GlowCard>

        <div className="booking-rows">
          {loading ? (
            <GlowCard bodyClassName="empty-state">Loading services...</GlowCard>
          ) : services.length === 0 ? (
            <GlowCard bodyClassName="empty-state">No services created yet.</GlowCard>
          ) : (
            services.map((service) => (
              <GlowCard key={service._id} bodyClassName="booking-row">
                <div style={{ flex: '1 1 240px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: 700 }}>{service.title}</h3>
                    <span className={`badge ${service.isActive !== false ? 'active' : 'inactive'}`}>
                      {service.isActive !== false ? 'Active' : 'Paused'}
                    </span>
                  </div>
                  <p className="muted small" style={{ marginTop: '4px' }}>
                    {service.category || 'Maintenance'} · {formatDuration(service.durationMinutes)} · {formatCurrency(service.price)}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handleToggleActive(service)}
                    title="Toggle Active Status"
                  >
                    <Power size={14} />
                    {service.isActive !== false ? 'Pause' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => handleDelete(service._id)}
                    title="Delete Service"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </GlowCard>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
