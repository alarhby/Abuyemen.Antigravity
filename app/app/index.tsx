import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  ActivityIndicator,
  FlatList,
  RefreshControl,
  TextInput,
  Switch,
  Platform,
  useWindowDimensions,
  ScrollView,
  Animated
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { BottomNavNews } from '../components/mycomponent/BottomNavNews';
import { API_URL, fixImageUrl } from '../src/services/api';
import { theme } from '../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const STATUS_BAR_HEIGHT = Platform.OS === 'ios' ? 44 : (Platform.OS === 'web' ? 0 : 32);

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
  isBreaking: boolean;
}

export default function Home() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const sourceIdParam = params.sourceId as string;

  const flatListRef = useRef<FlatList>(null);
  const hasScrolledToHeader = useRef(false);

  const { width } = useWindowDimensions();
  const isWeb = Platform.OS === 'web';
  const [isCompressed, setIsCompressed] = useState(false);
  const numColumns = isCompressed ? 1 : (isWeb ? (width > 1200 ? 3 : (width > 800 ? 2 : 1)) : 1);

  // News States
  const [breakingNews, setBreakingNews] = useState<NewsItem[]>([]);

  const [sources, setSources] = useState<NewsSource[]>([]);
  const [feedNews, setFeedNews] = useState<NewsItem[]>([]);

  // Loading & Pagination States
  const [loadingFeed, setLoadingFeed] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);



  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSource, setSelectedSource] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>('الكل');
  const [isBreakingOnly, setIsBreakingOnly] = useState(false);
  const [isMostWatched, setIsMostWatched] = useState(false);

  // Filter Sheet / Modal state
  const [showFilterModal, setShowFilterModal] = useState(false);

  // Temp Filter States (for Modal)
  const [tempSelectedTime, setTempSelectedTime] = useState<string>('الكل');
  const [tempIsBreakingOnly, setTempIsBreakingOnly] = useState(false);
  const [tempIsMostWatched, setTempIsMostWatched] = useState(false);

  // Animations
  const breakingNewsFade = useRef(new Animated.Value(1)).current;
  const breakingNewsPulse = useRef(new Animated.Value(1)).current;
  const scrollY = useRef(new Animated.Value(0)).current;
  const [stickyHeaderTop, setStickyHeaderTop] = useState(0);
  const [currentBreakingIndex, setCurrentBreakingIndex] = useState(0);

  const TIME_OPTIONS = ['الكل', 'اليوم', 'أمس', 'هذا الأسبوع', 'هذا الشهر'];

  // React to source parameter navigation
  useEffect(() => {
    if (sourceIdParam) {
      setSelectedSource(sourceIdParam);
      hasScrolledToHeader.current = false;
    }
  }, [sourceIdParam]);

  // Auto-scroll to sticky header once measured
  useEffect(() => {
    if (sourceIdParam && stickyHeaderTop > 0 && !hasScrolledToHeader.current) {
      hasScrolledToHeader.current = true;
      setTimeout(() => {
        flatListRef.current?.scrollToOffset({
          offset: stickyHeaderTop,
          animated: true,
        });
      }, 100);
    }
  }, [sourceIdParam, stickyHeaderTop]);

  // 1. Fetch Initial Data (Breaking, Sources)
  useEffect(() => {
    fetchBreakingNews();
    fetchSources();
  }, []);

  // 2. Fetch Main Feed News based on filters & search
  useEffect(() => {
    setLoadingFeed(true);
    const delayDebounce = setTimeout(() => {
      setPage(1);
      setHasMore(true);
      fetchFeedNews(true, searchQuery, selectedSource, selectedTime, isBreakingOnly, isMostWatched);
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery, selectedSource, selectedTime, isBreakingOnly, isMostWatched]);

  // Breaking News Banner Animation & Loop
  useEffect(() => {
    if (breakingNews.length > 1) {
      const interval = setInterval(() => {
        Animated.timing(breakingNewsFade, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }).start(() => {
          setCurrentBreakingIndex((prev) => (prev + 1) % breakingNews.length);
          Animated.timing(breakingNewsFade, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }).start();
        });
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [breakingNews.length]);

  // Pulse animation for "عاجل" badge
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(breakingNewsPulse, {
          toValue: 1.08,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(breakingNewsPulse, {
          toValue: 1.0,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const fetchBreakingNews = async () => {
    try {
      const response = await fetch(`${API_URL}/news/breaking/list`);
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          setBreakingNews(data);
        }
      }
    } catch (error) {
      console.error('Error fetching breaking news:', error);
    }
  };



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

  const fetchFeedNews = async (
    isRefresh = false,
    search = searchQuery,
    source = selectedSource,
    time = selectedTime,
    breaking = isBreakingOnly,
    popular = isMostWatched
  ) => {
    if (!isRefresh && !hasMore) return;
    if (loadingMore) return;

    try {
      if (isRefresh) {
        setLoadingFeed(true);
      } else {
        setLoadingMore(true);
      }

      const pageToFetch = isRefresh ? 1 : page;
      const queryParams = new URLSearchParams({
        page: pageToFetch.toString(),
        limit: '15',
        sortBy: popular ? 'popular' : 'latest',
      });

      if (search) queryParams.append('q', search);
      if (source) queryParams.append('sourceId', source);
      if (breaking) queryParams.append('breaking', 'true');

      if (time && time !== 'الكل') {
        let range = 'all';
        if (time === 'اليوم') range = 'today';
        else if (time === 'أمس') range = 'yesterday';
        else if (time === 'هذا الأسبوع') range = 'week';
        else if (time === 'هذا الشهر') range = 'month';
        queryParams.append('timeRange', range);
      }

      const response = await fetch(`${API_URL}/news?${queryParams.toString()}`);
      if (response.ok) {
        const data = await response.json();
        if (data && Array.isArray(data.items)) {
          if (isRefresh) {
            setFeedNews(data.items);
            setPage(2);
          } else {
            setFeedNews((prev) => [...prev, ...data.items]);
            setPage((p) => p + 1);
          }
          setHasMore(data.items.length === 15);
        }
      }
    } catch (error) {
      console.error('Error fetching feed news:', error);
    } finally {
      setLoadingFeed(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      fetchBreakingNews(),
      fetchSources(),
      fetchFeedNews(true, searchQuery, selectedSource, selectedTime, isBreakingOnly, isMostWatched)
    ]);
  };

  const handleLoadMore = () => {
    if (!loadingFeed && !loadingMore && hasMore) {
      fetchFeedNews(false, searchQuery, selectedSource, selectedTime, isBreakingOnly, isMostWatched);
    }
  };

  // Filter handlers
  const openFilters = () => {
    setTempSelectedTime(selectedTime);
    setTempIsBreakingOnly(isBreakingOnly);
    setTempIsMostWatched(isMostWatched);
    setShowFilterModal(true);
  };

  const applyFilters = () => {
    setSelectedTime(tempSelectedTime);
    setIsBreakingOnly(tempIsBreakingOnly);
    setIsMostWatched(tempIsMostWatched);
    setShowFilterModal(false);
  };

  const resetFilters = () => {
    setTempSelectedTime('الكل');
    setTempIsBreakingOnly(false);
    setTempIsMostWatched(false);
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




  // Render Feed List Card (Vertical item)
  const renderFeedItem = ({ item, index }: { item: NewsItem; index: number }) => {
    if (isCompressed) {
      const isLastItem = index === feedNews.length - 1;
      return (
        <TouchableOpacity
          style={[
            styles.compressedRow,
            isWeb && { maxWidth: 1200, alignSelf: 'center', width: '100%' },
            isLastItem && {
              borderBottomLeftRadius: 12,
              borderBottomRightRadius: 12,
              borderBottomWidth: 1,
              borderBottomColor: '#E5E7EB',
            }
          ]}
          activeOpacity={0.7}
          onPress={() => router.push(`/news/${item.id}`)}
        >
          {/* Title Column (Right in RTL) */}
          <View style={[styles.compressedTitleContainer, { flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
            {item.isBreaking && (
                <Ionicons name="flash" size={14} color="#EF4444" style={{ marginLeft: 4 }} />
              )}
              {item.source.logoUrl ? (
              <Image source={{ uri: fixImageUrl(item.source.logoUrl) }} style={styles.compressedSourceLogo as any} />
            ) : (
              <View style={styles.compressedSourceLogoFallback}>
                <Text style={styles.compressedSourceInitial}>{item.source.name.charAt(0)}</Text>
              </View>
            )}
            <Text style={[styles.compressedTitle, { flex: 1 }]} numberOfLines={2}>
              
              {item.title}
            </Text>
          </View>

          {/* Time Column (Left in RTL) */}
          <View style={styles.compressedTimeContainer}>
            <Text style={styles.compressedTime}>{getTimeAgo(item.publishedAt)}</Text>
          </View>
        </TouchableOpacity>
      );
    }

    return (
      <TouchableOpacity
        style={[styles.feedCard, isWeb && { width: `${100 / numColumns}%` }]}
        activeOpacity={0.8}
        onPress={() => router.push(`/news/${item.id}`)}
      >
        {/* Image Side (Right in Arabic RTL) */}
        <View style={styles.feedCardImageContainer}>
          {item.imageUrl ? (
            <Image source={{ uri: fixImageUrl(item.imageUrl) }} style={styles.feedCardImage as any} />
          ) : (
            <View style={styles.feedCardPlaceholder}>
              <Ionicons name="newspaper-outline" size={26} color="#D1D5DB" />
            </View>
          )}
        </View>

        {/* Content Side (Left in Arabic RTL) */}
        <View style={styles.feedCardContent}>
          <Text style={styles.feedCardTitle} numberOfLines={2}>
            {item.isBreaking && (
              <Ionicons name="flash" size={14} color="#EF4444" style={{ marginLeft: 4 }} />
            )}
            {item.title}
          </Text>

          <View style={styles.feedCardFooter}>
            {/* Source branding */}
            <View style={styles.feedCardSourceRow}>
              {item.source.logoUrl ? (
                <Image source={{ uri: fixImageUrl(item.source.logoUrl) }} style={styles.feedCardSourceLogo as any} />
              ) : (
                <View style={styles.feedCardSourceLogoFallback}>
                  <Text style={styles.feedCardSourceInitial}>{item.source.name.charAt(0)}</Text>
                </View>
              )}
              <Text style={styles.feedCardSourceName}>{item.source.name}</Text>
            </View>

            <View style={styles.feedCardDot} />
            <Text style={styles.feedCardTime}>{getTimeAgo(item.publishedAt)}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const stickyHeaderTopValue = stickyHeaderTop || 380;

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Sticky duplicate search & filter bar */}
      <Animated.View
        style={[
          styles.stickySearchAndFilterContainer,
          {
            opacity: scrollY.interpolate({
              inputRange: [stickyHeaderTopValue - 40, stickyHeaderTopValue],
              outputRange: [0, 1],
              extrapolate: 'clamp',
            }),
            transform: [
              {
                translateY: scrollY.interpolate({
                  inputRange: [stickyHeaderTopValue - 40, stickyHeaderTopValue],
                  outputRange: [-150, 0],
                  extrapolate: 'clamp',
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.searchAndFilterWrapperInsideSticky}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={20} color="#9CA3AF" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="البحث في الأخبار ..."
              placeholderTextColor="#9CA3AF"
              textAlign="right"
            />
          </View>



          <TouchableOpacity
            style={[
              styles.filterBtn,
              isBreakingOnly && styles.filterBtnActive
            ]}
            activeOpacity={0.8}
            onPress={() => setIsBreakingOnly(!isBreakingOnly)}
          >
            <Ionicons
              name={isBreakingOnly ? 'flash' : 'flash-outline'}
              size={20}
              color={isBreakingOnly ? '#fff' : '#10B981'}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterBtn,
              isCompressed && styles.filterBtnActive
            ]}
            activeOpacity={0.8}
            onPress={() => setIsCompressed(!isCompressed)}
          >
            <Ionicons
              name={isCompressed ? 'grid-outline' : 'list-outline'}
              size={20}
              color={isCompressed ? '#fff' : '#10B981'}
            />
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* Search Sticky bar placeholder height */}
      <View style={{ height: STATUS_BAR_HEIGHT }} />

      {/* Main FlatList for maximum performance. All headers placed inside ListHeaderComponent */}
      <Animated.FlatList
        ref={flatListRef}
        key={numColumns} // Force recalculation if screen size changes
        data={feedNews}
        renderItem={renderFeedItem}
        keyExtractor={(item) => item.id}
        numColumns={numColumns}
        contentContainerStyle={[
          styles.mainScrollList,
          isWeb && { maxWidth: 1200, alignSelf: 'center', width: '100%' }
        ]}
        columnWrapperStyle={numColumns > 1 ? { flexDirection: 'row-reverse', gap: 16, paddingHorizontal: 16 } : undefined}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={['#10B981']} />
        }
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
        ListHeaderComponent={
          <View style={styles.headerComponentContainer}>

            {/* 1. Yemen Flag Top Banner
            <View style={styles.yemenBannerContainer}>
              <View style={styles.yemenFlagTopStrip}>
                <View style={[styles.flagStripeSegment, { backgroundColor: '#EF4444' }]} />
                <View style={[styles.flagStripeSegment, { backgroundColor: '#FFFFFF' }]} />
                <View style={[styles.flagStripeSegment, { backgroundColor: '#111827' }]} />
              </View>
            </View>
            */}

            {/* 2. Breaking News Banner (Displays only if active items exist) */}
            {breakingNews.length > 0 && (
              <TouchableOpacity
                style={styles.breakingNewsContainer}
                activeOpacity={0.9}
                onPress={() => router.push(`/news/${breakingNews[currentBreakingIndex]?.id}`)}
              >
                <View style={styles.breakingContentWrapper}>
                  {/* Glowing/Pulsing Alert Badge */}
                  <Animated.View style={[styles.breakingBadge, { transform: [{ scale: breakingNewsPulse }] }]}>
                    <Ionicons name="flash" size={14} color="#fbfb00e4" />
                    <Text style={styles.breakingBadgeText}>عاجل</Text>
                  </Animated.View>

                  {/* News Title with fade anim */}
                  <View style={styles.breakingTextContainer}>
                    <Animated.View style={{ opacity: breakingNewsFade }}>
                      <Text style={styles.breakingNewsTitle} numberOfLines={2}>
                        {breakingNews[currentBreakingIndex]?.title}
                      </Text>
                    </Animated.View>
                  </View>
                </View>

                {/* Progress Indicators if multiple breaking news */}
                {breakingNews.length > 1 && (
                  <View style={styles.breakingDotsContainer}>
                    {breakingNews.map((_, index) => (
                      <View
                        key={index}
                        style={[
                          styles.breakingDot,
                          index === currentBreakingIndex && styles.breakingDotActive
                        ]}
                      />
                    ))}
                  </View>
                )}
              </TouchableOpacity>
            )}



            {/* 4. News Sources horizontal strip */}

            <View style={styles.sourcesStripWrapper}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.sourcesScrollContainer}
              >
                {/* All Sources (الكل) option */}
                <TouchableOpacity
                  style={styles.sourceCircleItem}
                  activeOpacity={0.8}
                  onPress={() => setSelectedSource(null)}
                >
                  <View style={[
                    styles.sourceCircle,
                    !selectedSource && styles.sourceCircleActive
                  ]}>
                    <Ionicons
                      name="apps"
                      size={24}
                      color={!selectedSource ? '#fff' : '#10B981'}
                    />
                  </View>
                  <Text style={[styles.sourceCircleText, !selectedSource && styles.sourceCircleTextActive]}>
                    الكل
                  </Text>
                </TouchableOpacity>

                {/* Sources list */}
                {sources.map((src) => (
                  <TouchableOpacity
                    key={src.id}
                    style={styles.sourceCircleItem}
                    activeOpacity={0.8}
                    onPress={() => setSelectedSource(src.id)}
                  >
                    <View style={[
                      styles.sourceCircle,
                      selectedSource === src.id && styles.sourceCircleActive
                    ]}>
                      {src.logoUrl ? (
                        <Image
                          source={{ uri: fixImageUrl(src.logoUrl) }}
                          style={styles.sourceCircleLogo as any}
                        />
                      ) : (
                        <Text style={[styles.sourceCircleInitial, selectedSource === src.id && styles.sourceCircleInitialActive]}>
                          {src.name.charAt(0)}
                        </Text>
                      )}
                    </View>
                    <Text
                      style={[styles.sourceCircleText, selectedSource === src.id && styles.sourceCircleTextActive]}
                      numberOfLines={1}
                    >
                      {src.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* 5. Main News Listing Header: Search & Filter */}

            <View
              style={styles.searchAndFilterWrapper}
              onLayout={(event) => {
                const { y } = event.nativeEvent.layout;
                if (y > 0) {
                  setStickyHeaderTop(y);
                }
              }}
            >
              <View style={styles.searchBar}>
                <Ionicons name="search" size={20} color="#9CA3AF" style={styles.searchIcon} />
                <TextInput
                  style={styles.searchInput}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="ابحث..."
                  placeholderTextColor="#9CA3AF"
                  textAlign="right"
                />
              </View>



              <TouchableOpacity
                style={[
                  styles.filterBtn,
                  isBreakingOnly && styles.filterBtnActive
                ]}
                activeOpacity={0.8}
                onPress={() => setIsBreakingOnly(!isBreakingOnly)}
              >
                <Ionicons
                  name={isBreakingOnly ? 'flash' : 'flash-outline'}
                  size={20}
                  color={isBreakingOnly ? '#fff' : '#10B981'}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.filterBtn,
                  isCompressed && styles.filterBtnActive
                ]}
                activeOpacity={0.8}
                onPress={() => setIsCompressed(!isCompressed)}
              >
                <Ionicons
                  name={isCompressed ? 'grid-outline' : 'list-outline'}
                  size={20}
                  color={isCompressed ? '#fff' : '#10B981'}
                />
              </TouchableOpacity>
            </View>

            {isCompressed && feedNews.length > 0 && (
              <View style={styles.tableHeaderRow}>
                <Text style={[styles.tableHeaderCell, styles.tableHeaderTimeCell]}>الوقت</Text>
                <Text style={[styles.tableHeaderCell, styles.tableHeaderTitleCell]}>العنوان</Text>
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          !loadingFeed ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="newspaper-outline" size={48} color="#D1D5DB" />
              <Text style={styles.emptyText}>
                {searchQuery ? 'لا توجد نتائج بحث تطابق استفسارك' : 'لا توجد منشورات إخبارية حالياً'}
              </Text>
            </View>
          ) : null
        }
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.feedLoadingMoreContainer}>
              <View style={styles.loadingMorePill}>
                <ActivityIndicator size="small" color="#10B981" />
                <Text style={styles.loadingMoreText}>جاري تحميل المزيد من الأخبار...</Text>
                <Ionicons name="cloud-download-outline" size={16} color="#10B981" />
              </View>
            </View>
          ) : loadingFeed ? (
            <View style={styles.feedLoadingMoreContainer}>
              <ActivityIndicator size="small" color="#10B981" />
            </View>
          ) : (
            <View style={{ height: 120 }} />
          )
        }
      />

      {/* Advanced Filters Sheet / Modal */}
      {showFilterModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.filterModalCard}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                <Ionicons name="close" size={24} color="#a8312fff" />
              </TouchableOpacity>
            </View>

            {/* Time Filter */}
            <View style={styles.filterSection}>
              <View style={styles.filterLabelRow}>
                <Ionicons name="time-outline" size={18} color="#10B981" />
                <Text style={styles.filterLabel}>النطاق الزمني للخبر</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.modalChipsContainer}>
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

            <View style={styles.modalDivider} />

            {/* Toggle Rows */}
            <View style={styles.filterSection}>
                <View style={styles.toggleRow}>
                <View style={styles.toggleTextGroup}>
                  <Text style={styles.toggleLabel}>عرض الأخبار العاجلة فقط</Text>
                  <Text style={styles.toggleSubLabel}>تصفية قائمة الأخبار لتشمل العاجلة فقط</Text>
                </View>
                <Switch
                  value={tempIsBreakingOnly}
                  onValueChange={setTempIsBreakingOnly}
                  trackColor={{ false: '#D1D5DB', true: '#10B981' }}
                  thumbColor={tempIsBreakingOnly ? '#fff' : '#f4f4f4'}
                />
              </View>

              <View style={styles.toggleRow}>
                <View style={styles.toggleTextGroup}>
                  <Text style={styles.toggleLabel}>الأكثر تفاعلاً وقراءة</Text>
                  <Text style={styles.toggleSubLabel}>ترتيب الأخبار حسب نسبة المشاهدة</Text>
                </View>
                <Switch
                  value={tempIsMostWatched}
                  onValueChange={setTempIsMostWatched}
                  trackColor={{ false: '#D1D5DB', true: '#10B981' }}
                  thumbColor={tempIsMostWatched ? '#fff' : '#f4f4f4'}
                />
              </View>
            </View>

            {/* Modal Buttons */}
            <View style={styles.modalButtonsRow}>
              <TouchableOpacity style={styles.resetBtn} onPress={resetFilters}>
                <Text style={styles.resetBtnText}>إعادة تعيين</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.applyBtn} onPress={applyFilters}>
                <Text style={styles.applyBtnText}>تطبيق الفلترة</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Navigation bottom bar */}
      <BottomNavNews />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  mainScrollList: {
    paddingBottom: 100,
  },
  headerComponentContainer: {
    width: '100%',
  },
  yemenBannerContainer: {
    backgroundColor: 'transparent',
    marginHorizontal: 0,
    marginTop: 0,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    borderTopLeftRadius: 35,
    borderTopRightRadius: 35,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  yemenFlagTopStrip: {
    flexDirection: 'column',
    height: 40,
    width: '100%',
  },
  flagStripeSegment: {
    flex: 1,
    width: '100%',
  },
  yemenBannerContent: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 0,
  },
  yemenBannerRight: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  yemenBannerTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  yemenBannerLeft: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  yemenBannerSubtitle: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '600',
  },
  liveIndicatorContainer: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  liveIndicatorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EF4444',
  },
  liveIndicatorText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#EF4444',
  },
  // 2. Breaking News Banner
  breakingNewsContainer: {
    backgroundColor: '#DC2626',
    marginHorizontal: 16,
    marginTop: 10, // Adjusted from 16 to 10 for stacked spacing below the Yemen Flag banner
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
    borderBottomWidth: 3,
    borderBottomColor: '#991B1B',
  },
  breakingContentWrapper: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  breakingBadge: {
    backgroundColor: '#991B1B',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginLeft: 12,
    gap: 4,
    borderLeftWidth: 2,
    borderLeftColor: '#DC2626',
  },
  breakingBadgeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '900',
  },
  breakingTextContainer: {
    flex: 1,
    paddingLeft: 8,
  },
  breakingNewsTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'right',
    lineHeight: 20,
  },
  breakingDotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    paddingBottom: 8,
  },
  breakingDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
  breakingDotActive: {
    backgroundColor: '#fff',
    width: 12,
  },
  // Typography Layout Headers
  sectionHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'right',
  },

  // 4. Sources Horizontal bar
  sourcesStripWrapper: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal:8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  sourcesScrollContainer: {
    paddingHorizontal: 16,
    gap: 16,
    flexDirection: 'row',
  },
  sourceCircleItem: {
    alignItems: 'center',
    width: 64,
  },
  sourceCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  sourceCircleActive: {
    borderColor: '#10B981',
    backgroundColor: '#ECFDF5',
  },
  sourceCircleLogo: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  sourceCircleInitial: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4B5563',
  },
  sourceCircleInitialActive: {
    color: '#059669',
  },
  sourceCircleText: {
    fontSize: 11,
    color: '#4B5563',
    fontWeight: '500',
    marginTop: 4,
    textAlign: 'center',
  },
  sourceCircleTextActive: {
    color: '#10B981',
    fontWeight: 'bold',
  },
  stickySearchAndFilterContainer: {
    position: 'absolute',
    top: STATUS_BAR_HEIGHT,
    left: 0,
    right: 0,
    backgroundColor: '#F9FAFB',
    zIndex: 99,
    paddingTop: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  searchAndFilterWrapperInsideSticky: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 10,
  },
  // 5. Main Feed Headers & Search
  feedHeaderRow: {
    paddingHorizontal: 16,
    marginTop: 8,
    marginBottom: 8,
  },
  searchAndFilterWrapper: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 8,
    paddingTop:8,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  searchIcon: {
    marginLeft: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#1F2937',
    height: '100%',
    textAlign: 'right',
  },
  filterBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  filterBtnActive: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  // News items listing styling
  feedCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 12,
    marginHorizontal: 16,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  feedCardContent: {
    flex: 1,
    justifyContent: 'space-between',
    height: 84,
    paddingVertical: 2,
    paddingLeft: 12,
  },
  feedCardTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1F2937',
    lineHeight: 20,
    //textAlign: 'right',
  },
  feedCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  feedCardSourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  feedCardSourceLogo: {
    width: 18,
    height: 18,
    borderRadius: 9,
  },
  feedCardSourceLogoFallback: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
  },
  feedCardSourceInitial: {
    color: '#fff',
    fontSize: 9,
    fontWeight: 'bold',
  },
  feedCardSourceName: {
    fontSize: 12,
    color: '#059669',
    fontWeight: '600',
  },
  feedCardDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D5DB',
    marginHorizontal: 8,
  },
  feedCardTime: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  feedCardImageContainer: {
    width: 84,
    height: 84,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
  },
  feedCardImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  feedCardPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  feedLoadingMoreContainer: {
    paddingVertical: 24,
    paddingBottom: 120,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  loadingMorePill: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  loadingMoreText: {
    fontSize: 13,
    color: '#4B5563',
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif',
  },
  emptyContainer: {
    paddingVertical: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 12,
    textAlign: 'center',
  },
  // Modal / Filter Sheet
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
    zIndex: 999,
  },
  filterModalCard: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 40,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  modalHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  filterSection: {
    marginBottom: 2,
  },
  filterLabelRow: {
    flexDirection: 'row',
    //alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  filterLabel: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#374151',
  },
  modalChipsContainer: {
    gap: 8,
    flexDirection: 'row',
    paddingBottom: 4,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterChipActive: {
    backgroundColor: '#ECFDF5',
    borderColor: '#10B981',
  },
  filterChipText: {
    fontSize: 13,
    color: '#4B5563',
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: '#059669',
    fontWeight: 'bold',
  },
  modalDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 6,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  toggleTextGroup: {
    alignItems: 'flex-start',
    flex: 1,
    paddingLeft: 12,
  },
  toggleLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  toggleSubLabel: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 2,
    textAlign: 'right',
  },
  modalButtonsRow: {
    flexDirection: 'row-reverse',
    gap: 12,
    marginTop: 24,
  },
  resetBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resetBtnText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4B5563',
  },
  applyBtn: {
    flex: 2,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyBtnText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  // Compressed view table / list styling
  tableHeaderRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    borderLeftWidth: 1,
    borderLeftColor: '#E5E7EB',
    borderRightWidth: 1,
    borderRightColor: '#E5E7EB',
    marginHorizontal: 16,
    marginTop: 8,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  tableHeaderCell: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#6B7280',
  },
  tableHeaderTitleCell: {
    flex: 2,
    //textAlign: 'right',
  },
  tableHeaderSourceCell: {
    width: 120,
    textAlign: 'center',
  },
  tableHeaderTimeCell: {
    width: 90,
    textAlign: 'right',
  },
  compressedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    borderLeftWidth: 1,
    borderLeftColor: '#E5E7EB',
    borderRightWidth: 1,
    borderRightColor: '#E5E7EB',
    marginHorizontal: 16,
  },
  compressedTitleContainer: {
    flex: 2,
    paddingRight: 4,
  },
  compressedTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
    //textAlign: 'right',
    lineHeight: 22,
  },
  compressedSourceContainer: {
    width: 120,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  compressedSourceLogo: {
    width: 20,
    height: 20,
    borderRadius: 10,
    resizeMode: 'cover',
  },
  compressedSourceLogoFallback: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  compressedSourceInitial: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#4B5563',
  },
  compressedSourceName: {
    fontSize: 12,
    color: '#4B5563',
    fontWeight: '500',
  },
  compressedTimeContainer: {
    //width: 90,
    alignItems: 'flex-start',
  },
  compressedTime: {
    fontSize: 12,
    color: '#6B7280',
    //textAlign: 'left',
  },
});
