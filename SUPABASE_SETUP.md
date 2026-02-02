# Supabase Integration Setup

## ✅ Completed Setup

Your Abu Yemen project is now integrated with Supabase for:
- **Database**: PostgreSQL (already configured via Prisma)
- **Authentication**: Supabase Auth (client configured)
- **Storage**: Supabase Storage (for file uploads)

## 🔑 Credentials Configured

### Admin Panel (Next.js)
Location: `admin/.env.local`
- NEXT_PUBLIC_SUPABASE_URL=https://kivntxghbzylwdushxob.supabase.co
- NEXT_PUBLIC_SUPABASE_ANON_KEY=[configured]

### Mobile App (Expo)
Location: `app/.env`
- EXPO_PUBLIC_SUPABASE_URL=https://kivntxghbzylwdushxob.supabase.co
- EXPO_PUBLIC_SUPABASE_ANON_KEY=[configured]

### API Backend (NestJS)
Location: `api/.env`
- DATABASE_URL=[your Supabase Postgres connection]
- SUPABASE_URL=https://kivntxghbzylwdushxob.supabase.co
- SUPABASE_SERVICE_ROLE_KEY=**[NEEDED]** - Get from Supabase Dashboard > Settings > API
- SUPABASE_STORAGE_BUCKET=uploads

## 📦 Packages Installed

✅ All three applications now have `@supabase/supabase-js` installed
✅ Expo app has `react-native-url-polyfill` for URL compatibility

## 🚀 What's Available Now

### 1. Supabase Clients Ready
- Admin: `import { supabase } from '@/lib/supabaseClient'`
- App: `import { supabase } from '@/src/services/supabase'`

### 2. Storage Uploads
- When you add the service role key to `api/.env`, all image uploads will automatically use Supabase Storage
- Fallback to local disk storage if keys not configured

### 3. Database Access
- Already using Supabase Postgres via Prisma
- You can also use Supabase client for realtime features

## 🔧 Next Steps (Manual)

### 1. Get Service Role Key for Storage
1. Go to https://kivntxghbzylwdushxob.supabase.co/project/settings/api
2. Copy the "service_role" key (NOT the anon key)
3. Add to `api/.env`:
   ```
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

### 2. Create Storage Bucket
1. Go to https://kivntxghbzylwdushxob.supabase.co/project/storage/buckets
2. Create a new bucket named "uploads" (or change SUPABASE_STORAGE_BUCKET in .env)
3. Make it public if you want direct image access
4. Set up policies:
   - Allow authenticated users to upload
   - Allow public reads (for displaying images)

### 3. Enable Authentication Providers (Optional)
1. Go to https://kivntxghbzylwdushxob.supabase.co/project/auth/providers
2. Enable Phone (SMS) provider - configure with your SMS provider
3. Or keep using your current Authentica.sa OTP setup

### 4. Restart Your Services
After adding the service role key:
```bash
# Restart API backend to pick up new env vars
cd api
npm run start:dev
```

## 🎯 Migration Options

Your backend is currently using:
- **NestJS API** with Prisma ORM → Supabase Postgres
- **Custom endpoints** for all CRUD operations

You can now choose to:

### Option A: Keep Current Architecture (Recommended for now)
- ✅ Keep NestJS API as is
- ✅ Use Supabase for database (already done via Prisma)
- ✅ Use Supabase Storage for uploads
- ✅ Optionally add Supabase Auth alongside your current auth

### Option B: Hybrid Approach
- Use Supabase Auth for authentication
- Keep NestJS for complex business logic
- Use PostgREST (Supabase auto-API) for simple CRUD
- Use Edge Functions for serverless operations

### Option C: Full Supabase (Major Migration)
- Replace all NestJS endpoints with PostgREST + Edge Functions
- Use Supabase Auth exclusively
- Requires rewriting business logic
- **Not recommended unless specific reasons**

## 📱 Using Supabase in Your Apps

### Admin Panel (Next.js)
```typescript
import { supabase } from '@/lib/supabaseClient'

// Example: Query data directly
const { data, error } = await supabase
  .from('users')
  .select('*')
  .limit(10)

// Example: Upload to storage
const { data, error } = await supabase.storage
  .from('uploads')
  .upload('images/photo.jpg', file)
```

### Mobile App (Expo)
```typescript
import { supabase } from '@/src/services/supabase'

// Example: Auth with OTP
const { data, error } = await supabase.auth.signInWithOtp({
  phone: '+966512345678'
})

// Example: Listen to realtime changes
supabase
  .channel('news')
  .on('postgres_changes', 
    { event: '*', schema: 'public', table: 'news_items' },
    (payload) => console.log('News updated!', payload)
  )
  .subscribe()
```

## 🔐 Security Notes

- ✅ Anon key is safe for client-side (has Row Level Security)
- ⚠️ Service role key is SECRET - only use server-side
- 🔒 Set up Row Level Security (RLS) policies in Supabase for data protection

## 📚 Resources

- [Supabase Docs](https://supabase.com/docs)
- [Supabase Auth](https://supabase.com/docs/guides/auth)
- [Supabase Storage](https://supabase.com/docs/guides/storage)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)

## ✨ Your Current Setup Status

- ✅ Database: Connected via Prisma
- ✅ Supabase Clients: Configured and installed
- ⚠️ Storage: Waiting for service role key
- ⚠️ Auth: Using Authentica.sa (can migrate to Supabase Auth)
- ✅ Realtime: Ready to use with supabase client

All services are running and ready!
