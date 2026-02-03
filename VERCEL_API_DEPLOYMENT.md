# Vercel Deployment Instructions for NestJS API

## Setup Steps:

1. **Go to Vercel Dashboard** (https://vercel.com/dashboard)

2. **Import Project:**
   - Click "Add New" → "Project"
   - Import your GitHub repository: `alarhby/abuyemen-super-app`
   - Set **Root Directory** to: `api`
   - Framework Preset: Other

3. **Build & Output Settings:**
   - Build Command: `npm run vercel-build`
   - Output Directory: `dist`
   - Install Command: `npm install`

4. **Environment Variables:**
   Add these in Vercel project settings:

   ```
   DATABASE_URL=postgresql://postgres.wztnchldfboarwbkcnnd:Alarhby_01%21@aws-1-ap-northeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true
   
   SUPABASE_URL=https://wztnchldfboarwbkcnnd.supabase.co
   
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind6dG5jaGxkZmJvYXJ3Ymtjbm5kIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2ODc0NDc3NiwiZXhwIjoyMDg0MzIwNzc2fQ.TG6fRwaGG0GgmLiVZOlRFMI13RvsTebap9cMuAABBFA
   
   SUPABASE_STORAGE_BUCKET=uploads
   
   SUPABASE_SECRET_KEY=sb_secret_39gCzET5GHi4em-__ByBZA_S3T9AlL5
   
   NODE_ENV=production
   ```

5. **Deploy:**
   - Click "Deploy"
   - Wait for build to complete
   - Copy your Vercel API URL (e.g., https://your-api.vercel.app)

6. **Update Admin Dashboard:**
   - Go to your admin project on Vercel
   - Update `NEXT_PUBLIC_API_URL` to your new API URL
   - Redeploy admin dashboard

## Important Notes:

- Vercel has a **10-second timeout** for serverless functions
- For long-running tasks (RSS feeds, scraping), consider using Vercel Cron Jobs
- Static file uploads should use Supabase Storage (already configured)
- Database connections are pooled via Supabase (pgBouncer enabled)

## Testing:

After deployment, test:
- https://your-api.vercel.app/sandryla/categories
- https://your-api.vercel.app/stats/dashboard
