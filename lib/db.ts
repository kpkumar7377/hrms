import mongoose, { Mongoose } from "mongoose";

// 1. Clean the URI string to remove accidental wrapping quotes from .env
const MONGODB_URI = (process.env.MONGODB_URI as string)?.replace(/^["']|["']$/g, "");

if (!MONGODB_URI) {
  throw new Error("Please add MONGODB_URI to .env");
}

// 2. Properly type the global object for TypeScript
declare global {
  // eslint-disable-next-line no-var
  var mongoose_maq: {
    conn: Mongoose | null;
    promise: Promise<Mongoose> | null;
  } | undefined;
}

let cached = global.mongoose_maq;

if (!cached) {
  cached = global.mongoose_maq = {
    conn: null,
    promise: null,
  };
}

export async function connectDB(): Promise<Mongoose> {
  if (cached!.conn) return cached!.conn;

  if (!cached!.promise) {
    // 3. Add options to resolve Node.js DNS routing bugs
    cached!.promise = mongoose.connect(MONGODB_URI, {
      family: 4,               // Forces Node to resolve IPv4 first (fixes ECONNREFUSED)
      retryWrites: true,
      w: "majority",
    }).then((mongooseInstance) => {
      console.log("🚀 MongoDB Connected Successfully from Code!");
      return mongooseInstance;
    });
  }

  try {
    cached!.conn = await cached!.promise;
  } catch (e) {
    cached!.promise = null; // Reset cache if the initial connection fails
    throw e;
  }

  return cached!.conn;
}