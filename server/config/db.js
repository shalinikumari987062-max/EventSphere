import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

let memServer = null;

export async function connectDB() {
  const uri = process.env.MONGODB_URI?.trim();
  const isProduction = process.env.NODE_ENV === 'production';

  // If a valid MongoDB Atlas or local MongoDB URI is provided
  if (uri && !uri.includes('<username>') && !uri.includes('<password>')) {
    try {
      console.log('Connecting to MongoDB database...');
      const conn = await mongoose.connect(uri);
      console.log(`✓ MongoDB Connected to host: ${conn.connection.host}`);
      return conn;
    } catch (error) {
      console.error(`Error connecting to provided MONGODB_URI: ${error.message}`);
      if (isProduction) {
        console.error('Fatal: Refusing to fall back to in-memory database in production.');
        process.exit(1);
      }
      console.log('Falling back to local development database...');
    }
  } else if (isProduction) {
    console.error('Fatal: MONGODB_URI must be set to a valid MongoDB connection string in production.');
    process.exit(1);
  }

  // Fallback: Launch persistent local MongoDB engine for local evaluation
  try {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const path = await import('path');
    const fs = await import('fs');
    const dbDir = path.resolve('./data/db');
    fs.mkdirSync(dbDir, { recursive: true });

    memServer = await MongoMemoryServer.create({
      instance: {
        dbPath: dbDir,
        storageEngine: 'wiredTiger'
      }
    });
    const memUri = memServer.getUri();
    const conn = await mongoose.connect(memUri);
    console.log(`✓ MongoDB Connected (Persistent Local Dev Engine): ${memUri}`);
    return conn;
  } catch (err) {
    console.error('Fatal: Could not establish MongoDB connection:', err);
    process.exit(1);
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memServer) {
    await memServer.stop();
  }
}
