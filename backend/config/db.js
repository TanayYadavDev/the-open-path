const mongoose = require('mongoose');

/**
 * Connect to MongoDB using MONGO_URI.
 * Logs connection status clearly without crashing startup if MONGO_URI is absent during baseline checks.
 */
const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.warn('[DB] MONGO_URI is not set. Skipping database connection.');
    return false;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[DB] MongoDB connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`[DB] MongoDB connection failed: ${error.message}`);
    return false;
  }
};

module.exports = connectDB;
