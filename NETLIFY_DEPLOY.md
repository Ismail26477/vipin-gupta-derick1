# 🚀 Netlify Deployment Guide

## Step 1 — Upload to Netlify

1. Go to [netlify.com](https://netlify.com) → Log in
2. Click **"Add new site"** → **"Import an existing project"**
3. Connect your GitHub repo **OR** drag-and-drop this project folder

## Step 2 — Set Build Settings (auto-detected from netlify.toml)

| Setting | Value |
|---|---|
| Build command | `npm run build` |
| Publish directory | `dist` |
| Functions directory | `netlify/functions` |

These are already set in `netlify.toml` — you don't need to change anything.

## Step 3 — Add Environment Variables ⚠️ REQUIRED

Go to **Site Settings → Environment Variables → Add variable**:

| Key | Value |
|---|---|
| `MONGODB_URI` | `mongodb+srv://ismail:ismail123@cluster0.fjw1q9u.mongodb.net/?appName=Cluster0` |
| `DATABASE_NAME` | `trolley` |

> ⚠️ Without `MONGODB_URI`, the API will return 500 errors and no data will load.

## Step 4 — Allow Netlify IP in MongoDB Atlas

1. Go to [cloud.mongodb.com](https://cloud.mongodb.com)
2. Click **Network Access** → **Add IP Address**
3. Click **"Allow Access from Anywhere"** (`0.0.0.0/0`)
4. Click **Confirm**

## Step 5 — Deploy!

Click **Deploy site** — your site will be live in ~2 minutes.

---

## How it Works

```
Browser → /api/products
  ↓
netlify.toml redirects → /.netlify/functions/api
  ↓
netlify/functions/api.js connects to MongoDB Atlas
  ↓
Returns JSON data to frontend
```

## Troubleshooting

| Problem | Fix |
|---|---|
| No products/categories loading | Check Environment Variables are set |
| 500 error on /api/* | Check MongoDB Atlas IP whitelist |
| Site shows blank page | Check build logs in Netlify dashboard |
| "MONGODB_URI not set" error | Add env variable in Site Settings |

## Local Development

```bash
npm install
npm run server      # Terminal 1 - starts Express on port 5000
npm run dev         # Terminal 2 - starts Vite on port 8080
```
