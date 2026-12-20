import dns from 'node:dns';
import mongoose from 'mongoose';

let lastConfiguredUri: string | undefined;
let connectInFlight: Promise<boolean> | null = null;

export async function connectDatabase(uri?: string): Promise<boolean> {
  if (!uri || uri.includes('<username>')) {
    console.warn('[db] MONGODB_URI not configured; running without persistent MongoDB Atlas connection.');
    return false;
  }

  lastConfiguredUri = uri;
  if (mongoose.connection.readyState === 1) {
    return true;
  }
  if (connectInFlight) {
    return connectInFlight;
  }

  connectInFlight = (async () => {
    try {
      if (uri.startsWith('mongodb+srv://')) {
        // Fallback to public DNS resolvers when local router DNS refuses SRV queries on Windows
        dns.setServers(['8.8.8.8', '1.1.1.1']);
      }
      mongoose.set('strictQuery', true);
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 12000 });
      console.log('[db] Connected to MongoDB.');
      return true;
    } catch (err) {
      console.error(
        '[db] MongoDB connection failed (running in degraded mode for Auth/Dashboard):',
        err instanceof Error ? err.message : err
      );
      return false;
    } finally {
      connectInFlight = null;
    }
  })();

  return connectInFlight;
}

export async function ensureDatabaseConnected(): Promise<boolean> {
  if (isDatabaseConnected()) return true;
  if (!lastConfiguredUri) return false;
  return connectDatabase(lastConfiguredUri);
}

export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}
