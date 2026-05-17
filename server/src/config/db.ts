import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

export const connectDB = async () => {
  try {
    let mongoUri = process.env.MONGO_URI as string;
    
    // Fallback to memory server if we're trying to connect to local docker mongo but docker isn't running
    if (mongoUri.includes('mongo:27017')) {
      console.log('Using in-memory MongoDB for local development since Docker is not available.');
      const mongod = await MongoMemoryServer.create();
      mongoUri = mongod.getUri();
    }

    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    if (error instanceof Error) {
      console.error(`Error: ${error.message}`);
    } else {
      console.error('An unknown error occurred');
    }
    process.exit(1);
  }
};
