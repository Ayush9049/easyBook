import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { DemoProvider, useDemo } from './context/DemoContext.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import SideRays from './components/SideRays.jsx';
import HomePage from './pages/HomePage.jsx';
import BookPage from './pages/BookPage.jsx';
import MyBookingsPage from './pages/MyBookingsPage.jsx';
import ManageServicesPage from './pages/ManageServicesPage.jsx';
import LoginPage from './pages/LoginPage.jsx';

function AppLayout() {
  const { demoMode, toggleDemoMode } = useDemo();
  const { isAdmin } = useAuth();
  const location = useLocation();
  const showSideRays = ['/', '/login', '/bookings', '/manage'].includes(location.pathname);

  return (
    <div className="app-shell">
      {showSideRays && (
        <div className="bg-rays-layer" aria-hidden="true">
          <SideRays
            rayColor1="#60a5fa"
            rayColor2="#93c5fd"
            origin="top-right"
            speed={3}
            intensity={3.5}
            glow={1.6}
            falloff={0.85}
            spread={2.4}
            density={8}
            sharpness={0.78}
            dust={0.35}
            intro={false}
            followMouse={true}
            opacity={1}
          />
        </div>
      )}
      <Navbar demoMode={demoMode} onToggleDemo={toggleDemoMode} />
      <main className="main-content">
        <div className="container">
          <Routes>
            <Route
              path="/"
              element={isAdmin ? <Navigate to="/bookings" replace /> : <HomePage />}
            />
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/book/:serviceId"
              element={
                isAdmin ? (
                  <Navigate to="/bookings" replace />
                ) : (
                  <ProtectedRoute allowedRoles={['customer']}>
                    <BookPage />
                  </ProtectedRoute>
                )
              }
            />
            <Route
              path="/bookings"
              element={
                <ProtectedRoute allowedRoles={['customer', 'admin']}>
                  <MyBookingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/manage"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <ManageServicesPage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <DemoProvider>
      <AuthProvider>
        <AppLayout />
      </AuthProvider>
    </DemoProvider>
  );
}
