import mongoose from "mongoose";

const uri = process.env.MONGODB_URI;
export class DatabaseConfigurationError extends Error { constructor() { super("MONGODB_URI is not configured."); } }

export function isDatabaseConfigured() {
  return Boolean(uri && !/<[^>]+>/.test(uri));
}

type MongooseCache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
const globalWithMongoose = global as typeof globalThis & { mongooseCache?: MongooseCache };
const cache = globalWithMongoose.mongooseCache ?? (globalWithMongoose.mongooseCache = { conn: null, promise: null });

export async function connectToDatabase() {
  if (!isDatabaseConfigured() || !uri) throw new DatabaseConfigurationError();
  if (cache.conn) return cache.conn;
  cache.promise ??= mongoose.connect(uri, { bufferCommands: false });
  try { cache.conn = await cache.promise; } catch (error) { cache.promise = null; throw error; }
  return cache.conn;
}
