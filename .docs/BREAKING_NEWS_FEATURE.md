# Breaking News Feature Implementation

## Overview

This document describes the implementation of the breaking news feature for the Abu Yemen application.

## Features Implemented

### 1. Database Schema Updates

- **File**: `api/prisma/schema.prisma`
- **Changes**:
  - Added `breakingTimeWindow` field (default: 30 minutes) - configurable time window for displaying breaking news
  - Added `maxBreakingNews` field (default: 5) - maximum number of breaking news items to show simultaneously

### 2. Backend API

#### Settings Service

- **File**: `api/src/modules/news/services/settings.service.ts`
- **Purpose**: Manages news settings including breaking news configuration
- **Methods**:
  - `getSettings()` - Retrieves current settings (creates default if not exists)
  - `updateSettings()` - Updates settings with new values

#### Settings Controller

- **File**: `api/src/modules/news/controllers/settings.controller.ts`
- **Endpoints**:
  - `GET /news/settings` - Get current settings
  - `PUT /news/settings` - Update settings

#### News Service Enhancement

- **File**: `api/src/modules/news/services/news.service.ts`
- **New Method**: `getBreakingNews()`
  - Fetches news items matching breaking keywords
  - Filters by time window (only shows news within configured minutes from creation)
  - Limits results to configured maximum count
  - Returns news sorted by creation date (newest first)

#### News Controller Enhancement

- **File**: `api/src/modules/news/controllers/news.controller.ts`
- **New Endpoint**: `GET /news/breaking/list`
  - Returns list of current breaking news items

### 3. Mobile App (React Native)

#### Breaking News Banner Component

- **File**: `app/components/mycomponent/BreakingNewsBanner.tsx`
- **Features**:
  - Red banner with flash icon and "عاجل" (Breaking) label
  - Auto-scrolling animation through multiple breaking news items
  - Cycles through news every 5 seconds
  - Auto-refreshes data every 2 minutes
  - Clickable to navigate to full news article
  - Pagination dots indicator for multiple items
  - Responsive design with proper RTL support

#### News Feed Integration

- **File**: `app/app/news/index.tsx`
- **Changes**:
  - Added `BreakingNewsBanner` component at the top of the news feed
  - Positioned between header and filter sections

### 4. Admin Panel (Next.js)

#### Breaking News Settings Page

- **File**: `admin/app/news/breaking-settings/page.tsx`
- **Features**:
  - **Breaking Keywords Management**:
    - Display current keywords as badges
    - Add new keywords
    - Remove existing keywords
    - Default keywords: عاجل, هام, خطير, طارئ
  - **Time Window Configuration**:
    - Set duration (in minutes) for how long news is considered breaking
    - Default: 30 minutes
  - **Max Breaking News**:
    - Configure maximum number of breaking news to display
    - Range: 1-10
    - Default: 5
  - **Auto Fetch Interval**:
    - Configure how often to fetch new news
    - Minimum: 5 minutes
    - Default: 15 minutes
  - **UI Features**:
    - RTL (Right-to-Left) support for Arabic
    - Success/Error messages
    - Loading states
    - Clean, modern design using shadcn/ui components

## How It Works

### Breaking News Detection

1. When news is fetched and saved to the database, the `createdAt` timestamp is recorded
2. The system checks if the news title contains any of the configured breaking keywords
3. If matched, the news is eligible to be shown as breaking news

### Breaking News Display Logic

1. Frontend requests breaking news from `/news/breaking/list`
2. Backend:
   - Retrieves current settings (keywords, time window, max count)
   - Calculates time threshold (current time - time window)
   - Queries database for news:
     - Created after the time threshold
     - Title contains any breaking keyword (case-insensitive)
   - Returns up to `maxBreakingNews` items, sorted by newest first
3. Frontend displays in animated banner

### Configuration Flow

1. Admin opens breaking news settings page
2. Modifies keywords, time window, or max count
3. Saves settings
4. Settings are stored in database
5. Next breaking news request uses updated settings

## API Endpoints

### Get Breaking News

```
GET /news/breaking/list
Response: Array of breaking news items
```

### Get Settings

```
GET /news/settings
Response: {
  breakingKeywords: string[],
  breakingTimeWindow: number,
  maxBreakingNews: number,
  autoFetchInterval: number,
  ...
}
```

### Update Settings

```
PUT /news/settings
Body: {
  breakingKeywords?: string[],
  breakingTimeWindow?: number,
  maxBreakingNews?: number,
  ...
}
Response: Updated settings object
```

## Default Configuration

- **Breaking Keywords**: ['عاجل', 'هام', 'خطير', 'طارئ']
- **Time Window**: 30 minutes
- **Max Breaking News**: 5 items
- **Auto Fetch Interval**: 15 minutes

## Access

- **Admin Settings**: Navigate to `/news/breaking-settings` in the admin panel
- **User View**: Breaking news banner appears automatically at the top of the news feed when breaking news is available

## Future Enhancements

Potential improvements:

1. Push notifications for breaking news
2. Sound alerts for new breaking news
3. Priority levels for different keywords
4. Custom styling per keyword category
5. Analytics on breaking news engagement
6. Manual override to mark/unmark news as breaking
