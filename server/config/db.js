import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

let memServer = null;

function sanitizeMongoError(msg = '') {
  return String(msg)
    .replace(/mongodb(\+srv)?:\/\/\S+/gi, '[REDACTED_URI]')
    .replace(/[a-z0-9-]+\.[a-z0-9-]+\.mongodb\.net(:\d+)?/gi, '[ATLAS_HOST]');
}

export async function connectDB() {
  const rawUri = process.env.MONGODB_URI;
  const uri = rawUri?.trim();
  const isProduction = process.env.NODE_ENV === 'production';

  // If a valid MongoDB Atlas or local MongoDB URI is provided
  if (uri && !uri.includes('<username>') && !uri.includes('<password>')) {
    try {
      const atCount = (uri.match(/@/g) || []).length;
      const hasQuotes =
        (rawUri.startsWith('"') && rawUri.endsWith('"')) ||
        (rawUri.startsWith("'") && rawUri.endsWith("'"));
      const hasOuterWhitespace = rawUri !== uri;
      const startsWithSrv = uri.startsWith('mongodb+srv://');
      const hasDbPath = /^mongodb(\+srv)?:\/\/[^/]+\/[^?]+/.test(uri);

      console.log(
        `Connecting to MongoDB database (Node ${process.version}, srv=${startsWithSrv}, dbPath=${hasDbPath}, atCount=${atCount}, quotes=${hasQuotes}, whitespace=${hasOuterWhitespace})...`
      );
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 15000
      });
      console.log(`✓ MongoDB Connected to host: ${conn.connection.host}`);
      return conn;
    } catch (error) {
      console.error(
        `Error connecting to provided MONGODB_URI: ${sanitizeMongoError(error.message)}`
      );
      console.error(`MongoDB error details: name=${error.name}, code=${error.code || 'none'}`);
      if (error.cause) {
        console.error(
          `MongoDB cause: name=${error.cause.name || 'none'}, code=${error.cause.code || 'none'}, msg=${sanitizeMongoError(error.cause.message || '')}`
        );
      }
      if (error.reason?.servers) {
        for (const [, desc] of error.reason.servers) {
          if (desc?.error) {
            console.error(
              `Server error: name=${desc.error.name || 'none'}, code=${desc.error.code || 'none'}, msg=${sanitizeMongoError(desc.error.message || '')}`
            );
          }
        }
      }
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
