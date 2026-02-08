import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl, Platform, useWindowDimensions } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { theme } from '../../theme';
import { API_URL } from '../../src/services/api';
import { NewsCard } from '../../components/mycomponent/NewsCard';
import { NewsSourcesFilter } from '../../components/mycomponent/NewsSourcesFilter';
import { BreakingNewsBanner } from '../../components/mycomponent/BreakingNewsBanner';

interface NewsSource {
  name: string;
  logoUrl?: string;
}

interface NewsItem {
  id: string;
  title: string;
  summary: string;
  imageUrl: string | null;
  source: NewsSource;
  publishedAt: string;
  url: string;
}

export default function NewsFeedScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { width } = useWindowDimensions();
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSource, setSelectedSource] = useState(params.sourceId as string || 'all');

  // Determine Columns for Grid
  const isWeb = Platform.OS === 'web';
  const numColumns = isWeb ? (width > 1200 ? 3 : (width > 800 ? 2 : 1)) : 1;

  const fetchNews = useCallback(async (isRefresh = false, search = searchQuery, source = selectedSource) => {
    if (!isRefresh && !hasMore) return;

    try {
      const pageToFetch = isRefresh ? 1 : page;
      const queryParams = new URLSearchParams({
        page: pageToFetch.toString(),
        limit: '20',
        sortBy: 'latest',
      });
      
      if (search) queryParams.append('q', search);
      if (source && source !== 'all') queryParams.append('sourceId', source);

      const response = await fetch(`${API_URL}/news?${queryParams.toString()}`);
      const data = await response.json();
      
      if (isRefresh) {
        setNews(data.items);
        setPage(2);
      } else {
        setNews(prev => [...prev, ...data.items]);
        setPage(p => p + 1);
      }
      
      setHasMore(data.items.length === 20);
    } catch (error) {
      console.error('Error fetching news:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [page, hasMore]); // Dependencies will be managed manually for search/sort

  // Effect for Initial Load & Filter Changes
  useEffect(() => {
    setLoading(true);
    // Debounce search
    const timer = setTimeout(() => {
      setPage(1);
      setHasMore(true);
      fetchNews(true, searchQuery, selectedSource);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery, selectedSource]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchNews(true, searchQuery, selectedSource);
  };

  const renderItem = ({ item }: { item: NewsItem }) => (
    <View style={[styles.cardWrapper, isWeb && { width: `${100 / numColumns}%` }]}>
      <NewsCard item={item} />
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Search Bar - STICKY */}
      <NewsSourcesFilter 
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedSource={selectedSource}
        onSourceChange={setSelectedSource}
        hideSources={true}
      />

      {loading && page === 1 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : (
        <FlatList
          key={numColumns} // Force re-render on column change
          data={news}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          numColumns={numColumns}
          ListHeaderComponent={
            <>
              <BreakingNewsBanner />
              <NewsSourcesFilter 
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedSource={selectedSource}
                onSourceChange={setSelectedSource}
                hideSearch={true}
              />
            </>
          }
          contentContainerStyle={[
            styles.list, 
            isWeb && { maxWidth: 1200, alignSelf: 'center', width: '100%' }
          ]}
          columnWrapperStyle={numColumns > 1 ? { gap: 16 } : undefined}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          onEndReached={() => {
            if (!loading && hasMore) fetchNews(false, searchQuery, selectedSource);
          }}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            loading && page > 1 ? <ActivityIndicator color={theme.colors.primary} style={{ margin: 20 }} /> : null
          }
          ListEmptyComponent={
            !loading ? (
              <Text style={styles.emptyText}>
                {searchQuery ? 'لا توجد نتائج بحث' : 'لا توجد أخبار حالياً'}
              </Text>
            ) : null
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    paddingVertical: 16,
  },
  cardWrapper: {
    flex: 1,
    paddingHorizontal: 16,
    marginBottom: 8,
    // Add gap handling for web grid if needed manually, but columnWrapperStyle handles typical gaps
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    color: '#999',
    fontSize: 16,
  }
});
