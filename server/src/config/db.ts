import mongoose from 'mongoose';
import { env } from './env';

export const connectDB = async (): Promise<void> => {
  try {
    // Try primary connection first (fast timeout)
    const conn = await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 3000 });
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.log('⚠️ Primary MongoDB connection failed. Falling back to in-memory database...');
    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const uri = mongoServer.getUri();
      await mongoose.connect(uri);
      console.log(`✅ In-memory MongoDB connected: ${uri}`);
      console.log('⚠️ Note: Data will be lost when the server restarts.');
    } catch (memError) {
      console.error('❌ Failed to start in-memory database:', memError);
      process.exit(1);
    }
  }
};
