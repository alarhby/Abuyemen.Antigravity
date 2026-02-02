# News Sources Feature Update

## Overview

Updated the news feed to display news sources instead of categories, with a modern UI showing source logos, news counts, and easy navigation.

## Changes Made

### 1. New Component: NewsSourcesFilter

**File**: `app/components/mycomponent/NewsSourcesFilter.tsx`

Features:

- Displays top 5 news sources with logos in circular avatars
- Shows news count badge for each source
- "All" option to show news from all sources
- "More" button to navigate to full sources list
- Fetches sources from API with active filtering
- Sorts sources by news count (most active first)

### 2. New Screen: News Sources List

**File**: `app/app/news/sources.tsx`

Features:

- Displays all active news sources
- Shows source logo, name, and news count
- Tap on a source to filter news by that source
- Statistics header showing total sources and news count
- Back navigation to news feed

### 3. Updated: News Feed Screen

**File**: `app/app/news/index.tsx`

Changes:

- Replaced category-based filtering with source-based filtering
- Uses `NewsSourcesFilter` instead of `NewsFilter`
- Supports `sourceId` query parameter for deep linking
- Filters news by selected source via API

## API Integration

The feature uses the following API endpoints:

### Get All Sources

```
GET /sources
```

Returns all news sources with:

- `id`: Source unique identifier
- `name`: Source name
- `logoUrl`: Source logo URL (optional)
- `category`: Source category (optional)
- `_count.items`: Number of news items from this source

### Get News by Source

```
GET /news?sourceId={sourceId}
```

Filters news items by the specified source ID.

## User Flow

1. **News Feed**: User sees top 5 sources with logos and counts
2. **Filter by Source**: Tap on a source to see only its news
3. **View All Sources**: Tap "More" button to see complete list
4. **Navigate Back**: From sources list, tap a source to return to filtered news feed

## UI Design

### Source Display

- **Circle Avatar**: 56x56px circular container
- **Logo**: Displays source logo if available
- **Initial**: Shows first letter of source name if no logo
- **Count Badge**: Green badge with news count
- **Active State**: Green background for selected source

### Colors

- Primary: `#4CAF50` (Green)
- Background: `#f5f5f5` (Light Gray)
- Text: `#333` (Dark Gray)
- Secondary Text: `#666`, `#999` (Gray shades)

## Navigation

### Deep Linking

The news feed supports source filtering via URL parameters:

```
/news?sourceId={sourceId}
```

### Routes

- `/news` - Main news feed
- `/news/sources` - All sources list

## Future Enhancements

Potential improvements:

1. Add source categories for grouping
2. Implement source search in sources list
3. Add favorite sources feature
4. Show source activity trends
5. Add source verification badges
