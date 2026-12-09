import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from './logger.js';

let memoryServer = null;

export async function connectDatabase(uriOverride) {
  const uri = uriOverride || env.mongodbUri;
  if (!uri) {
    throw new Error('MONGODB_URI is not configured. Set MONGODB_URI to a valid MongoDB or MongoDB Atlas connection string.');
  }
  if (env.nodeEnv === 'production' && /localhost|127\.0\.0\.1/i.test(uri)) {
    throw new Error('Refusing localhost MongoDB URI in production. Set MONGODB_URI to your MongoDB Atlas connection string.');
  }
  mongoose.set('strictQuery', true);

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: uri.startsWith('mongodb+srv://') ? 10000 : 4000,
      maxPoolSize: 10
    });
    logger.info('Connected to MongoDB', { host: mongoose.connection.host, db: mongoose.connection.name });
    return mongoose.connection;
  } catch (err) {
    const isAtlasUri = String(uri || '').startsWith('mongodb+srv://');
    if (env.useInMemoryDbFallback && env.nodeEnv !== 'production' && !isAtlasUri) {
      logger.warn('Primary MongoDB unavailable; starting in-memory MongoDB fallback', { reason: err.message });
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      const memUri = memoryServer.getUri();
      await mongoose.connect(memUri);
      logger.info('Connected to in-memory MongoDB fallback', { db: mongoose.connection.name });
      return mongoose.connection;
    }
    logger.error('MongoDB connection failed (in-memory fallback disabled)', { error: err.message });
    throw err;
  }
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

export function getDatabaseHealth() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };
  const stateCode = mongoose.connection.readyState;
  return {
    status: stateCode === 1 ? 'up' : 'down',
    state: states[stateCode] || 'unknown'
  };
}
