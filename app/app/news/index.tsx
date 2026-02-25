import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl, Platform, useWindowDimensions, Modal, ScrollView, TextInput, TouchableOpacity, Switch, Image } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { theme } from '../../theme';
import { API_URL, fixImageUrl } from '../../src/services/api';
import { BreakingNewsBanner } from '../../components/mycomponent/BreakingNewsBanner';
import { BottomNav } from '../../components/mycomponent/BottomNav';
import { SearchAndFilter } from '../../components/mycomponent/SearchAndFilter';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';


interface NewsSource {
  id: string;
  name: string;
  logoUrl?: string;
  _count?: { items: number };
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
  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSource, setSelectedSource] = useState(params.sourceId as string || null);
  const [showFilter, setShowFilter] = useState(false);
  const [sources, setSources] = useState<NewsSource[]>([]);
  
  // New Filters
  const [selectedTime, setSelectedTime] = useState<string>('الكل');
  const [isBreaking, setIsBreaking] = useState(false);
  const [mostWatched, setMostWatched] = useState(false);
  
  // Temporary Filter States (for Modal)
  const [tempSelectedSource, setTempSelectedSource] = useState<string | null>(null);
  const [tempSelectedTime, setTempSelectedTime] = useState<string>('الكل');
  const [tempIsBreaking, setTempIsBreaking] = useState(false);
  const [tempMostWatched, setTempMostWatched] = useState(false);

  // Time Options
  const TIME_OPTIONS = ['الكل', 'اليوم', 'أمس', 'هذا الأسبوع', 'هذا الشهر'];

  // Determine Columns for Grid
  const isWeb = Platform.OS === 'web';
  const numColumns = isWeb ? (width > 1200 ? 3 : (width > 800 ? 2 : 1)) : 1;

  // Fetch Sources
  useEffect(() => {
    const fetchSources = async () => {
      try {
        const response = await fetch(`${API_URL}/sources`);
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data)) {
            const activeSources = data
              .filter((s: NewsSource) => s._count?.items && s._count.items > 0)
              .sort((a: NewsSource, b: NewsSource) => (b._count?.items || 0) - (a._count?.items || 0));
            setSources(activeSources);
          }
        }
      } catch (error) {
        console.error('Error fetching sources:', error);
      }
    };
    fetchSources();
  }, []);

  const fetchNews = useCallback(async (isRefresh = false, search = searchQuery, source = selectedSource, time = selectedTime, breaking = isBreaking, popular = mostWatched) => {
    if (!isRefresh && !hasMore) return;

    try {
      const pageToFetch = isRefresh ? 1 : page;
      const queryParams = new URLSearchParams({
        page: pageToFetch.toString(),
        limit: '20',
        sortBy: popular ? 'popular' : 'latest',
      });
      
      if (search) queryParams.append('q', search);
      if (source && source !== 'all') queryParams.append('sourceId', source);
      if (breaking) queryParams.append('breaking', 'true');
      if (time && time !== 'الكل') {
        // Map time label to query param if backend supports it. 
        // For now sending simplistic mapping or skipping if not supported.
        // Assuming backend might take 'timeRange'.
        let range = 'all';
        if (time === 'اليوم') range = 'today';
        else if (time === 'أمس') range = 'yesterday';
        else if (time === 'هذا الأسبوع') range = 'week';
        else if (time === 'هذا الشهر') range = 'month';
        queryParams.append('timeRange', range);
      }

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
  }, [page, hasMore]);

  // Handle Filter Apply/Reset
  const openFilterModal = () => {
    setTempSelectedSource(selectedSource);
    setTempSelectedTime(selectedTime);
    setTempIsBreaking(isBreaking);
    setTempMostWatched(mostWatched);
    setShowFilter(true);
  };

  const handleApplyFilters = () => {
    setSelectedSource(tempSelectedSource);
    setSelectedTime(tempSelectedTime);
    setIsBreaking(tempIsBreaking);
    setMostWatched(tempMostWatched);
    setShowFilter(false);
    
    // Trigger fetch
    setPage(1);
    setHasMore(true);
    fetchNews(true, searchQuery, tempSelectedSource, tempSelectedTime, tempIsBreaking, tempMostWatched);
  };

  const handleResetFilters = () => {
    setTempSelectedSource(null);
    setTempSelectedTime('الكل');
    setTempIsBreaking(false);
    setTempMostWatched(false);
  };

  // Effect for Initial Load & Filter Changes (Search Only)
  useEffect(() => {
    setLoading(true);
    // Debounce search
    const timer = setTimeout(() => {
      setPage(1);
      setHasMore(true);
      fetchNews(true, searchQuery, selectedSource, selectedTime, isBreaking, mostWatched);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]); // Only trigger on Search. Other filters trigger via Apply Button.

  const onRefresh = () => {
    setRefreshing(true);
    fetchNews(true, searchQuery, selectedSource);
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / 60000);
    if (diffInMinutes < 1) return 'الآن';
    if (diffInMinutes < 60) return `منذ ${diffInMinutes} دقيقة`;
    const hours = Math.floor(diffInMinutes / 60);
    if (hours < 24) return `منذ ${hours} ساعة`;
    const days = Math.floor(hours / 24);
    return `منذ ${days} يوم`;
  };

  const renderItem = ({ item }: { item: NewsItem }) => (
    <TouchableOpacity
      style={[styles.card, isWeb && { width: `${100 / numColumns}%` }]}
      activeOpacity={0.8}
      onPress={() => router.push(`/news/${item.id}`)}
    >
      {/* Text content — appears on RIGHT in RTL */}
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle} numberOfLines={3}>{item.title}</Text>
        <View style={styles.cardFooter}>
          <Text style={styles.cardSource}>{item.source?.name}</Text>
          <View style={styles.cardDot} />
          <Text style={styles.cardTime}>{getTimeAgo(item.publishedAt)}</Text>
        </View>
      </View>

      {/* Image — appears on LEFT in RTL (via row-reverse) */}
      <View style={styles.cardImageBox}>
        {item.imageUrl ? (
          <Image source={{ uri: fixImageUrl(item.imageUrl) }} style={styles.cardImage} />
        ) : (
          <View style={styles.cardImagePlaceholder}>
            <Ionicons name="newspaper-outline" size={28} color="#D1D5DB" />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={{ height: 40 }} />
      {/* Search Bar - STICKY */}
      {/* Search Bar & Filter Button */}
      <SearchAndFilter
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={() => {}}
        placeholder="ابحث عن الأخبار..."
        filterVisible={showFilter}
        setFilterVisible={setShowFilter}
        onReset={handleResetFilters}
        onApply={handleApplyFilters}
      >
        {/* ── Time Filter ── */}
        <View style={styles.filterSection}>
          <View style={styles.filterLabelRow}>
            <Ionicons name="time-outline" size={18} color="#10B981" />
            <Text style={styles.filterLabel}>الوقت</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScrollList}>
            {TIME_OPTIONS.map((time) => (
              <TouchableOpacity
                key={time}
                style={[styles.filterChip, tempSelectedTime === time && styles.filterChipActive]}
                onPress={() => setTempSelectedTime(time)}
              >
                {tempSelectedTime === time && (
                  <Ionicons name="checkmark-circle" size={14} color="#10B981" style={{ marginLeft: 4 }} />
                )}
                <Text style={[styles.filterChipText, tempSelectedTime === time && styles.filterChipTextActive]}>
                  {time}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.filterDivider} />

        {/* ── Source Filter ── */}
        <View style={styles.filterSection}>
          <View style={styles.filterLabelRow}>
            <Ionicons name="newspaper-outline" size={18} color="#10B981" />
            <Text style={styles.filterLabel}>المصدر</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScrollList}>
            <TouchableOpacity
              style={[styles.filterChip, tempSelectedSource === null && styles.filterChipActive]}
              onPress={() => setTempSelectedSource(null)}
            >
              {tempSelectedSource === null && (
                <Ionicons name="checkmark-circle" size={14} color="#10B981" style={{ marginLeft: 4 }} />
              )}
              <Text style={[styles.filterChipText, tempSelectedSource === null && styles.filterChipTextActive]}>
                الكل
              </Text>
            </TouchableOpacity>
            {sources.map((source) => (
              <TouchableOpacity
                key={source.id}
                style={[styles.filterChip, tempSelectedSource === source.id && styles.filterChipActive]}
                onPress={() => setTempSelectedSource(source.id)}
              >
                {tempSelectedSource === source.id && (
                  <Ionicons name="checkmark-circle" size={14} color="#10B981" style={{ marginLeft: 4 }} />
                )}
                <Text style={[styles.filterChipText, tempSelectedSource === source.id && styles.filterChipTextActive]}>
                  {source.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.filterDivider} />

        {/* ── Toggles ── */}
        <View style={styles.filterSection}>
          <View style={styles.filterLabelRow}>
            <Ionicons name="options-outline" size={18} color="#10B981" />
            <Text style={styles.filterLabel}>خيارات إضافية</Text>
          </View>

          <View style={styles.toggleRow}>
            <Switch
              value={tempIsBreaking}
              onValueChange={setTempIsBreaking}
              trackColor={{ false: '#D1D5DB', true: '#10B981' }}
              thumbColor={tempIsBreaking ? '#fff' : '#f4f4f4'}
            />
            <View style={styles.toggleTextGroup}>
              <Text style={styles.toggleLabel}>أخبار عاجلة فقط</Text>
              <Text style={styles.toggleSubLabel}>عرض الأخبار العاجلة والمستجدة</Text>
            </View>
            <View style={styles.toggleIconBox}>
              <Ionicons name="flash" size={20} color={tempIsBreaking ? '#10B981' : '#9CA3AF'} />
            </View>
          </View>

          <View style={styles.toggleRow}>
            <Switch
              value={tempMostWatched}
              onValueChange={setTempMostWatched}
              trackColor={{ false: '#D1D5DB', true: '#10B981' }}
              thumbColor={tempMostWatched ? '#fff' : '#f4f4f4'}
            />
            <View style={styles.toggleTextGroup}>
              <Text style={styles.toggleLabel}>الأكثر مشاهدة</Text>
              <Text style={styles.toggleSubLabel}>ترتيب حسب عدد المشاهدات</Text>
            </View>
            <View style={styles.toggleIconBox}>
              <Ionicons name="eye" size={20} color={tempMostWatched ? '#10B981' : '#9CA3AF'} />
            </View>
          </View>
        </View>
      </SearchAndFilter>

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
              
              {/* Sources Strip */}
              <View style={styles.sourcesSection}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sourcesList} style={{flexDirection: 'row'}}>
                  {/* All Sources Option */}
                  <TouchableOpacity
                    style={styles.sourceItem}
                    onPress={() => {
                        setSelectedSource(null);
                        setTempSelectedSource(null);
                        setLoading(true);
                        fetchNews(true, searchQuery, null, selectedTime, isBreaking, mostWatched);
                    }}
                  >
                    <View style={[styles.sourceIcon, !selectedSource && { backgroundColor: '#ECFDF5' }]}>
                      <Ionicons name="apps" size={28} color={!selectedSource ? "#10B981" : "#6B7280"} />
                    </View>
                    <Text style={[styles.sourceName, !selectedSource && styles.sourceNameActive]}>
                      الكل
                    </Text>
                  </TouchableOpacity>

                  {/* Fetched Sources */}
                  {sources.map((source) => (
                    <TouchableOpacity
                      key={source.id}
                      style={styles.sourceItem}
                      onPress={() => {
                          setSelectedSource(source.id);
                          setTempSelectedSource(source.id);
                          setLoading(true);
                          fetchNews(true, searchQuery, source.id, selectedTime, isBreaking, mostWatched);
                      }}
                    >
                      <View style={[styles.sourceIcon, selectedSource === source.id && { backgroundColor: '#ECFDF5' }]}>
                        {source.logoUrl ? (
                          <Image source={{ uri: source.logoUrl }} style={{ width: 40, height: 40, borderRadius: 20 }} resizeMode="contain" />
                        ) : (
                          <Text style={{ fontSize: 18, fontWeight: 'bold', color: selectedSource === source.id ? "#10B981" : "#6B7280" }}>
                            {source.name.charAt(0)}
                          </Text>
                        )}
                      </View>
                      <Text style={[styles.sourceName, selectedSource === source.id && styles.sourceNameActive]}>
                        {source.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </>
          }
          contentContainerStyle={[
            styles.list, 
            isWeb && { maxWidth: 1200, alignSelf: 'center', width: '100%' }
          ]}
          columnWrapperStyle={numColumns > 1 ? { gap: 16 } : undefined}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#10B981']} />
          }
          onEndReached={() => {
            if (!loading && hasMore) fetchNews(false, searchQuery, selectedSource, selectedTime, isBreaking, mostWatched);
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

      


      <BottomNav />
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
  },
  // Inline news card (LatestNewslist style)
  card: {
    flexDirection: 'row-reverse',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 12,
    marginHorizontal: 16,
    marginBottom: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  cardContent: {
    flex: 1,
    justifyContent: 'space-between',
    height: 90,
    paddingVertical: 4,
    alignItems: 'stretch',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1F2937',
    lineHeight: 22,
    //textAlign: 'right',
  },
  cardFooter: {
    flexDirection: 'row',
    direction: 'rtl',
    alignItems: 'center',
    gap: 6,
  },
  cardSource: {
    fontSize: 13,
    color: '#10B981',
    fontWeight: '600',
  },
  cardTime: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  cardDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D5DB',
  },
  cardImageBox: {
    width: 90,
    height: 90,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
    marginRight: 12,
  },
  cardImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  cardImagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    color: '#999',
    fontSize: 16,
  },
  searchContainer: { // Keeping searchContainer style for potential external wrapping, though component has its own.
    // Actually the component handles searchContainer. If we don't need it for spacing, we can remove it.
    // But News had margin/padding.
    // The component has paddingHorizontal: 16, paddingVertical: 16.
    // News had marginTop: 20, marginBottom: 8.
    // I should check if component fits.
    // I'll leave empty for now or remove if unused.
  },
  // Removed internal Search/Modal Styles
  // Keeping Content Styles
  filterSection: {
    direction: 'rtl',
    marginBottom: 8,
  },
  filterLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
    direction: 'rtl',
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
  },
  filterDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 16,
  },
  filterScrollList: {
    gap: 8,
    paddingBottom: 8,
    paddingHorizontal: 2,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 24,
    backgroundColor: '#F9FAFB',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    gap: 4,
  },
  filterChipActive: {
    backgroundColor: '#ECFDF5',
    borderColor: '#10B981',
  },
  filterChipText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: '#059669',
    fontWeight: '700',
  },
  toggleRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 10,
  },
  toggleIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  toggleTextGroup: {
    flex: 1,
    alignItems: 'flex-end',
    gap: 2,
  },
  toggleLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'right',
  },
  toggleSubLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'right',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  // New Sources Design
  sourcesSection: {
    backgroundColor: '#fff',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    marginBottom: 8,
  },
  sourcesList: {
    paddingHorizontal: 16,
    gap: 20,
    flexDirection: 'row-reverse',
  },
  sourceItem: {
    alignItems: 'center',
    minWidth: 70,
  },
  sourceIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  sourceName: {
    fontSize: 13,
    color: '#374151',
    fontWeight: '500',
    textAlign: 'center',
  },
  sourceNameActive: {
    color: '#10B981',
    fontWeight: 'bold',
  },
});
