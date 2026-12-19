import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';

const [, , email, password, name = 'Admin User'] = process.argv;

if (!email || !password) {
  console.error('Usage: node src/seed/createAdmin.js <email> <password> [name]');
  process.exit(1);
}

async function createAdmin() {
  try {
    await connectDB(process.env.MONGODB_URI);

    const normalizedEmail = email.trim().toLowerCase();
    let user = await User.findOne({ email: normalizedEmail });

    if (user) {
      user.name = name;
      user.password = password;
      user.role = 'admin';
      await user.save();
      console.log(`Updated existing user as admin: ${user.email}`);
    } else {
      user = await User.create({
        name,
        email: normalizedEmail,
        password,
        role: 'admin',
      });
      console.log(`Created admin user: ${user.email}`);
    }
  } catch (err) {
    console.error('Failed to create admin user:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();
