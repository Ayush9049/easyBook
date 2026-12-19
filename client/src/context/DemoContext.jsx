import { createContext, useContext, useState } from 'react';
import { SAMPLE_BOOKINGS, SAMPLE_SERVICES } from '../utils/sampleData.js';

const DemoContext = createContext(null);

const INITIAL_DEMO_USERS = [
  {
    id: 'demo-admin',
    name: 'Workshop Admin',
    email: 'admin@easybook.com',
    password: 'Admin@123',
    role: 'admin',
  },
  {
    id: 'demo-customer',
    name: 'Aarav Mehta',
    email: 'customer@easybook.com',
    password: 'Customer@123',
    role: 'customer',
  },
];

export function DemoProvider({ children }) {
  const [demoMode, setDemoMode] = useState(false);
  const [demoServices, setDemoServices] = useState(SAMPLE_SERVICES);
  const [demoBookings, setDemoBookings] = useState(SAMPLE_BOOKINGS);
  const [demoUsers, setDemoUsers] = useState(INITIAL_DEMO_USERS);

  const toggleDemoMode = () => setDemoMode((prev) => !prev);

  return (
    <DemoContext.Provider
      value={{
        demoMode,
        setDemoMode,
        toggleDemoMode,
        demoServices,
        setDemoServices,
        demoBookings,
        setDemoBookings,
        demoUsers,
        setDemoUsers,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) {
    throw new Error('useDemo must be used within DemoProvider');
  }
  return ctx;
}
