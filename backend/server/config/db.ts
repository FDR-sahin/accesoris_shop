import mongoose from 'mongoose';
import dns from 'dns';

// Fix Windows local DNS SRV lookup bug for MongoDB Atlas (skip on Linux/Vercel)
if (process.platform === 'win32') {
  try {
    dns.setServers(['8.8.8.8', '8.8.4.4']);
    if (dns.setDefaultResultOrder) {
      dns.setDefaultResultOrder('ipv4first');
    }
  } catch {
    // Ignore if custom dns servers cannot be set
  }
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

const globalForMongoose = globalThis as typeof globalThis & {
  __auraMongoose?: MongooseCache;
};

const cached: MongooseCache = globalForMongoose.__auraMongoose || {
  conn: null,
  promise: null,
};
globalForMongoose.__auraMongoose = cached;

export async function connectDB(mongoUri?: string) {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  const uri =
    mongoUri ||
    process.env.MONGO_URI ||
    'mongodb+srv://sahindev1067_db_user:0p9JstLEZhuO35jB@cluster0.fhwyslr.mongodb.net/accessories';

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 20000,
      })
      .then((conn) => {
        console.log(`[MongoDB] Connected successfully: ${conn.connection.host}`);
        cached.conn = conn;
        return conn;
      })
      .catch((err) => {
        cached.promise = null;
        console.error(`[MongoDB] Connection error: ${err.message}`);
        throw err;
      });
  }

  return cached.promise;
}
