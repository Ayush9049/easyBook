import dns from 'node:dns';
import mongoose from 'mongoose';

let connectionPromise = null;

export async function connectDB(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is not defined');
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!connectionPromise) {
    if (uri.startsWith('mongodb+srv://') && process.platform === 'win32') {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    }
    connectionPromise = mongoose
      .connect(uri)
      .then((conn) => {
        console.log(`MongoDB connected: ${conn.connection.host}`);
        return conn.connection;
      })
      .catch((err) => {
        connectionPromise = null;
        throw err;
      });
  }

  return connectionPromise;
}
