import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Service from '../models/Service.js';
import User from '../models/User.js';

const sampleServices = [
  {
    title: 'Full Synthetic Oil & Filter Change',
    category: 'Maintenance',
    description: 'Complete engine oil flush, OEM filter replacement, and fluid top-up.',
    durationMinutes: 45,
    price: 1499,
  },
  {
    title: 'Brake Pad & Rotor Inspection',
    category: 'Brakes & Tires',
    description: 'Front and rear brake pad thickness check, rotor measurement, and caliper test.',
    durationMinutes: 60,
    price: 899,
  },
  {
    title: '60-Point Comprehensive Service',
    category: 'Maintenance',
    description: 'Multi-point mechanical, suspension, belt, and safety inspection.',
    durationMinutes: 90,
    price: 2999,
  },
  {
    title: 'Wheel Alignment & Balancing',
    category: 'Brakes & Tires',
    description: '4-wheel laser alignment and tire balancing for smooth highway handling.',
    durationMinutes: 60,
    price: 1299,
  },
  {
    title: 'AC Cooling & Cabin Filter Service',
    category: 'Diagnostics',
    description: 'Refrigerant pressure check, evaporator cleaning, and cabin air filter swap.',
    durationMinutes: 45,
    price: 1199,
  },
  {
    title: 'Battery & OBD-II Diagnostics',
    category: 'Diagnostics',
    description: 'Alternator load test, battery health report, and engine fault code scan.',
    durationMinutes: 30,
    price: 599,
  },
];

async function seed() {
  try {
    await connectDB(process.env.MONGODB_URI);

    await Service.deleteMany({});
    await Service.insertMany(sampleServices);

    const demoUsers = [
      {
        name: 'Workshop Admin',
        email: 'admin@easybook.com',
        password: 'Admin@123',
        role: 'admin',
      },
      {
        name: 'Aarav Mehta',
        email: 'customer@easybook.com',
        password: 'Customer@123',
        role: 'customer',
      },
    ];

    for (const account of demoUsers) {
      await User.findOneAndDelete({ email: account.email });
      await User.create(account);
    }

    console.log('Seeded vehicle services and demo RBAC accounts (admin@easybook.com / customer@easybook.com).');
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
