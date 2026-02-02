# 🚀 Vercel Deployment Guide - Admin Panel

## Prerequisites
- [x] Vercel account (free): https://vercel.com/signup
- [x] Git repository (GitHub, GitLab, or Bitbucket)
- [x] Supabase credentials configured

## 📋 Quick Deploy Steps

### Option A: Deploy via Vercel CLI (Fastest)

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy from admin directory**
   ```bash
   cd admin
   vercel
   ```

4. **Follow prompts:**
   - Set up and deploy? **Yes**
   - Which scope? **Your username/team**
   - Link to existing project? **No**
   - What's your project's name? **abuyemen-admin** (or your choice)
   - In which directory is your code located? **./** (current directory)
   - Want to override settings? **No**

5. **Set environment variables**
   ```bash
   vercel env add NEXT_PUBLIC_API_URL production
   vercel env add NEXT_PUBLIC_SUPABASE_URL production
   vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
   ```
   
   Enter values when prompted:
   - `NEXT_PUBLIC_API_URL`: Your API URL (use localhost:3001 for now, update later)
   - `NEXT_PUBLIC_SUPABASE_URL`: https://kivntxghbzylwdushxob.supabase.co
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your anon key from .env.local

6. **Deploy to production**
   ```bash
   vercel --prod
   ```

### Option B: Deploy via Vercel Dashboard (Recommended for Git integration)

1. **Push code to Git**
   ```bash
   cd ..
   git init
   git add .
   git commit -m "Initial commit with Supabase integration"
   
   # Create a new repo on GitHub, then:
   git remote add origin https://github.com/yourusername/abuyemen.git
   git branch -M main
   git push -u origin main
   ```

2. **Import to Vercel**
   - Go to https://vercel.com/new
   - Click "Import Project"
   - Select your Git repository
   - Select "abuyemen" project

3. **Configure Project**
   - **Framework Preset**: Next.js (auto-detected)
   - **Root Directory**: `admin`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
   - **Install Command**: `npm install`

4. **Add Environment Variables**
   In the Vercel dashboard, add these variables:
   
   | Name | Value |
   |------|-------|
   | `NEXT_PUBLIC_API_URL` | `http://localhost:3001` (update after API deployment) |
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://kivntxghbzylwdushxob.supabase.co` |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your anon key from `.env.local` |

5. **Deploy**
   - Click "Deploy"
   - Wait 2-3 minutes for build
   - Your admin panel will be live at: `https://abuyemen-admin.vercel.app`

## 🔄 Automatic Deployments

After initial setup, every push to your `main` branch automatically deploys to production!

### Branch Deployments
- Push to `main` → Production deployment
- Push to other branches → Preview deployments

## 🌐 Custom Domain (Optional)

1. Go to your project settings
2. Navigate to "Domains"
3. Add your custom domain: `admin.abuyemen.com`
4. Follow DNS configuration instructions

## 🔧 Post-Deployment Configuration

### Update API URL
After deploying your backend API (Railway/Render), update the environment variable:

```bash
vercel env rm NEXT_PUBLIC_API_URL production
vercel env add NEXT_PUBLIC_API_URL production
# Enter your new API URL: https://abuyemen-api.railway.app
vercel --prod
```

Or update in Vercel Dashboard:
1. Go to Project Settings → Environment Variables
2. Edit `NEXT_PUBLIC_API_URL`
3. Set to your production API URL
4. Redeploy from Deployments tab

## 🐛 Troubleshooting

### Build Fails
```bash
# Test build locally first
cd admin
npm run build
```

### Environment Variables Not Working
- Ensure all variables start with `NEXT_PUBLIC_` (for client-side access)
- Redeploy after adding variables
- Check Vercel logs: Project → Deployments → Click deployment → View Function Logs

### CORS Issues
Your backend API must allow your Vercel domain in CORS settings:
```typescript
// In your NestJS main.ts
app.enableCors({
  origin: ['https://abuyemen-admin.vercel.app', 'http://localhost:3000'],
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
  allowedHeaders: 'Content-Type,Accept,Authorization,X-User-Id',
});
```

## 📊 Monitor Your Deployment

- **Dashboard**: https://vercel.com/dashboard
- **Analytics**: Project → Analytics
- **Logs**: Project → Deployments → Select deployment → Logs
- **Performance**: Built-in Web Vitals monitoring

## 🚀 What's Next?

After deploying the admin panel:
1. ✅ Admin Panel on Vercel
2. ⏭️ Deploy API Backend to Railway/Render
3. ⏭️ Deploy Mobile App with Expo EAS
4. ⏭️ Update all environment variables with production URLs

## 🔐 Security Checklist

- [x] Environment variables set in Vercel (not in code)
- [ ] Configure Vercel Firewall (Pro plan)
- [ ] Enable Deployment Protection
- [ ] Set up proper authentication
- [ ] Configure Supabase Row Level Security

## 📞 Support

- Vercel Docs: https://vercel.com/docs
- Vercel Community: https://github.com/vercel/vercel/discussions
- Supabase Docs: https://supabase.com/docs

---

**Current Status**: Ready to deploy!
**Estimated Time**: 5-10 minutes for first deployment
