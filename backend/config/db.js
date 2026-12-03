import mongoose from 'mongoose';

let isMongoConnected = false;

export const connectDB = async () => {
  const uri = process.env.MONGO_URI?.trim();
  if (!uri) {
    console.log('[MEDORA DB] MONGO_URI not set. Running in Isolated Demo Store mode (zero external DB required).');
    isMongoConnected = false;
    return false;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 4000,
    });
    isMongoConnected = true;
    console.log(`[MEDORA DB] MongoDB connected: ${mongoose.connection.host}`);
    return true;
  } catch (err) {
    console.warn(`[MEDORA DB] MongoDB connection failed (${err.message}). Falling back to Isolated Demo Store.`);
    isMongoConnected = false;
    return false;
  }
};

export const getDbStatus = () => ({
  connected: isMongoConnected,
  mode: isMongoConnected ? 'mongodb' : 'in-memory-demo-store',
});
