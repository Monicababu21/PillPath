import mongoose from 'mongoose';

/**
 * Connect to MongoDB using the configured connection string.
 * @param {string} uri - MongoDB connection URI
 */
export async function connectDatabase(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables.');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  return mongoose.connection;
}
