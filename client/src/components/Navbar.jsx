import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Wrench, CalendarCheck, Settings2, LogIn, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar({ demoMode, onToggleDemo }) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="topbar">
      <div className="container topbar-inner">
        <div className="brand">
          <span className="eyebrow">EASYBOOK CONSOLE</span>
          <span className="brand-title">Vehicle Service Booking</span>
        </div>

        <nav className="pill-nav" aria-label="Primary navigation">
          {!isAdmin && (
            <NavLink
              to="/"
              end
              className={({ isActive }) => `pill-nav-link ${isActive ? 'active' : ''}`}
            >
              <Wrench size={15} />
              Services
            </NavLink>
          )}

          {isAuthenticated && (
            <NavLink
              to="/bookings"
              className={({ isActive }) => `pill-nav-link ${isActive ? 'active' : ''}`}
            >
              <CalendarCheck size={15} />
              {isAdmin ? 'All Bookings' : 'My Bookings'}
            </NavLink>
          )}

          {isAdmin && (
            <NavLink
              to="/manage"
              className={({ isActive }) => `pill-nav-link ${isActive ? 'active' : ''}`}
            >
              <Settings2 size={15} />
              Manage Services
            </NavLink>
          )}
        </nav>

        <div className="topbar-right">
          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="badge category">{user.name}</span>
              <button type="button" onClick={handleLogout} className="btn btn-secondary">
                <LogOut size={14} /> Sign Out
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary">
              <LogIn size={14} /> Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
