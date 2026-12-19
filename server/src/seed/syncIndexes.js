import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Booking from '../models/Booking.js';

async function run() {
  try {
    await connectDB(process.env.MONGODB_URI);
    // Assign default bay to any legacy booking missing one before syncing unique index
    await Booking.updateMany({ bay: { $exists: false } }, { $set: { bay: 'Bay 1' } });
    const result = await Booking.syncIndexes();
    console.log('Synced Booking indexes:', result);
  } catch (err) {
    console.error('Failed to sync indexes:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

run();
