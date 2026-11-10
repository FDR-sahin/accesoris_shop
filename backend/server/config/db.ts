import mongoose from 'mongoose';
import dns from 'dns';

// Fix Windows DNS SRV lookup bug for MongoDB Atlas
try {
  dns.setServers(['8.8.8.8', '8.8.4.4']);
  if (dns.setDefaultResultOrder) {
    dns.setDefaultResultOrder('ipv4first');
  }
} catch {
  // Ignore if custom dns servers cannot be set
}

export async function connectDB(mongoUri?: string) {
  const uri = mongoUri || process.env.MONGO_URI || 'mongodb+srv://sahindev1067_db_user:0p9JstLEZhuO35jB@cluster0.fhwyslr.mongodb.net/accessories';
  
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 20000,
    });
    console.log(`[MongoDB] Connected successfully: ${conn.connection.host}`);
    return conn;
  } catch (err: any) {
    console.error(`[MongoDB] Connection error: ${err.message}`);
    throw err;
  }
}
