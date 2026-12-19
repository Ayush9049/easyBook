import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import AlertMessage from '../components/AlertMessage.jsx';
import TechText from '../components/TechText.jsx';
import GlowCard from '../components/GlowCard.jsx';

export default function LoginPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const loggedUser =
        mode === 'login'
          ? await login({ email: email.trim(), password })
          : await register({ name: name.trim(), email: email.trim(), password });

      if (location.state?.from) {
        navigate(redirectTo, { replace: true });
      } else {
        navigate(loggedUser.role === 'admin' ? '/bookings' : '/', { replace: true });
      }
    } catch (err) {
      const errCode = err.response?.data?.code || err.code;
      if (mode === 'login' && errCode === 'USER_NOT_FOUND') {
        setError('Please register your account before signing in.');
      } else {
        setError(err.response?.data?.message || err.message || 'Authentication failed.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section style={{ maxWidth: '480px', margin: '8px auto 24px' }}>
      <div style={{ width: '100%', height: '116px', marginBottom: '8px' }}>
        <TechText
          text="easyBook"
          fontWeight={700}
          fontSize={84}
          color="#f8fafc"
          accentColor="#60a5fa"
          reveal="letter"
          dashLength={4}
          dashGap={2}
          specks={15}
          intro="none"
          introDuration={2}
          clickKick
          guides={false}
        />
      </div>
      <GlowCard bodyStyle={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div>
          <span className="eyebrow">ACCOUNT ACCESS</span>
          <h1 style={{ fontSize: '22px', fontWeight: 700, marginTop: '4px' }}>
            {mode === 'login' ? 'Sign In to easyBook' : 'Create Account'}
          </h1>
          <p className="muted small" style={{ marginTop: '4px' }}>
            {mode === 'login'
              ? 'Sign in with your email and password to manage vehicle service bookings.'
              : 'Create an account to reserve and track vehicle service bays.'}
          </p>
        </div>

        <div className="pill-tabs" role="tablist" style={{ alignSelf: 'flex-start' }}>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`pill-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={`pill-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
            }}
          >
            Register
          </button>
        </div>

        <AlertMessage type="error" message={error} onDismiss={() => setError('')} />

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {mode === 'register' && (
            <div className="field-group">
              <label className="field-label" htmlFor="auth-name">
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                className="field-input"
                placeholder="e.g., Aarav Mehta"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="field-group">
            <label className="field-label" htmlFor="auth-email">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              className="field-input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="auth-password">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              className="field-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={mode === 'register' ? 6 : 1}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {mode === 'login' ? <LogIn size={15} /> : <UserPlus size={15} />}
            {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </GlowCard>
    </section>
  );
}
