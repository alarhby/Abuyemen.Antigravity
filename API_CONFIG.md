# API Configuration Guide

This document explains how the API URL is configured across all parts of the Abuyemen application.

## Overview

**Current API URL**: `https://abuyemen-api.vercel.app`

All API calls across the entire application now use a centralized configuration approach. Instead of hardcoding API URLs in individual files, each project uses environment variables to maintain a single source of truth for the API endpoint.

## Configuration by Project

### 1. Admin Dashboard (Next.js)

**Location**: `/admin`

**Environment Files**:
- `.env.local` - Development environment
- `.env.production` - Production environment

**Configuration**:
```dotenv
NEXT_PUBLIC_API_URL=https://abuyemen-api.vercel.app
```

**Usage**:
The API URL is centralized in `/admin/lib/api.ts`:

```typescript
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
export const API_URL = API_BASE_URL;
```

**In Components**:
Instead of defining the API URL locally, import it from the lib file:

```typescript
import { API_URL } from '@/lib/api';

const response = await fetch(`${API_URL}/endpoint`);
```

### 2. Mobile App (React Native/Expo)

**Location**: `/app`

**Environment Files**:
- `.env` - Main environment configuration

**Configuration**:
```dotenv
EXPO_PUBLIC_API_URL=https://abuyemen-api.vercel.app
```

### API Service Architecture

The mobile app uses `/app/src/services/api.ts` for intelligent URL resolution:

```typescript
// Priority 1: Environment variable (for production Vercel API)
const envApiUrl = process.env.EXPO_PUBLIC_API_URL;
if (envApiUrl && envApiUrl.startsWith('https://')) {
  return envApiUrl;
}

// Priority 2: Local development (platform-specific)
// Web: uses browser's hostname
// Android: uses 10.0.2.2:3001 (emulator gateway)
// iOS: uses localhost:3001
// Physical devices: uses Expo debug server IP
```

**In Components**:
```typescript
import { API_URL } from '../../src/services/api';

const response = await fetch(`${API_URL}/endpoint`);
```

### 3. API Backend (NestJS)

**Location**: `/api`

**Environment Files**:
- `.env` - Production environment
- `.env.local` - Local development environment

**Configuration**:
```dotenv
PORT=3001
API_URL=https://abuyemen-api.vercel.app
```

**Local Testing**:
To use a different API URL for local development, edit `.env.local`:

```dotenv
# Use Vercel API for local testing
API_URL=https://abuyemen-api.vercel.app

# OR use local API
# API_URL=http://localhost:3001
```

**Usage in Code**:
```typescript
const apiUrl = process.env.API_URL || `http://localhost:${port}`;
```

## How to Change the API URL

### Step 1: Identify Where to Change

The API URL is used in:
- Frontend requests (Admin, Mobile App)
- Backend responses (File uploads, etc.)

### Step 2: Update All Configuration Files

**For Production**:
1. Update `/admin/.env.production`:
   ```dotenv
   NEXT_PUBLIC_API_URL=https://your-new-api-url.com
   ```

2. Update `/admin/.env.local` (for local development):
   ```dotenv
   NEXT_PUBLIC_API_URL=https://your-new-api-url.com
   ```

3. Update `/app/.env`:
   ```dotenv
   EXPO_PUBLIC_API_URL=https://your-new-api-url.com
   ```

4. Update `/api/.env`:
   ```dotenv
   API_URL=https://your-new-api-url.com
   ```

**For Local Development Only**:

Update `/api/.env.local`:
```dotenv
API_URL=http://localhost:3001
```

And `/admin/.env.local`:
```dotenv
NEXT_PUBLIC_API_URL=http://localhost:3001
```

And `/app/.env`:
```dotenv
EXPO_PUBLIC_API_URL=http://localhost:3001
```

### Step 3: Restart Services

After updating the environment files, restart:

1. **Admin Dashboard**:
   ```bash
   cd admin
   npm run dev
   ```

2. **Mobile App**:
   ```bash
   cd app
   npm start
   ```

3. **API Backend**:
   ```bash
   cd api
   npm start
   ```

## Environment Variable Naming

- **Admin/Frontend**: `NEXT_PUBLIC_API_URL` (Next.js convention, accessible in browser)
- **Mobile App**: `EXPO_PUBLIC_API_URL` (Expo convention, publicly accessible)
- **API Backend**: `API_URL` (Internal server variable)

The `NEXT_PUBLIC_` and `EXPO_PUBLIC_` prefixes indicate these variables will be exposed to the frontend and must not contain sensitive data.

## Architecture Diagram

```
┌─────────────────────────────────────┐
│  Admin Dashboard (Next.js)          │
│  .env.local / .env.production       │
│  NEXT_PUBLIC_API_URL                │
└──────────────┬──────────────────────┘
               │
               │ fetch()
               ▼
        ┌─────────────────┐
        │  API Endpoint   │
        │  https://       │
        │ abuyemen-api    │
        │ .vercel.app     │
        └────────┬────────┘
                 │
        ┌────────┴────────┐
        ▼                 ▼
   ┌──────────┐    ┌──────────────┐
   │  Mobile  │    │  API Backend │
   │  App     │    │  (NestJS)    │
   │ .env     │    │  .env        │
   └──────────┘    └──────────────┘
```

## Testing the Configuration

### Test Admin Panel API Calls

1. Open browser DevTools (F12)
2. Go to Network tab
3. Check if requests are going to `https://abuyemen-api.vercel.app`

### Test Mobile App API Calls

1. Run the mobile app with Expo
2. Check console logs for API URL being used:
   ```
   ✅ Using API URL from environment: https://abuyemen-api.vercel.app
   ```

### Test Backend API

1. Check backend logs for configured API URL
2. Verify file upload responses use the correct URL

## Troubleshooting

### API Calls Going to Wrong URL

1. **Admin**: Check `.env.local` and `.env.production` files
2. **Mobile**: Check `.env` file and verify build is using correct env
3. **Backend**: Check `.env` and `.env.local` files

### Changes Not Taking Effect

1. Clear build cache:
   - Admin: `rm -r .next`
   - Mobile: `npm start -- --clear`
   - API: `npm run build`

2. Restart development servers

3. Clear browser cache (Admin only)

### Environment Variables Not Loaded

1. Verify the `.env` file path is correct
2. Ensure file is not in `.gitignore` (unless it should be)
3. Check file syntax - no spaces around `=` sign
4. Restart the development server

## Best Practices

1. ✅ **DO**: Store API URL in environment variables
2. ✅ **DO**: Use centralized config files (api.ts, services/api.ts)
3. ✅ **DO**: Import and use the centrally configured URL
4. ❌ **DON'T**: Hardcode API URLs in component files
5. ❌ **DON'T**: Duplicate API URL configuration
6. ❌ **DON'T**: Put sensitive data in `NEXT_PUBLIC_*` or `EXPO_PUBLIC_*` variables

## Quick Reference

| Project | Env File | Variable Name | Current Value |
|---------|----------|---------------|---------------|
| Admin | `.env.local` | `NEXT_PUBLIC_API_URL` | `https://abuyemen-api.vercel.app` |
| Admin | `.env.production` | `NEXT_PUBLIC_API_URL` | `https://abuyemen-api.vercel.app` |
| Mobile App | `.env` | `EXPO_PUBLIC_API_URL` | `https://abuyemen-api.vercel.app` |
| API Backend | `.env` | `API_URL` | `https://abuyemen-api.vercel.app` |
| API Backend | `.env.local` | `API_URL` | `https://abuyemen-api.vercel.app` |

---

**Last Updated**: February 2026

**Configured by**: API Configuration System

For questions or updates, refer to the environment files in each project directory.
