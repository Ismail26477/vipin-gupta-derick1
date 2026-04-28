import { MongoClient, ObjectId } from 'mongodb';

const MONGODB_URI = process.env.MONGODB_URI;
const DATABASE_NAME = process.env.DATABASE_NAME || 'trolley';

let cachedClient = null;
let cachedDb = null;

async function connectToDatabase() {
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI environment variable is not set. Add it in Netlify → Site Settings → Environment Variables.');
  }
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

function normalizeProducts(products) {
  return products.map(p => ({
    ...p,
    _id: undefined,
    id: p._id ? p._id.toString() : p.id || Math.random().toString(36),
  }));
}

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json',
};

export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers: CORS, body: '' };
  }

  // Extract clean API path from the original request URL
  // e.g. /api/products/featured → /products/featured
  const rawPath = event.path || '';
  const path = rawPath.replace(/^\/?api/, '') || '/';

  console.log('[netlify-fn] path:', rawPath, '→', path);

  try {
    const { db } = await connectToDatabase();

    // /products
    if (path === '/products' || path === '/products/') {
      const data = await db.collection('products').find({}).toArray();
      return { statusCode: 200, headers: CORS, body: JSON.stringify({ success: true, data: normalizeProducts(data) }) };
    }
    // /products/featured
    if (path === '/products/featured') {
      const data = await db.collection('products').find({ featured: true }).toArray();
      return { statusCode: 200, headers: CORS, body: JSON.stringify({ success: true, data: normalizeProducts(data) }) };
    }
    // /products/trending
    if (path === '/products/trending') {
      const data = await db.collection('products').find({ trending: true }).toArray();
      return { statusCode: 200, headers: CORS, body: JSON.stringify({ success: true, data: normalizeProducts(data) }) };
    }
    // /products/discounted
    if (path === '/products/discounted') {
      const data = await db.collection('products').find({ $expr: { $gt: ['$price', '$discount_price'] } }).toArray();
      return { statusCode: 200, headers: CORS, body: JSON.stringify({ success: true, data: normalizeProducts(data) }) };
    }
    // /products/best-sellers
    if (path === '/products/best-sellers') {
      const data = await db.collection('products').find({ best_seller: true }).toArray();
      return { statusCode: 200, headers: CORS, body: JSON.stringify({ success: true, data: normalizeProducts(data) }) };
    }
    // /products/new-arrivals
    if (path === '/products/new-arrivals') {
      const data = await db.collection('products').find({ new_arrival: true }).toArray();
      return { statusCode: 200, headers: CORS, body: JSON.stringify({ success: true, data: normalizeProducts(data) }) };
    }
    // /products/category/:categoryId
    const catMatch = path.match(/^\/products\/category\/(.+)$/);
    if (catMatch) {
      const data = await db.collection('products').find({ category_id: decodeURIComponent(catMatch[1]) }).toArray();
      return { statusCode: 200, headers: CORS, body: JSON.stringify({ success: true, data: normalizeProducts(data) }) };
    }
    // /products/search/:query
    const searchMatch = path.match(/^\/products\/search\/(.+)$/);
    if (searchMatch) {
      const q = decodeURIComponent(searchMatch[1]);
      const data = await db.collection('products').find({
        $or: [
          { name: { $regex: q, $options: 'i' } },
          { description: { $regex: q, $options: 'i' } },
          { brand: { $regex: q, $options: 'i' } },
        ],
      }).toArray();
      return { statusCode: 200, headers: CORS, body: JSON.stringify({ success: true, data: normalizeProducts(data) }) };
    }
    // /products/:id  (after all named routes)
    const prodIdMatch = path.match(/^\/products\/([^/]+)$/);
    if (prodIdMatch) {
      const id = decodeURIComponent(prodIdMatch[1]);
      let product = null;
      if (ObjectId.isValid(id)) {
        product = await db.collection('products').findOne({ _id: new ObjectId(id) });
      }
      if (!product) product = await db.collection('products').findOne({ id });
      if (!product) return { statusCode: 404, headers: CORS, body: JSON.stringify({ error: 'Product not found' }) };
      return { statusCode: 200, headers: CORS, body: JSON.stringify({ success: true, data: normalizeProducts([product])[0] }) };
    }
    // /categories
    if (path === '/categories' || path === '/categories/') {
      const data = await db.collection('categories').find({}).toArray();
      return { statusCode: 200, headers: CORS, body: JSON.stringify({ success: true, data }) };
    }
    // /categories/:id
    const catIdMatch = path.match(/^\/categories\/([^/]+)$/);
    if (catIdMatch) {
      const category = await db.collection('categories').findOne({ id: decodeURIComponent(catIdMatch[1]) });
      if (!category) return { statusCode: 404, headers: CORS, body: JSON.stringify({ error: 'Category not found' }) };
      return { statusCode: 200, headers: CORS, body: JSON.stringify({ success: true, data: category }) };
    }
    // /health
    if (path === '/health' || path === '/health/') {
      return { statusCode: 200, headers: CORS, body: JSON.stringify({ status: 'ok', dbConnected: true }) };
    }

    return { statusCode: 404, headers: CORS, body: JSON.stringify({ error: 'Route not found', path }) };

  } catch (error) {
    console.error('[netlify-fn] error:', error.message);
    return { statusCode: 500, headers: CORS, body: JSON.stringify({ error: 'Server error', details: error.message }) };
  }
};
