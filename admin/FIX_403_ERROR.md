# Fix 403 Error When Adding News Sources

## Problem

Getting 403 Forbidden error when trying to add news sources at:
`https://abuyemen-api.vercel.app/sources`

## Root Cause

The admin panel is missing the `NEXT_PUBLIC_ADMIN_USER_ID` environment variable in production, which is required for API authentication.

## Solution

### Option 1: Set Environment Variable via Vercel Dashboard (RECOMMENDED)

1. **Go to Vercel Dashboard**
   - Visit: https://vercel.com/alarhbys-projects/abuyemen

2. **Navigate to Settings**
   - Click on your project "abuyemen"
   - Go to "Settings" tab
   - Click "Environment Variables" in the left sidebar

3. **Add the Missing Variable**
   - Click "Add New" button
   - **Key**: `NEXT_PUBLIC_ADMIN_USER_ID`
   - **Value**: `9ded5175-3cd5-4efe-8c22-33ac6f9f0110`
   - **Environments**: Check ✅ Production, Preview, Development
   - Click "Save"

4. **Redeploy**
   - Go to "Deployments" tab
   - Click the three dots (...) on the latest deployment
   - Click "Redeploy"
   - Wait for deployment to complete

### Option 2: Set via Vercel CLI

```bash
cd admin
npx vercel env add NEXT_PUBLIC_ADMIN_USER_ID production
# When prompted, enter: 9ded5175-3cd5-4efe-8c22-33ac6f9f0110
npx vercel --prod
```

## Verify the Fix

After redeployment:

1. **Open your admin panel**: https://abuyemen.vercel.app
2. **Navigate to News Sources**: `/news/sources`
3. **Try adding a new source**
4. **Check the Network tab** in browser DevTools:
   - The request should include header: `X-User-Id: 9ded5175-3cd5-4efe-8c22-33ac6f9f0110`
   - Response should be 200 or 201, not 403

## How Authentication Works

The API service (`admin/lib/api.ts`) automatically adds the admin user ID to all requests:

```typescript
headers: {
  'Content-Type': 'application/json',
  ...(ADMIN_USER_ID ? { 'X-User-Id': ADMIN_USER_ID } : {}),
  ...(options?.headers || {}),
}
```

Without `NEXT_PUBLIC_ADMIN_USER_ID` set in production:

- ❌ No `X-User-Id` header is sent
- ❌ API returns 403 Forbidden
- ❌ Cannot create/update/delete resources

With `NEXT_PUBLIC_ADMIN_USER_ID` properly set:

- ✅ `X-User-Id` header is sent with every request
- ✅ API authenticates the admin user
- ✅ Full CRUD operations work

## Current Deployment Status

**Latest Deployment**: ✅ Complete

- **URL**: https://abuyemen.vercel.app
- **Production**: https://abuyemen-admin-52asnpjbd-alarhbys-projects.vercel.app
- **Deployed**: Just now
- **Status**: Waiting for environment variable to be set

## Environment Variables Checklist

Make sure these are set in Vercel Production:

- ✅ `NEXT_PUBLIC_API_URL` = `https://abuyemen-api.vercel.app`
- ✅ `NEXT_PUBLIC_SUPABASE_URL` = `https://wztnchldfboarwbkcnnd.supabase.co`
- ✅ `NEXT_PUBLIC_SUPABASE_ANON_KEY` = `eyJhbGci...`
- ⚠️ `NEXT_PUBLIC_ADMIN_USER_ID` = `9ded5175-3cd5-4efe-8c22-33ac6f9f0110` **(NEEDS TO BE SET)**

## Testing After Fix

Test these operations to confirm everything works:

1. **View News Sources** - Should load without errors
2. **Add New Source** - Should create successfully
3. **Edit Source** - Should update successfully
4. **Delete Source** - Should delete successfully
5. **Fetch News** - Should trigger fetch successfully

## Additional Notes

- The `NEXT_PUBLIC_` prefix makes this variable available in the browser
- This is safe because it's just an identifier, not a secret key
- The actual authentication/authorization happens on the API server
- Local development already has this set in `.env.local`

## Quick Links

- **Vercel Dashboard**: https://vercel.com/alarhbys-projects/abuyemen
- **Admin Panel**: https://abuyemen.vercel.app
- **API Endpoint**: https://abuyemen-api.vercel.app
- **Inspect Deployment**: https://vercel.com/alarhbys-projects/abuyemen

## Need Help?

If the issue persists after setting the environment variable:

1. Check browser console for errors
2. Check Network tab for the actual request headers
3. Verify the environment variable is showing in Vercel dashboard
4. Try a hard refresh (Ctrl+Shift+R) to clear cache
5. Check if the API endpoint is working: `https://abuyemen-api.vercel.app/sources`
