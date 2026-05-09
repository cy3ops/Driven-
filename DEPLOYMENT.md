# Deployment Guide

This guide gets Driven online so users can open it on mobile, create accounts, and use it from anywhere.

## 1. Create The Database

Use MongoDB Atlas.

1. Go to https://www.mongodb.com/atlas/database
2. Create a free cluster.
3. Create a database user with a strong password.
4. In Network Access, allow access from your hosting provider. For a simple first deploy, you can temporarily use `0.0.0.0/0`, then tighten this later.
5. Copy the Node.js connection string. It should look like:

```text
mongodb+srv://USERNAME:PASSWORD@cluster-name.mongodb.net/driven?retryWrites=true&w=majority
```

## 2. Deploy The Backend On Render

Create a Render Web Service from the GitHub repo:

```text
Repository: https://github.com/cy3ops/Project-Driven
Root Directory: backend
Build Command: npm install
Start Command: npm start
Health Check Path: /api/health
```

Add these Render environment variables:

```text
NODE_ENV=production
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=make_this_a_long_random_secret
JWT_REFRESH_SECRET=make_this_another_long_random_secret
JWT_EXPIRY=7d
JWT_REFRESH_EXPIRY=30d
CORS_ORIGIN=http://localhost:3000
MAX_FILE_SIZE=52428800
MAX_FILES_PER_UPLOAD=5
UPLOAD_DIR=/var/data/uploads
STORAGE_TYPE=local
STUDENT_STORAGE_LIMIT=5368709120
LECTURER_STORAGE_LIMIT=5368709120
```

For real file uploads on Render, attach a persistent disk:

```text
Mount Path: /var/data
Size: 1 GB or larger
```

After Render deploys, copy your backend URL. It will look like:

```text
https://project-driven-api.onrender.com
```

Test it by opening:

```text
https://project-driven-api.onrender.com/api/health
```

## 3. Deploy The Frontend On Vercel

Create a Vercel project from the same GitHub repo:

```text
Framework Preset: Create React App
Root Directory: frontend
Build Command: npm run build
Output Directory: build
```

Add these Vercel environment variables:

```text
REACT_APP_API_BASE_URL=https://your-render-backend-url/api
REACT_APP_STORAGE_KEY=driven_auth
```

After deploy, Vercel will give you a frontend URL like:

```text
https://project-driven.vercel.app
```

## 4. Update Backend CORS

Go back to Render and update the backend `CORS_ORIGIN` value to include your final Vercel URL:

```text
CORS_ORIGIN=https://project-driven.vercel.app,http://localhost:3000
```

Redeploy the Render backend after saving.

## 5. Mobile Use

Send users the Vercel frontend URL:

```text
https://project-driven.vercel.app
```

They can open that link in a phone browser, create an account, log in, and use the app.

## Important Notes

- Do not commit real `.env` files.
- Keep `JWT_SECRET`, `JWT_REFRESH_SECRET`, and `MONGODB_URI` private.
- If file uploads matter, use a persistent disk or move uploads to cloud object storage later.
- Every push to GitHub can trigger a redeploy when auto-deploy is enabled.
