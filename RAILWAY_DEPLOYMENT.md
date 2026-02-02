# Railway Deployment Guide - NestJS API

## 🚂 Quick Deploy to Railway

### Step 1: Sign Up for Railway
1. Go to https://railway.app/
2. Click "Login" → Sign in with GitHub
3. Authorize Railway to access your repositories

### Step 2: Push Code to GitHub (if not already done)

```bash
cd d:\Work\AI\AbuyemenV0.1
git init
git add .
git commit -m "Initial commit - ready for Railway deployment"

# Create a new repo on GitHub, then:
git remote add origin https://github.com/yourusername/abuyemen.git
git branch -M main
git push -u origin main
```

### Step 3: Deploy from Railway Dashboard

1. Go to https://railway.app/new
2. Click "Deploy from GitHub repo"
3. Select your `abuyemen` repository
4. Railway will detect multiple apps - select **api** folder
5. Click "Add variables" and add these:

   ```
   DATABASE_URL=postgresql://postgres:lrgh1rPMBGATAHdU@db.wztnchldfboarwbkcnnd.supabase.co:5432/postgres?sslmode=require
   PORT=3001
   SUPABASE_URL=https://kivntxghbzylwdushxob.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imtpdm50eGdoYnp5bHdkdXNoeG9iIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2ODc1MzcxMSwiZXhwIjoyMDg0MzI5NzExfQ.ybdZx0Ce7udDVaHkqMfoeOLk3FNxg03SJ15Pp-EnSDY
   SUPABASE_STORAGE_BUCKET=uploads
   NODE_ENV=production
   ```

6. Click "Deploy"

### Step 4: Configure Root Directory

If Railway doesn't auto-detect the api folder:
1. Go to Settings → Root Directory
2. Set to: `api`
3. Redeploy

### Step 5: Get Your Railway URL

After deployment completes:
1. Go to Settings → Networking
2. Click "Generate Domain"
3. Copy your URL (e.g., `abuyemen-api.up.railway.app`)

### Step 6: Update Vercel with Railway URL

```bash
cd d:\Work\AI\AbuyemenV0.1\admin
```

Then go to: https://vercel.com/alarhbys-projects/abuyemen/settings/environment-variables
- Add/Edit `NEXT_PUBLIC_API_URL`
- Set value to: `https://your-railway-url.up.railway.app`
- Save and redeploy

### Step 7: Update CORS in Your API

Your Railway URL will be available. Update CORS to allow both Vercel and Railway:

The API already has `origin: '*'` so CORS is already configured to allow all origins.

## 🔧 Troubleshooting

### Build Fails
Check logs in Railway dashboard. Common fixes:
- Ensure `package.json` has all dependencies
- Make sure Prisma is generating correctly

### Database Connection Issues
- Verify DATABASE_URL is correctly set
- Check Supabase connection string

### Port Issues
Railway automatically assigns PORT via environment variable. Your code already handles this with `process.env.PORT ?? 3000`.

## 📊 Monitor Your Deployment

- **Logs**: Railway Dashboard → Your Service → Deployments → View Logs
- **Metrics**: Railway Dashboard → Metrics
- **Health**: Your API will be at `https://your-url.up.railway.app`

## 💰 Costs

- Free $5/month credit
- After that, pay-as-you-go (typically $5-10/month for small apps)
- Monitor usage in Railway Dashboard

---

**Your deployment is ready!** After Railway deploys, update Vercel and your apps will be fully production-ready.
