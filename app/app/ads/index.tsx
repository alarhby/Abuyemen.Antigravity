import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  ScrollView,
  Image,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { classifiedAdsService, AdCategory, ClassifiedAd } from '../../src/services/classified-ads';
import { authService } from '../../src/services/auth';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

export default function AdsPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<AdCategory[]>([]);
  const [ads, setAds] = useState<ClassifiedAd[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    loadInitialData();
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const currentUser = await authService.getCurrentUser();
    setUser(currentUser);
  };

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const [cats, adsData] = await Promise.all([
        classifiedAdsService.getCategories(),
        classifiedAdsService.getAds({ limit: 20 }),
      ]);
      setCategories(cats);
      setAds(adsData.ads);
      setHasMore(adsData.pagination.totalPages > 1);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setPage(1);
    try {
      const filters: any = { page: 1, limit: 20 };
      if (selectedCategory) filters.categoryId = selectedCategory;
      if (searchQuery) filters.search = searchQuery;
      
      const adsData = await classifiedAdsService.getAds(filters);
      setAds(adsData.ads);
      setHasMore(adsData.pagination.totalPages > 1);
    } catch (error) {
      console.error('Failed to refresh:', error);
    } finally {
      setRefreshing(false);
    }
  }, [selectedCategory, searchQuery]);

  const loadMore = async () => {
    if (!hasMore || loading) return;
    
    try {
      const nextPage = page + 1;
      const filters: any = { page: nextPage, limit: 20 };
      if (selectedCategory) filters.categoryId = selectedCategory;
      if (searchQuery) filters.search = searchQuery;
      
      const adsData = await classifiedAdsService.getAds(filters);
      setAds(prev => [...prev, ...adsData.ads]);
      setPage(nextPage);
      setHasMore(adsData.pagination.totalPages > nextPage);
    } catch (error) {
      console.error('Failed to load more:', error);
    }
  };

  const handleCategorySelect = async (categoryId: string | null) => {
    setSelectedCategory(categoryId);
    setPage(1);
    setLoading(true);
    try {
      const filters: any = { page: 1, limit: 20 };
      if (categoryId) filters.categoryId = categoryId;
      if (searchQuery) filters.search = searchQuery;
      
      const adsData = await classifiedAdsService.getAds(filters);
      setAds(adsData.ads);
      setHasMore(adsData.pagination.totalPages > 1);
    } catch (error) {
      console.error('Failed to filter by category:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    setPage(1);
    setLoading(true);
    try {
      const filters: any = { page: 1, limit: 20 };
      if (selectedCategory) filters.categoryId = selectedCategory;
      if (searchQuery.trim()) filters.search = searchQuery.trim();
      
      const adsData = await classifiedAdsService.getAds(filters);
      setAds(adsData.ads);
      setHasMore(adsData.pagination.totalPages > 1);
    } catch (error) {
      console.error('Failed to search:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number | null, currency: string, isNegotiable: boolean) => {
    if (price === null || price === undefined) return 'السعر غير محدد';
    const priceText = `${price.toLocaleString()} ${currency}`;
    return isNegotiable ? `${priceText} (قابل للتفاوض)` : priceText;
  };

  const getCategoryIcon = (iconName: string | null) => {
    if (!iconName) return 'tag';
    const iconMap: { [key: string]: string } = {
      'box': 'cube',
      'utensils': 'food',
      'clothing': 'tshirt-crew',
      'laptop': 'monitor', 
    };
    return iconMap[iconName] || iconName;
  };

  // New category item design matching the image
  const renderCategoryItem = ({ item }: { item: AdCategory }) => (
    <TouchableOpacity
      style={styles.categoryItemNew}
      onPress={() => handleCategorySelect(selectedCategory === item.id ? null : item.id)}
    >
      <View style={[styles.categoryIconNew, { backgroundColor: item.color + '15' }]}>
        <MaterialCommunityIcons 
          name={getCategoryIcon(item.icon) as any} 
          size={28} 
          color={item.color} 
        />
      </View>
      <Text style={[styles.categoryNameNew, selectedCategory === item.id && styles.categoryNameActiveNew]}>
        {item.nameAr}
      </Text>
    </TouchableOpacity>
  );

  // Grid View Card
  const renderAdCard = ({ item }: { item: ClassifiedAd }) => (
    <TouchableOpacity
      style={styles.adCard}
      onPress={() => router.push(`/ads/details/${item.id}`)}
      activeOpacity={0.9}
    >
      <View style={styles.adImageContainer}>
        {item.images && item.images.length > 0 ? (
          <Image source={{ uri: item.images[0].url }} style={styles.adImage} />
        ) : (
          <View style={[styles.adImagePlaceholder, { backgroundColor: item.category?.color + '20' || '#E5E7EB' }]}>
            <MaterialCommunityIcons 
              name={getCategoryIcon(item.category?.icon) as any} 
              size={40} 
              color={item.category?.color || '#9CA3AF'} 
            />
          </View>
        )}
        {item.isFeatured && (
          <View style={styles.featuredBadge}>
            <Text style={styles.featuredText}>مميز</Text>
          </View>
        )}
        {item.status === 'SOLD' && (
          <View style={styles.soldOverlay}>
            <Text style={styles.soldText}>تم البيع</Text>
          </View>
        )}
      </View>
      
      <View style={styles.adContent}>
        <Text style={styles.adTitle} numberOfLines={2}>{item.title}</Text>
        {item.price && item.price > 0 && (
          <Text style={styles.adPrice}>
            {formatPrice(item.price, item.currency, item.isNegotiable)}
          </Text>
        )}
        <View style={styles.adFooter}>
          <View style={styles.adLocation}>
            <Ionicons name="location-outline" size={12} color="#6B7280" />
            <Text style={styles.adLocationText} numberOfLines={1}>{item.city}</Text>
          </View>
          <View style={styles.adViews}>
            <Ionicons name="eye-outline" size={12} color="#6B7280" />
            <Text style={styles.adViewsText}>{item.viewCount}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  // List View Item
  const renderAdListItem = ({ item }: { item: ClassifiedAd }) => (
    <TouchableOpacity
      style={styles.adListItem}
      onPress={() => router.push(`/ads/details/${item.id}`)}
      activeOpacity={0.9}
    >
      <View style={styles.adListImageContainer}>
        {item.images && item.images.length > 0 ? (
          <Image source={{ uri: item.images[0].url }} style={styles.adListImage} />
        ) : (
          <View style={[styles.adListImagePlaceholder, { backgroundColor: item.category?.color + '20' || '#E5E7EB' }]}>
            <MaterialCommunityIcons 
              name={getCategoryIcon(item.category?.icon) as any} 
              size={32} 
              color={item.category?.color || '#9CA3AF'} 
            />
          </View>
        )}
        {item.isFeatured && (
          <View style={styles.featuredBadgeSmall}>
            <Text style={styles.featuredTextSmall}>مميز</Text>
          </View>
        )}
      </View>
      
      <View style={styles.adListContent}>
        <Text style={styles.adListTitle} numberOfLines={2}>{item.title}</Text>
        {item.price && item.price > 0 && (
          <Text style={styles.adListPrice}>
            {formatPrice(item.price, item.currency, item.isNegotiable)}
          </Text>
        )}
        <View style={styles.adListFooter}>
          <View style={styles.adListLocation}>
            <Ionicons name="location-outline" size={14} color="#6B7280" />
            <Text style={styles.adListLocationText}>{item.city}</Text>
          </View>
          <View style={styles.adListStats}>
            <Ionicons name="eye-outline" size={14} color="#6B7280" />
            <Text style={styles.adListStatsText}>{item.viewCount}</Text>
          </View>
        </View>
      </View>
      
      <Ionicons name="chevron-back" size={24} color="#D1D5DB" style={styles.adListArrow} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-forward" size={28} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>السوق المبوب</Text>
        <TouchableOpacity 
          style={styles.myAdsButton}
          onPress={() => {
            if (user) {
              router.push('/ads/my-ads');
            } else {
              router.push('/account/login');
            }
          }}
        >
          <Ionicons name="list" size={24} color="#10B981" />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchWrapper}>
          <TouchableOpacity style={styles.searchIconButton} onPress={handleSearch}>
            <Ionicons name="search" size={24} color="#0da540" />
          </TouchableOpacity>
          <TextInput
            style={styles.searchInput}
            placeholder="ابحث عن سيارات، عقارات، إلكترونيات..."
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            textAlign="right"
          />
        </View>
      </View>

      {/* Categories - New Design */}
      <View style={styles.categoriesSectionNew}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesListNew}
        >
          <TouchableOpacity
            style={styles.categoryItemNew}
            onPress={() => handleCategorySelect(null)}
          >
            <View style={[styles.categoryIconNew, { backgroundColor: '#10B98115' }]}>
              <MaterialCommunityIcons name="apps" size={28} color="#10B981" />
            </View>
            <Text style={[styles.categoryNameNew, selectedCategory === null && styles.categoryNameActiveNew]}>
              الكل
            </Text>
          </TouchableOpacity>
          {categories.map((category) => (
            <View key={category.id}>
              {renderCategoryItem({ item: category })}
            </View>
          ))}
        </ScrollView>
      </View>

      {/* View Mode Toggle & Results Count */}
      <View style={styles.viewModeContainer}>
        <Text style={styles.resultsCount}>{ads.length} إعلان</Text>
        <View style={styles.viewModeButtons}>
          <TouchableOpacity 
            style={[styles.viewModeButton, viewMode === 'list' && styles.viewModeButtonActive]}
            onPress={() => setViewMode('list')}
          >
            <Ionicons name="list" size={20} color={viewMode === 'list' ? '#10B981' : '#6B7280'} />
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.viewModeButton, viewMode === 'grid' && styles.viewModeButtonActive]}
            onPress={() => setViewMode('grid')}
          >
            <Ionicons name="grid" size={20} color={viewMode === 'grid' ? '#10B981' : '#6B7280'} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Ads List */}
      {loading && ads.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#10B981" />
        </View>
      ) : (
        <FlatList
          data={ads}
          renderItem={viewMode === 'grid' ? renderAdCard : renderAdListItem}
          keyExtractor={(item) => item.id}
          numColumns={viewMode === 'grid' ? 2 : 1}
          key={viewMode} // Force re-render when view mode changes
          contentContainerStyle={viewMode === 'grid' ? styles.adsList : styles.adsListColumn}
          columnWrapperStyle={viewMode === 'grid' ? styles.adsRow : undefined}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#10B981']} />
          }
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="tag-off" size={64} color="#D1D5DB" />
              <Text style={styles.emptyText}>لا توجد إعلانات</Text>
              <Text style={styles.emptySubtext}>كن أول من ينشر إعلاناً في هذا القسم</Text>
            </View>
          }
          ListFooterComponent={
            hasMore ? (
              <ActivityIndicator style={styles.loadMoreIndicator} color="#10B981" />
            ) : null
          }
        />
      )}

      {/* FAB - Add Ad */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          if (user) {
            router.push('/ads/create');
          } else {
            router.push('/account/login');
          }
        }}
      >
        <Ionicons name="add" size={32} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  myAdsButton: {
    padding: 8,
    backgroundColor: '#ECFDF5',
    borderRadius: 8,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#f6f8f6',
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 50,
    paddingHorizontal: 16,
    height: 56,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  searchIconButton: {
    padding: 8,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#1F2937',
    paddingVertical: 0,
  },
  // New Category Design
  categoriesSectionNew: {
    backgroundColor: '#fff',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  categoriesListNew: {
    paddingHorizontal: 16,
    gap: 20,
  },
  categoryItemNew: {
    alignItems: 'center',
    minWidth: 70,
  },
  categoryIconNew: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryNameNew: {
    fontSize: 13,
    color: '#374151',
    fontWeight: '500',
    textAlign: 'center',
  },
  categoryNameActiveNew: {
    color: '#10B981',
    fontWeight: 'bold',
  },
  // View Mode Toggle
  viewModeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  resultsCount: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  viewModeButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  viewModeButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewModeButtonActive: {
    backgroundColor: '#ECFDF5',
  },
  // Grid View Styles
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  adsList: {
    padding: 16,
    paddingBottom: 100,
  },
  adsListColumn: {
    padding: 16,
    paddingBottom: 100,
  },
  adsRow: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  adCard: {
    width: CARD_WIDTH,
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  adImageContainer: {
    width: '100%',
    height: CARD_WIDTH,
    position: 'relative',
  },
  adImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  adImagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  featuredBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#F59E0B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  featuredText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  soldOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  soldText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    transform: [{ rotate: '-15deg' }],
  },
  adContent: {
    padding: 12,
  },
  adTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'right',
    height: 40,
  },
  adPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#10B981',
    marginBottom: 8,
    textAlign: 'right',
  },
  adFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  adLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  adLocationText: {
    fontSize: 11,
    color: '#6B7280',
    marginLeft: 4,
    flex: 1,
  },
  adViews: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  adViewsText: {
    fontSize: 11,
    color: '#6B7280',
    marginLeft: 4,
  },
  // List View Styles
  adListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  adListImageContainer: {
    width: 90,
    height: 90,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  adListImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  adListImagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  featuredBadgeSmall: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#F59E0B',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  featuredTextSmall: {
    color: '#fff',
    fontSize: 9,
    fontWeight: 'bold',
  },
  adListContent: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  adListTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 6,
    textAlign: 'right',
  },
  adListPrice: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#10B981',
    marginBottom: 8,
    textAlign: 'right',
  },
  adListFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  adListLocation: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  adListLocationText: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 4,
  },
  adListStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  adListStatsText: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 4,
  },
  adListArrow: {
    marginLeft: 4,
  },
  // Common Styles
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6B7280',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
  },
  loadMoreIndicator: {
    marginVertical: 16,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    left: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
