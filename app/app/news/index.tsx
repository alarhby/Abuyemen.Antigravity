import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Platform,
  useWindowDimensions,
  Modal,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Animated,
  Keyboard,
  Pressable,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { theme } from '../../theme';
import { API_URL, fixImageUrl } from '../../src/services/api';
import { BreakingNewsBanner } from '../../components/mycomponent/BreakingNewsBanner';
import { BottomNav } from '../../components/mycomponent/BottomNav';
import { useNotificationStore } from '../../src/services/notificationStore';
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
  isBreaking?: boolean;
  views?: number;
}

type ViewMode = 'list' | 'grid' | 'large' | 'compact';
type SortMode = 'latest' | 'popular' | 'oldest';

const VIEW_MODE_STORAGE_KEY = 'abuyemen_news_view_mode';

const TIME_OPTIONS = [
  { key: 'الكل', range: 'all', icon: 'infinite-outline' as const },
  { key: 'اليوم', range: 'today', icon: 'today-outline' as const },
  { key: 'أمس', range: 'yesterday', icon: 'time-outline' as const },
  { key: 'هذا الأسبوع', range: 'week', icon: 'calendar-outline' as const },
  { key: 'هذا الشهر', range: 'month', icon: 'calendar-number-outline' as const },
];

const VIEW_MODES: { id: ViewMode; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'list', label: 'قائمة', icon: 'list-outline' },
  { id: 'grid', label: 'مربعات', icon: 'grid-outline' },
  { id: 'large', label: 'بطاقات كبيرة', icon: 'albums-outline' },
  { id: 'compact', label: 'مدمج', icon: 'reorder-three-outline' },
];

export default function NewsFeedScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { width } = useWindowDimensions();
  const unreadCount = useNotificationStore((state) => state.getUnreadCount());

  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Filter & Display States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSource, setSelectedSource] = useState<string | null>((params.sourceId as string) || null);
  const [sources, setSources] = useState<NewsSource[]>([]);
  const [selectedTime, setSelectedTime] = useState<string>('الكل');
  const [isBreaking, setIsBreaking] = useState(false);
  const [sortBy, setSortBy] = useState<SortMode>('latest');
  const [viewMode, setViewMode] = useState<ViewMode>('list');

  // Side Drawer State & Animation
  const [drawerVisible, setDrawerVisible] = useState(false);
  const drawerWidth = Math.min(width * 0.84, 340);
  const slideAnim = useRef(new Animated.Value(drawerWidth)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

  const isWeb = Platform.OS === 'web';
  const numColumns =
    viewMode === 'grid'
      ? isWeb
        ? width > 1200
          ? 4
          : width > 800
          ? 3
          : 2
        : 2
      : isWeb && width > 1100
      ? 2
      : 1;

  // Load saved view mode
  useEffect(() => {
    AsyncStorage.getItem(VIEW_MODE_STORAGE_KEY)
      .then((saved) => {
        if (saved === 'list' || saved === 'grid' || saved === 'large' || saved === 'compact') {
          setViewMode(saved);
        }
      })
      .catch(() => {});
  }, []);

  const handleSelectViewMode = (mode: ViewMode) => {
    setViewMode(mode);
    AsyncStorage.setItem(VIEW_MODE_STORAGE_KEY, mode).catch(() => {});
  };

  const openDrawer = () => {
    Keyboard.dismiss();
    slideAnim.setValue(drawerWidth);
    backdropAnim.setValue(0);
    setDrawerVisible(true);
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 240,
        useNativeDriver: true,
      }),
      Animated.timing(backdropAnim, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closeDrawer = (afterClose?: () => void) => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: drawerWidth,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(backdropAnim, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setDrawerVisible(false);
      afterClose?.();
    });
  };

  // Sync sourceId param if navigated from /news/sources
  useEffect(() => {
    if (params.sourceId && typeof params.sourceId === 'string') {
      setSelectedSource(params.sourceId);
    }
  }, [params.sourceId]);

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

  const fetchNews = useCallback(
    async (
      isRefresh = false,
      search = searchQuery,
      source = selectedSource,
      time = selectedTime,
      breaking = isBreaking,
      sort: SortMode = sortBy
    ) => {
      if (!isRefresh && !hasMore) return;

      try {
        const pageToFetch = isRefresh ? 1 : page;
        const queryParams = new URLSearchParams({
          page: pageToFetch.toString(),
          limit: '20',
          sortBy: sort,
        });

        if (search.trim()) queryParams.append('q', search.trim());
        if (source && source !== 'all') queryParams.append('sourceId', source);
        if (breaking) queryParams.append('breaking', 'true');
        if (time && time !== 'الكل') {
          const matched = TIME_OPTIONS.find((t) => t.key === time);
          if (matched && matched.range !== 'all') {
            queryParams.append('timeRange', matched.range);
          }
        }

        const response = await fetch(`${API_URL}/news?${queryParams.toString()}`);
        const data = await response.json();
        const items: NewsItem[] = Array.isArray(data?.items) ? data.items : [];

        if (isRefresh) {
          setNews(items);
          setPage(2);
        } else {
          setNews((prev) => [...prev, ...items]);
          setPage((p) => p + 1);
        }

        setHasMore(items.length === 20);
      } catch (error) {
        console.error('Error fetching news:', error);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, hasMore, searchQuery, selectedSource, selectedTime, isBreaking, sortBy]
  );

  // Trigger fetch on search or filter changes
  useEffect(() => {
    setLoading(true);
    const delay = searchQuery ? 400 : 0;
    const timer = setTimeout(() => {
      setPage(1);
      setHasMore(true);
      fetchNews(true, searchQuery, selectedSource, selectedTime, isBreaking, sortBy);
    }, delay);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, selectedSource, selectedTime, isBreaking, sortBy]);

  const onRefresh = () => {
    setRefreshing(true);
    setPage(1);
    setHasMore(true);
    fetchNews(true, searchQuery, selectedSource, selectedTime, isBreaking, sortBy);
  };

  const handleResetAllFilters = () => {
    setSelectedSource(null);
    setSelectedTime('الكل');
    setIsBreaking(false);
    setSortBy('latest');
  };

  const activeFiltersCount =
    (selectedSource ? 1 : 0) +
    (selectedTime !== 'الكل' ? 1 : 0) +
    (isBreaking ? 1 : 0) +
    (sortBy !== 'latest' ? 1 : 0);

  const selectedSourceObj = sources.find((s) => s.id === selectedSource);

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

  const renderItem = ({ item }: { item: NewsItem }) => {
    if (viewMode === 'grid') {
      return (
        <TouchableOpacity
          style={styles.gridCard}
          activeOpacity={0.82}
          onPress={() => router.push(`/news/${item.id}`)}
        >
          <View style={styles.gridImageBox}>
            {item.imageUrl ? (
              <Image source={{ uri: fixImageUrl(item.imageUrl) }} style={styles.cardImage} />
            ) : (
              <View style={styles.cardImagePlaceholder}>
                <Ionicons name="newspaper-outline" size={30} color="#C9DEFF" />
              </View>
            )}
            {item.isBreaking && (
              <View style={styles.breakingTag}>
                <Text style={styles.breakingTagText}>عاجل</Text>
              </View>
            )}
          </View>
          <View style={styles.gridBody}>
            <Text style={styles.gridTitle} numberOfLines={3}>
              {item.title}
            </Text>
            <View style={styles.gridFooter}>
              <Text style={styles.gridSource} numberOfLines={1}>
                {item.source?.name}
              </Text>
              <Text style={styles.gridTime}>{getTimeAgo(item.publishedAt)}</Text>
            </View>
          </View>
        </TouchableOpacity>
      );
    }

    if (viewMode === 'large') {
      return (
        <TouchableOpacity
          style={styles.largeCard}
          activeOpacity={0.85}
          onPress={() => router.push(`/news/${item.id}`)}
        >
          <View style={styles.largeImageBox}>
            {item.imageUrl ? (
              <Image source={{ uri: fixImageUrl(item.imageUrl) }} style={styles.cardImage} />
            ) : (
              <View style={styles.cardImagePlaceholder}>
                <Ionicons name="newspaper-outline" size={40} color="#C9DEFF" />
              </View>
            )}
            {item.isBreaking && (
              <View style={styles.breakingTag}>
                <Text style={styles.breakingTagText}>عاجل</Text>
              </View>
            )}
          </View>
          <View style={styles.largeBody}>
            <Text style={styles.largeTitle} numberOfLines={3}>
              {item.title}
            </Text>
            {!!item.summary && (
              <Text style={styles.largeSummary} numberOfLines={2}>
                {item.summary}
              </Text>
            )}
            <View style={styles.cardFooter}>
              <Text style={styles.cardSource}>{item.source?.name}</Text>
              <View style={styles.cardDot} />
              <Text style={styles.cardTime}>{getTimeAgo(item.publishedAt)}</Text>
            </View>
          </View>
        </TouchableOpacity>
      );
    }

    if (viewMode === 'compact') {
      return (
        <TouchableOpacity
          style={styles.compactCard}
          activeOpacity={0.8}
          onPress={() => router.push(`/news/${item.id}`)}
        >
          <View style={styles.compactAccent} />
          <View style={styles.compactBody}>
            <Text style={styles.compactTitle} numberOfLines={2}>
              {item.title}
            </Text>
            <View style={styles.cardFooter}>
              {item.isBreaking && (
                <View style={styles.compactBreakingPill}>
                  <Text style={styles.compactBreakingText}>عاجل</Text>
                </View>
              )}
              <Text style={styles.cardSource}>{item.source?.name}</Text>
              <View style={styles.cardDot} />
              <Text style={styles.cardTime}>{getTimeAgo(item.publishedAt)}</Text>
            </View>
          </View>
        </TouchableOpacity>
      );
    }

    // Default: 'list'
    return (
      <TouchableOpacity
        style={[styles.card, isWeb && numColumns > 1 && { flex: 1, marginHorizontal: 0 }]}
        activeOpacity={0.8}
        onPress={() => router.push(`/news/${item.id}`)}
      >
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle} numberOfLines={3}>
            {item.title}
          </Text>
          <View style={styles.cardFooter}>
            {item.isBreaking && (
              <View style={styles.compactBreakingPill}>
                <Text style={styles.compactBreakingText}>عاجل</Text>
              </View>
            )}
            <Text style={styles.cardSource} numberOfLines={1}>
              {item.source?.name}
            </Text>
            <View style={styles.cardDot} />
            <Text style={styles.cardTime}>{getTimeAgo(item.publishedAt)}</Text>
          </View>
        </View>

        <View style={styles.cardImageBox}>
          {item.imageUrl ? (
            <Image source={{ uri: fixImageUrl(item.imageUrl) }} style={styles.cardImage} />
          ) : (
            <View style={styles.cardImagePlaceholder}>
              <Ionicons name="newspaper-outline" size={28} color="#C9DEFF" />
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={{ height: Platform.OS === 'ios' ? 48 : 38 }} />

      {/* Top Search Bar + News Side Menu Button */}
      <View style={styles.searchContainer}>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={openDrawer}
          activeOpacity={0.85}
          accessibilityLabel="قائمة الأخبار"
        >
          <Ionicons name="menu" size={24} color="#FFFFFF" />
          {activeFiltersCount > 0 && (
            <View style={styles.menuBadge}>
              <Text style={styles.menuBadgeText}>{activeFiltersCount}</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.searchWrapper}>
          <TouchableOpacity
            style={styles.searchIconButton}
            onPress={() => {
              Keyboard.dismiss();
              fetchNews(true, searchQuery, selectedSource, selectedTime, isBreaking, sortBy);
            }}
          >
            <Ionicons name="search" size={20} color="#006945" />
          </TouchableOpacity>
          <TextInput
            style={styles.searchInput}
            placeholder="ابحث عن الأخبار..."
            placeholderTextColor="#68788F"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={() => fetchNews(true, searchQuery, selectedSource, selectedTime, isBreaking, sortBy)}
            textAlign="right"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearSearchBtn}>
              <Ionicons name="close-circle" size={18} color="#68788F" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Active Filters Bar (shows only when filters are active) */}
      {activeFiltersCount > 0 && (
        <View style={styles.activeFiltersBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.activeFiltersScroll}
          >
            {isBreaking && (
              <TouchableOpacity style={styles.activePillDanger} onPress={() => setIsBreaking(false)}>
                <Ionicons name="flash" size={13} color="#B90035" />
                <Text style={styles.activePillDangerText}>أخبار عاجلة</Text>
                <Ionicons name="close" size={13} color="#B90035" />
              </TouchableOpacity>
            )}
            {sortBy === 'popular' && (
              <TouchableOpacity style={styles.activePill} onPress={() => setSortBy('latest')}>
                <Ionicons name="eye-outline" size={13} color="#006945" />
                <Text style={styles.activePillText}>الأكثر مشاهدة</Text>
                <Ionicons name="close" size={13} color="#006945" />
              </TouchableOpacity>
            )}
            {sortBy === 'oldest' && (
              <TouchableOpacity style={styles.activePill} onPress={() => setSortBy('latest')}>
                <Ionicons name="swap-vertical-outline" size={13} color="#006945" />
                <Text style={styles.activePillText}>الأقدم أولاً</Text>
                <Ionicons name="close" size={13} color="#006945" />
              </TouchableOpacity>
            )}
            {selectedTime !== 'الكل' && (
              <TouchableOpacity style={styles.activePill} onPress={() => setSelectedTime('الكل')}>
                <Ionicons name="time-outline" size={13} color="#006945" />
                <Text style={styles.activePillText}>{selectedTime}</Text>
                <Ionicons name="close" size={13} color="#006945" />
              </TouchableOpacity>
            )}
            {selectedSourceObj && (
              <TouchableOpacity style={styles.activePill} onPress={() => setSelectedSource(null)}>
                <Ionicons name="newspaper-outline" size={13} color="#006945" />
                <Text style={styles.activePillText}>{selectedSourceObj.name}</Text>
                <Ionicons name="close" size={13} color="#006945" />
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.resetAllMiniBtn} onPress={handleResetAllFilters}>
              <Text style={styles.resetAllMiniText}>مسح الكل</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      )}

      {/* News List / Grid */}
      {loading && page === 1 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : (
        <FlatList
          key={`${viewMode}-${numColumns}`}
          data={news}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          numColumns={numColumns}
          ListHeaderComponent={
            <>
              <BreakingNewsBanner />

              {/* Sources Strip */}
              <View style={styles.sourcesSection}>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.sourcesList}
                  style={{ flexDirection: 'row' }}
                >
                  <TouchableOpacity
                    style={styles.sourceItem}
                    onPress={() => setSelectedSource(null)}
                  >
                    <View style={[styles.sourceIcon, !selectedSource && styles.sourceIconActive]}>
                      <Ionicons name="apps" size={26} color={!selectedSource ? '#006945' : '#4D5D73'} />
                    </View>
                    <Text style={[styles.sourceName, !selectedSource && styles.sourceNameActive]}>
                      الكل
                    </Text>
                  </TouchableOpacity>

                  {sources.map((source) => (
                    <TouchableOpacity
                      key={source.id}
                      style={styles.sourceItem}
                      onPress={() => setSelectedSource(source.id)}
                    >
                      <View
                        style={[
                          styles.sourceIcon,
                          selectedSource === source.id && styles.sourceIconActive,
                        ]}
                      >
                        {source.logoUrl ? (
                          <Image
                            source={{ uri: fixImageUrl(source.logoUrl) }}
                            style={{ width: 40, height: 40, borderRadius: 20 }}
                            resizeMode="contain"
                          />
                        ) : (
                          <Text
                            style={{
                              fontSize: 18,
                              fontWeight: 'bold',
                              color: selectedSource === source.id ? '#006945' : '#4D5D73',
                            }}
                          >
                            {source.name.charAt(0)}
                          </Text>
                        )}
                      </View>
                      <Text
                        style={[
                          styles.sourceName,
                          selectedSource === source.id && styles.sourceNameActive,
                        ]}
                        numberOfLines={1}
                      >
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
            isWeb && { maxWidth: 1200, alignSelf: 'center', width: '100%' },
          ]}
          columnWrapperStyle={
            numColumns > 1 ? { paddingHorizontal: 14, gap: 10, justifyContent: 'space-between' } : undefined
          }
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#006945']} />
          }
          onEndReached={() => {
            if (!loading && hasMore) {
              fetchNews(false, searchQuery, selectedSource, selectedTime, isBreaking, sortBy);
            }
          }}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            loading && page > 1 ? (
              <ActivityIndicator color={theme.colors.primary} style={{ margin: 20 }} />
            ) : null
          }
          ListEmptyComponent={
            !loading ? (
              <View style={styles.emptyBox}>
                <Ionicons name="newspaper-outline" size={44} color="#C9DEFF" />
                <Text style={styles.emptyText}>
                  {searchQuery ? 'لا توجد نتائج بحث مطابقة' : 'لا توجد أخبار مطابقة للفلتر المحدد'}
                </Text>
                {activeFiltersCount > 0 && (
                  <TouchableOpacity style={styles.emptyResetBtn} onPress={handleResetAllFilters}>
                    <Text style={styles.emptyResetText}>إعادة تعيين الفلاتر</Text>
                  </TouchableOpacity>
                )}
              </View>
            ) : null
          }
        />
      )}

      {/* News Dedicated Side Menu Drawer */}
      <Modal
        visible={drawerVisible}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={() => closeDrawer()}
      >
        <View style={styles.drawerOverlayContainer}>
          <Animated.View style={[styles.drawerBackdrop, { opacity: backdropAnim }]}>
            <Pressable style={StyleSheet.absoluteFill} onPress={() => closeDrawer()} />
          </Animated.View>

          <Animated.View
            style={[
              styles.drawerPanel,
              { width: drawerWidth, transform: [{ translateX: slideAnim }] },
            ]}
          >
            {/* Drawer Header */}
            <View style={styles.drawerHeader}>
              <View style={styles.drawerHeaderTitleGroup}>
                <View style={styles.drawerLogoBox}>
                  <Ionicons name="newspaper" size={22} color="#00FEAD" />
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.drawerTitle}>قائمة الأخبار</Text>
                  <Text style={styles.drawerSubtitle}>المصادر والعرض والترتيب الزمني</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.drawerCloseBtn} onPress={() => closeDrawer()}>
                <Ionicons name="close" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.drawerScroll}
              contentContainerStyle={styles.drawerScrollContent}
              showsVerticalScrollIndicator={false}
            >
              {/* 1. Quick Access (Sources, Notifications, About) */}
              <Text style={styles.drawerSectionTitle}>أقسام الأخبار</Text>
              <View style={styles.drawerCardGroup}>
                <TouchableOpacity
                  style={styles.drawerNavRow}
                  onPress={() => closeDrawer(() => router.push('/news/sources'))}
                >
                  <View style={styles.drawerNavIcon}>
                    <Ionicons name="grid-outline" size={19} color="#006945" />
                  </View>
                  <View style={styles.drawerNavTextGroup}>
                    <Text style={styles.drawerNavLabel}>مصادر الأخبار</Text>
                    <Text style={styles.drawerNavSub}>تصفح جميع المصادر ({sources.length} مصدر)</Text>
                  </View>
                  <Ionicons name="chevron-back" size={18} color="#68788F" />
                </TouchableOpacity>

                <View style={styles.drawerRowDivider} />

                <TouchableOpacity
                  style={styles.drawerNavRow}
                  onPress={() => closeDrawer(() => router.push('/news/notifications'))}
                >
                  <View style={styles.drawerNavIcon}>
                    <Ionicons name="notifications-outline" size={19} color="#006945" />
                  </View>
                  <View style={styles.drawerNavTextGroup}>
                    <Text style={styles.drawerNavLabel}>إشعارات الأخبار</Text>
                    <Text style={styles.drawerNavSub}>التنبيهات والأخبار العاجلة</Text>
                  </View>
                  {unreadCount > 0 ? (
                    <View style={styles.drawerCountBadge}>
                      <Text style={styles.drawerCountBadgeText}>
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </Text>
                    </View>
                  ) : (
                    <Ionicons name="chevron-back" size={18} color="#68788F" />
                  )}
                </TouchableOpacity>

                <View style={styles.drawerRowDivider} />

                <TouchableOpacity
                  style={styles.drawerNavRow}
                  onPress={() => closeDrawer(() => router.push('/news/about'))}
                >
                  <View style={styles.drawerNavIcon}>
                    <Ionicons name="information-circle-outline" size={19} color="#006945" />
                  </View>
                  <View style={styles.drawerNavTextGroup}>
                    <Text style={styles.drawerNavLabel}>عن خدمة الأخبار</Text>
                    <Text style={styles.drawerNavSub}>معلومات المصادر وآلية التحديث</Text>
                  </View>
                  <Ionicons name="chevron-back" size={18} color="#68788F" />
                </TouchableOpacity>
              </View>

              {/* 2. View Mode Selector */}
              <Text style={styles.drawerSectionTitle}>طريقة عرض الأخبار</Text>
              <View style={styles.viewModeGrid}>
                {VIEW_MODES.map((mode) => {
                  const active = viewMode === mode.id;
                  return (
                    <TouchableOpacity
                      key={mode.id}
                      style={[styles.viewModeBtn, active && styles.viewModeBtnActive]}
                      onPress={() => handleSelectViewMode(mode.id)}
                    >
                      <Ionicons
                        name={mode.icon}
                        size={20}
                        color={active ? '#006945' : '#4D5D73'}
                      />
                      <Text style={[styles.viewModeText, active && styles.viewModeTextActive]}>
                        {mode.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* 3. Feed Type & Sorting (Breaking, Most Viewed, Latest, Oldest) */}
              <Text style={styles.drawerSectionTitle}>تصنيف وترتيب الأخبار</Text>
              <View style={styles.drawerCardGroup}>
                <TouchableOpacity
                  style={[
                    styles.drawerOptionRow,
                    !isBreaking && sortBy === 'latest' && styles.drawerOptionRowActive,
                  ]}
                  onPress={() => {
                    setIsBreaking(false);
                    setSortBy('latest');
                  }}
                >
                  <Ionicons
                    name="sparkles-outline"
                    size={19}
                    color={!isBreaking && sortBy === 'latest' ? '#006945' : '#4D5D73'}
                  />
                  <Text
                    style={[
                      styles.drawerOptionLabel,
                      !isBreaking && sortBy === 'latest' && styles.drawerOptionLabelActive,
                    ]}
                  >
                    أحدث الأخبار
                  </Text>
                  {!isBreaking && sortBy === 'latest' && (
                    <Ionicons name="checkmark-circle" size={19} color="#006945" />
                  )}
                </TouchableOpacity>

                <View style={styles.drawerRowDivider} />

                <TouchableOpacity
                  style={[styles.drawerOptionRow, isBreaking && styles.drawerOptionRowDanger]}
                  onPress={() => setIsBreaking((prev) => !prev)}
                >
                  <Ionicons
                    name="flash"
                    size={19}
                    color={isBreaking ? '#B90035' : '#4D5D73'}
                  />
                  <Text
                    style={[
                      styles.drawerOptionLabel,
                      isBreaking && styles.drawerOptionLabelDanger,
                    ]}
                  >
                    الأخبار العاجلة فقط
                  </Text>
                  {isBreaking && <Ionicons name="checkmark-circle" size={19} color="#B90035" />}
                </TouchableOpacity>

                <View style={styles.drawerRowDivider} />

                <TouchableOpacity
                  style={[
                    styles.drawerOptionRow,
                    sortBy === 'popular' && styles.drawerOptionRowActive,
                  ]}
                  onPress={() => setSortBy(sortBy === 'popular' ? 'latest' : 'popular')}
                >
                  <Ionicons
                    name="eye-outline"
                    size={19}
                    color={sortBy === 'popular' ? '#006945' : '#4D5D73'}
                  />
                  <Text
                    style={[
                      styles.drawerOptionLabel,
                      sortBy === 'popular' && styles.drawerOptionLabelActive,
                    ]}
                  >
                    الأكثر مشاهدة
                  </Text>
                  {sortBy === 'popular' && (
                    <Ionicons name="checkmark-circle" size={19} color="#006945" />
                  )}
                </TouchableOpacity>

                <View style={styles.drawerRowDivider} />

                <TouchableOpacity
                  style={[
                    styles.drawerOptionRow,
                    sortBy === 'oldest' && styles.drawerOptionRowActive,
                  ]}
                  onPress={() => setSortBy(sortBy === 'oldest' ? 'latest' : 'oldest')}
                >
                  <Ionicons
                    name="swap-vertical-outline"
                    size={19}
                    color={sortBy === 'oldest' ? '#006945' : '#4D5D73'}
                  />
                  <Text
                    style={[
                      styles.drawerOptionLabel,
                      sortBy === 'oldest' && styles.drawerOptionLabelActive,
                    ]}
                  >
                    الأقدم أولاً
                  </Text>
                  {sortBy === 'oldest' && (
                    <Ionicons name="checkmark-circle" size={19} color="#006945" />
                  )}
                </TouchableOpacity>
              </View>

              {/* 4. Time Range Filter */}
              <Text style={styles.drawerSectionTitle}>حسب الفترة الزمنية</Text>
              <View style={styles.chipWrap}>
                {TIME_OPTIONS.map((t) => {
                  const active = selectedTime === t.key;
                  return (
                    <TouchableOpacity
                      key={t.key}
                      style={[styles.drawerChip, active && styles.drawerChipActive]}
                      onPress={() => setSelectedTime(t.key)}
                    >
                      <Ionicons
                        name={t.icon}
                        size={14}
                        color={active ? '#006945' : '#4D5D73'}
                      />
                      <Text style={[styles.drawerChipText, active && styles.drawerChipTextActive]}>
                        {t.key}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* 5. Quick Source Filter */}
              <View style={styles.drawerSectionHeaderRow}>
                <Text style={styles.drawerSectionTitle}>تصفية حسب المصدر</Text>
                <TouchableOpacity onPress={() => closeDrawer(() => router.push('/news/sources'))}>
                  <Text style={styles.seeAllSourcesLink}>عرض الكل</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.chipWrap}>
                <TouchableOpacity
                  style={[styles.drawerChip, selectedSource === null && styles.drawerChipActive]}
                  onPress={() => setSelectedSource(null)}
                >
                  <Text
                    style={[
                      styles.drawerChipText,
                      selectedSource === null && styles.drawerChipTextActive,
                    ]}
                  >
                    جميع المصادر
                  </Text>
                </TouchableOpacity>
                {sources.slice(0, 12).map((src) => {
                  const active = selectedSource === src.id;
                  return (
                    <TouchableOpacity
                      key={src.id}
                      style={[styles.drawerChip, active && styles.drawerChipActive]}
                      onPress={() => setSelectedSource(src.id)}
                    >
                      <Text style={[styles.drawerChipText, active && styles.drawerChipTextActive]}>
                        {src.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            {/* Drawer Footer */}
            <View style={styles.drawerFooter}>
              <TouchableOpacity
                style={styles.drawerApplyBtn}
                onPress={() => closeDrawer()}
              >
                <Text style={styles.drawerApplyBtnText}>عرض الأخبار</Text>
              </TouchableOpacity>
              {activeFiltersCount > 0 && (
                <TouchableOpacity
                  style={styles.drawerResetBtn}
                  onPress={handleResetAllFilters}
                >
                  <Text style={styles.drawerResetBtnText}>إعادة تعيين</Text>
                </TouchableOpacity>
              )}
            </View>
          </Animated.View>
        </View>
      </Modal>

      {/* Unified App Bottom Navigation */}
      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6FF',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Top Search Bar + Side Menu Button
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#F4F6FF',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
  },
  menuButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#006945',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  menuBadge: {
    position: 'absolute',
    top: -4,
    left: -4,
    minWidth: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: '#00FEAD',
    borderWidth: 2,
    borderColor: '#F4F6FF',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  menuBadgeText: {
    color: '#004E33',
    fontSize: 10,
    fontWeight: '800',
  },
  searchWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    borderWidth: 1,
    borderColor: '#C9DEFF',
  },
  searchIconButton: {
    padding: 6,
    marginLeft: 4,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#203044',
    paddingVertical: 0,
    height: '100%',
    textAlign: 'right',
  },
  clearSearchBtn: {
    padding: 4,
  },
  // Active Filters Bar
  activeFiltersBar: {
    paddingBottom: 6,
    backgroundColor: '#F4F6FF',
  },
  activeFiltersScroll: {
    paddingHorizontal: 16,
    gap: 8,
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  activePill: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#E6FFF5',
    borderWidth: 1,
    borderColor: '#006945',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  activePillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#006945',
  },
  activePillDanger: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFEFEF',
    borderWidth: 1,
    borderColor: '#B90035',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  activePillDangerText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#B90035',
  },
  resetAllMiniBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#EAF1FF',
  },
  resetAllMiniText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4D5D73',
  },
  // List container
  list: {
    paddingTop: 8,
    paddingBottom: 24,
  },
  // Default List Card
  card: {
    flexDirection: 'row-reverse',
    backgroundColor: '#FFFFFF',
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
    borderColor: '#EAF1FF',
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
    color: '#203044',
    lineHeight: 22,
    textAlign: 'right',
  },
  cardFooter: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  cardSource: {
    fontSize: 12,
    color: '#006945',
    fontWeight: '700',
  },
  cardTime: {
    fontSize: 11.5,
    color: '#68788F',
  },
  cardDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#C9DEFF',
  },
  cardImageBox: {
    width: 90,
    height: 90,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#EAF1FF',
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
    backgroundColor: '#F4F6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Grid Card (2-column)
  gridCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#EAF1FF',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  gridImageBox: {
    width: '100%',
    height: 112,
    backgroundColor: '#EAF1FF',
    position: 'relative',
  },
  gridBody: {
    padding: 10,
    justifyContent: 'space-between',
    minHeight: 96,
  },
  gridTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#203044',
    lineHeight: 20,
    textAlign: 'right',
    marginBottom: 8,
  },
  gridFooter: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 4,
  },
  gridSource: {
    fontSize: 11,
    fontWeight: '700',
    color: '#006945',
    flexShrink: 1,
  },
  gridTime: {
    fontSize: 10.5,
    color: '#68788F',
  },
  // Large Card (Magazine)
  largeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    overflow: 'hidden',
    marginHorizontal: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#EAF1FF',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  largeImageBox: {
    width: '100%',
    height: 185,
    backgroundColor: '#EAF1FF',
    position: 'relative',
  },
  largeBody: {
    padding: 14,
    gap: 8,
  },
  largeTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    color: '#203044',
    lineHeight: 25,
    textAlign: 'right',
  },
  largeSummary: {
    fontSize: 13.5,
    color: '#4D5D73',
    lineHeight: 20,
    textAlign: 'right',
  },
  // Compact Card
  compactCard: {
    flexDirection: 'row-reverse',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 8,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#EAF1FF',
    alignItems: 'center',
    gap: 10,
  },
  compactAccent: {
    width: 4,
    height: '90%',
    minHeight: 36,
    borderRadius: 4,
    backgroundColor: '#006945',
  },
  compactBody: {
    flex: 1,
    gap: 6,
  },
  compactTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#203044',
    lineHeight: 21,
    textAlign: 'right',
  },
  breakingTag: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#B90035',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  breakingTagText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '800',
  },
  compactBreakingPill: {
    backgroundColor: '#FFEFEF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  compactBreakingText: {
    color: '#B90035',
    fontSize: 10.5,
    fontWeight: '800',
  },
  // Empty state
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
    paddingHorizontal: 24,
    gap: 12,
  },
  emptyText: {
    textAlign: 'center',
    color: '#68788F',
    fontSize: 15,
    fontWeight: '600',
  },
  emptyResetBtn: {
    backgroundColor: '#006945',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
  },
  emptyResetText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '700',
  },
  // Sources Strip
  sourcesSection: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#C9DEFF',
    marginBottom: 10,
  },
  sourcesList: {
    paddingHorizontal: 16,
    gap: 18,
    flexDirection: 'row-reverse',
  },
  sourceItem: {
    alignItems: 'center',
    width: 72,
  },
  sourceIcon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#EAF1FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  sourceIconActive: {
    backgroundColor: '#E6FFF5',
    borderColor: '#006945',
  },
  sourceName: {
    fontSize: 12.5,
    color: '#203044',
    fontWeight: '500',
    textAlign: 'center',
  },
  sourceNameActive: {
    color: '#006945',
    fontWeight: '700',
  },
  // Side Menu Drawer
  drawerOverlayContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  drawerBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.52)',
  },
  drawerPanel: {
    height: '100%',
    backgroundColor: '#F4F6FF',
    borderTopLeftRadius: 24,
    borderBottomLeftRadius: 24,
    overflow: 'hidden',
    elevation: 16,
    shadowColor: '#000',
    shadowOffset: { width: -4, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
  },
  drawerHeader: {
    backgroundColor: '#006945',
    paddingTop: Platform.OS === 'ios' ? 54 : 42,
    paddingBottom: 18,
    paddingHorizontal: 18,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  drawerHeaderTitleGroup: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
  },
  drawerLogoBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.14)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  drawerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'right',
  },
  drawerSubtitle: {
    color: '#B8F5DF',
    fontSize: 11.5,
    marginTop: 2,
    textAlign: 'right',
  },
  drawerCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.16)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  drawerScroll: {
    flex: 1,
  },
  drawerScrollContent: {
    padding: 16,
    paddingBottom: 24,
  },
  drawerSectionTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#4D5D73',
    textAlign: 'right',
    marginTop: 14,
    marginBottom: 8,
  },
  drawerSectionHeaderRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    marginBottom: 8,
  },
  seeAllSourcesLink: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#006945',
  },
  drawerCardGroup: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#C9DEFF',
    overflow: 'hidden',
  },
  drawerNavRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    gap: 10,
  },
  drawerNavIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#E6FFF5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  drawerNavTextGroup: {
    flex: 1,
    alignItems: 'flex-end',
  },
  drawerNavLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#203044',
    textAlign: 'right',
  },
  drawerNavSub: {
    fontSize: 11.5,
    color: '#68788F',
    marginTop: 1,
    textAlign: 'right',
  },
  drawerCountBadge: {
    backgroundColor: '#B90035',
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  drawerCountBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  drawerRowDivider: {
    height: 1,
    backgroundColor: '#EAF1FF',
    marginHorizontal: 12,
  },
  // View Mode 2x2 Grid
  viewModeGrid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
  },
  viewModeBtn: {
    width: '48.5%',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#C9DEFF',
  },
  viewModeBtnActive: {
    backgroundColor: '#E6FFF5',
    borderColor: '#006945',
  },
  viewModeText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4D5D73',
  },
  viewModeTextActive: {
    color: '#006945',
    fontWeight: '800',
  },
  // Feed & Sort Options
  drawerOptionRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 10,
  },
  drawerOptionRowActive: {
    backgroundColor: '#F0FFF9',
  },
  drawerOptionRowDanger: {
    backgroundColor: '#FFF5F6',
  },
  drawerOptionLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#203044',
    textAlign: 'right',
  },
  drawerOptionLabelActive: {
    color: '#006945',
    fontWeight: '800',
  },
  drawerOptionLabelDanger: {
    color: '#B90035',
    fontWeight: '800',
  },
  // Chips
  chipWrap: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
  },
  drawerChip: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#C9DEFF',
  },
  drawerChipActive: {
    backgroundColor: '#E6FFF5',
    borderColor: '#006945',
  },
  drawerChipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#4D5D73',
  },
  drawerChipTextActive: {
    color: '#006945',
    fontWeight: '800',
  },
  // Footer
  drawerFooter: {
    flexDirection: 'row-reverse',
    gap: 10,
    padding: 14,
    paddingBottom: Platform.OS === 'ios' ? 26 : 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderColor: '#C9DEFF',
  },
  drawerApplyBtn: {
    flex: 2,
    backgroundColor: '#006945',
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  drawerApplyBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '800',
  },
  drawerResetBtn: {
    flex: 1,
    backgroundColor: '#EAF1FF',
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C9DEFF',
    alignItems: 'center',
  },
  drawerResetBtnText: {
    color: '#203044',
    fontSize: 13.5,
    fontWeight: '700',
  },
});
