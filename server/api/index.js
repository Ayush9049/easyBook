import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';

export default async function handler(req, res) {
  try {
    await connectDB(process.env.MONGODB_URI);
    return app(req, res);
  } catch (err) {
    console.error('Serverless initialization failed:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Database connection failed.',
    });
  }
}
