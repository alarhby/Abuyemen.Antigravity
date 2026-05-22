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
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { BottomNavNews } from '../components/mycomponent/BottomNavNews';
import { API_URL, fixImageUrl } from '../src/services/api';
import { theme } from '../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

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
  const { width } = useWindowDimensions();
  const isWeb = Platform.OS === 'web';
  const numColumns = isWeb ? (width > 1200 ? 3 : (width > 800 ? 2 : 1)) : 1;

  // News States
  const [breakingNews, setBreakingNews] = useState<NewsItem[]>([]);
  const [carouselNews, setCarouselNews] = useState<NewsItem[]>([]);
  const [sources, setSources] = useState<NewsSource[]>([]);
  const [feedNews, setFeedNews] = useState<NewsItem[]>([]);

  // Loading & Pagination States
  const [loadingFeed, setLoadingFeed] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadingCarousel, setLoadingCarousel] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Carousel Active Index
  const [carouselIndex, setCarouselIndex] = useState(0);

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

  // 1. Fetch Initial Data (Breaking, Carousel, Sources)
  useEffect(() => {
    fetchBreakingNews();
    fetchCarouselNews();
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

  const fetchCarouselNews = async () => {
    try {
      // Fetch latest 7 news items for the slider
      const response = await fetch(`${API_URL}/news?limit=7&sortBy=latest`);
      if (response.ok) {
        const data = await response.json();
        if (data && Array.isArray(data.items)) {
          setCarouselNews(data.items);
        }
      }
    } catch (error) {
      console.error('Error fetching carousel news:', error);
    } finally {
      setLoadingCarousel(false);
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
      fetchCarouselNews(),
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

  // Carousel snap index
  const handleCarouselScroll = (event: any) => {
    const offset = event.nativeEvent.contentOffset.x;
    const index = Math.round(offset / SCREEN_WIDTH);
    setCarouselIndex(index);
  };

  // Render Horizontal Carousel Card (RTL inverted)
  const renderCarouselItem = ({ item }: { item: NewsItem }) => (
    <TouchableOpacity
      style={styles.carouselCard}
      activeOpacity={0.9}
      onPress={() => router.push(`/news/${item.id}`)}
    >
      <View style={styles.carouselImageContainer}>
        {item.imageUrl ? (
          <Image source={{ uri: fixImageUrl(item.imageUrl) }} style={styles.carouselImage} />
        ) : (
          <View style={styles.carouselPlaceholder}>
            <Text style={styles.carouselPlaceholderText}>أبو يمن للأخبار</Text>
          </View>
        )}

        {/* Dark Gradient / Bottom Overlay */}
        <View style={styles.carouselOverlay}>
          {/* Top Row: Floating Badges */}
          <View style={styles.carouselTopRow}>
            {item.isBreaking && (
              <View style={styles.breakingBadgeSmall}>
                <Ionicons name="flash" size={12} color="#fff" />
                <Text style={styles.breakingBadgeTextSmall}>عاجل</Text>
              </View>
            )}

            {/* Source logo image + Name */}
            <View style={styles.carouselSourceContainer}>
              <Text style={styles.carouselSourceName}>{item.source.name}</Text>
              {item.source.logoUrl ? (
                <Image
                  source={{ uri: fixImageUrl(item.source.logoUrl) }}
                  style={styles.carouselSourceLogo}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.carouselSourceLogoFallback}>
                  <Text style={styles.carouselSourceInitial}>{item.source.name.charAt(0)}</Text>
                </View>
              )}
            </View>
          </View>

          {/* Title & Time Ago */}
          <View style={styles.carouselBottomContent}>
            <Text style={styles.carouselTitle} numberOfLines={2}>
              {item.title}
            </Text>

            <View style={styles.carouselTimeContainer}>
              <Text style={styles.carouselTimeText}>{getTimeAgo(item.publishedAt)}</Text>
              <Ionicons name="time-outline" size={13} color="#E5E7EB" />
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  // Render Feed List Card (Vertical item)
  const renderFeedItem = ({ item }: { item: NewsItem }) => (
    <TouchableOpacity
      style={[styles.feedCard, isWeb && { width: `${100 / numColumns}%` }]}
      activeOpacity={0.8}
      onPress={() => router.push(`/news/${item.id}`)}
    >
      {/* Image Side (Right in Arabic RTL) */}
      <View style={styles.feedCardImageContainer}>
        {item.imageUrl ? (
          <Image source={{ uri: fixImageUrl(item.imageUrl) }} style={styles.feedCardImage} />
        ) : (
          <View style={styles.feedCardPlaceholder}>
            <Ionicons name="newspaper-outline" size={26} color="#D1D5DB" />
          </View>
        )}
      </View>

      {/* Content Side (Left in Arabic RTL) */}
      <View style={styles.feedCardContent}>
        <Text style={styles.feedCardTitle} numberOfLines={2}>{item.title}</Text>

        <View style={styles.feedCardFooter}>
          {/* Source branding */}
          <View style={styles.feedCardSourceRow}>
            {item.source.logoUrl ? (
              <Image source={{ uri: fixImageUrl(item.source.logoUrl) }} style={styles.feedCardSourceLogo} />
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
              (selectedTime !== 'الكل' || isBreakingOnly || isMostWatched) && styles.filterBtnActive
            ]}
            activeOpacity={0.8}
            onPress={openFilters}
          >
            <Ionicons
              name="options-outline"
              size={20}
              color={(selectedTime !== 'الكل' || isBreakingOnly || isMostWatched) ? '#fff' : '#10B981'}
            />
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* Search Sticky bar placeholder height */}
      <View style={{ height: Platform.OS === 'ios' ? 44 : 32 }} />

      {/* Main FlatList for maximum performance. All headers placed inside ListHeaderComponent */}
      <Animated.FlatList
        key={numColumns} // Force recalculation if screen size changes
        data={feedNews}
        renderItem={renderFeedItem}
        keyExtractor={(item) => item.id}
        numColumns={numColumns}
        contentContainerStyle={[
          styles.mainScrollList,
          isWeb && { maxWidth: 1200, alignSelf: 'center', width: '100%' }
        ]}
        columnWrapperStyle={numColumns > 1 ? { gap: 16, paddingHorizontal: 16 } : undefined}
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

            {/* 3. Slider Section (Latest 7 News Carousel)>أحدث الأخبار العاجلة والمهمة */}
            <View style={styles.sectionHeader}>
            </View>

            {loadingCarousel ? (
              <View style={styles.carouselLoadingContainer}>
                <ActivityIndicator size="small" color="#10B981" />
              </View>
            ) : carouselNews.length > 0 ? (
              <View style={styles.carouselWrapper}>
                <FlatList
                  data={carouselNews}
                  renderItem={renderCarouselItem}
                  keyExtractor={(item) => item.id}
                  horizontal
                  pagingEnabled
                  showsHorizontalScrollIndicator={false}
                  onScroll={handleCarouselScroll}
                  snapToInterval={SCREEN_WIDTH}
                  decelerationRate="fast"
                  scrollEventThrottle={16}
                  inverted // RTL layout support
                />

                {/* Dots indicator */}
                <View style={styles.carouselDotsContainer}>
                  {carouselNews.map((_, index) => (
                    <View
                      key={index}
                      style={[
                        styles.carouselDot,
                        carouselIndex === index && styles.carouselDotActive
                      ]}
                    />
                  ))}
                </View>
              </View>
            ) : null}

            {/* 4. News Sources horizontal strip */}
            <View style={styles.sectionHeader}>
            </View>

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
                          style={styles.sourceCircleLogo}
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
            <View style={styles.feedHeaderRow}>
            </View>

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
                <TextInput
                  style={styles.searchInput}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="ابحث في الأخبار العاجلة والتقارير..."
                  placeholderTextColor="#9CA3AF"
                  textAlign="right"
                />
                <Ionicons name="search" size={20} color="#9CA3AF" style={styles.searchIcon} />
              </View>

              <TouchableOpacity
                style={[
                  styles.filterBtn,
                  (selectedTime !== 'الكل' || isBreakingOnly || isMostWatched) && styles.filterBtnActive
                ]}
                activeOpacity={0.8}
                onPress={openFilters}
              >
                <Ionicons
                  name="options-outline"
                  size={20}
                  color={(selectedTime !== 'الكل' || isBreakingOnly || isMostWatched) ? '#fff' : '#10B981'}
                />
              </TouchableOpacity>
            </View>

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
                <Ionicons name="close" size={24} color="#374151" />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>خيارات التصفية والفرز</Text>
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
              <View style={styles.filterLabelRow}>
                <Ionicons name="options-outline" size={18} color="#10B981" />
                <Text style={styles.filterLabel}>خيارات فرز إضافية</Text>
              </View>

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
  // 2. Breaking News Banner
  breakingNewsContainer: {
    backgroundColor: '#DC2626',
    marginHorizontal: 16,
    marginTop: 16,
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
  // 3. Carousel Paging
  carouselLoadingContainer: {
    height: 230,
    justifyContent: 'center',
    alignItems: 'center',
  },
  carouselWrapper: {
    width: SCREEN_WIDTH,
  },
  carouselCard: {
    width: SCREEN_WIDTH,
    paddingHorizontal: 16,
  },
  carouselImageContainer: {
    height: 210,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#E5E7EB',
    position: 'relative',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  carouselImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  carouselPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#b0bbc4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  carouselPlaceholderText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  carouselOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    top: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.42)', // overlay background
    justifyContent: 'space-between',
    padding: 16,
  },
  carouselTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  breakingBadgeSmall: {
    backgroundColor: '#EF4444',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 3,
  },
  breakingBadgeTextSmall: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  carouselSourceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 14,
    gap: 6,
  },
  carouselSourceName: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  carouselSourceLogo: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#fff',
  },
  carouselSourceLogoFallback: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#fff',
  },
  carouselSourceInitial: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  carouselBottomContent: {
    alignItems: 'flex-end',
    gap: 6,
  },
  carouselTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'right',
    lineHeight: 22,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  carouselTimeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  carouselTimeText: {
    color: '#E5E7EB',
    fontSize: 11,
  },
  carouselDotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
    gap: 5,
  },
  carouselDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#D1D5DB',
  },
  carouselDotActive: {
    backgroundColor: '#10B981',
    width: 14,
  },
  // 4. Sources Horizontal bar
  sourcesStripWrapper: {
    backgroundColor: '#fff',
    paddingVertical: 12,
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
    top: Platform.OS === 'ios' ? 44 : 32,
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
    flexDirection: 'row-reverse',
    paddingHorizontal: 16,
    gap: 10,
  },
  // 5. Main Feed Headers & Search
  feedHeaderRow: {
    paddingHorizontal: 16,
    marginTop: 8,
    marginBottom: 8,
  },
  searchAndFilterWrapper: {
    flexDirection: 'row-reverse',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 16,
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
    flexDirection: 'row-reverse',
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
    paddingRight: 12,
  },
  feedCardTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1F2937',
    lineHeight: 20,
    textAlign: 'right',
  },
  feedCardFooter: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  feedCardSourceRow: {
    flexDirection: 'row-reverse',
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  filterSection: {
    marginBottom: 20,
  },
  filterLabelRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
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
    flexDirection: 'row-reverse',
    paddingBottom: 4,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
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
    marginVertical: 16,
  },
  toggleRow: {
    flexDirection: 'row-reverse',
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
    alignItems: 'flex-end',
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
    flexDirection: 'row',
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
});
