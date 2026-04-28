import { MongoClient, Db } from 'mongodb';

// MongoDB Configuration from environment variables
const MONGODB_URI = import.meta.env.VITE_MONGODB_URI || process.env.MONGODB_URI || '';
const DATABASE_NAME = import.meta.env.VITE_DATABASE_NAME || process.env.DATABASE_NAME || 'trolley';

let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;

export async function connectToDatabase(): Promise<{ client: MongoClient; db: Db }> {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }

  const client = new MongoClient(MONGODB_URI);
  await client.connect();
  
  const db = client.db(DATABASE_NAME);
  
  cachedClient = client;
  cachedDb = db;
  
  return { client, db };
}

export async function getDatabase(): Promise<Db> {
  const { db } = await connectToDatabase();
  return db;
}

export async function closeDatabase(): Promise<void> {
  if (cachedClient) {
    await cachedClient.close();
    cachedClient = null;
    cachedDb = null;
  }
}

export default {
  connectToDatabase,
  getDatabase,
  closeDatabase,
};
