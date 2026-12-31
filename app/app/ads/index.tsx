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
  Image,
  Modal,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import { BottomNav } from '../../components/mycomponent/BottomNav';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { SearchAndFilter } from '../../components/mycomponent/SearchAndFilter';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { classifiedAdsService, AdCategory, ClassifiedAd } from '../../src/services/classified-ads';

import { authService } from '../../src/services/auth';

const CITIES = [
  'الرياض', 'جدة', 'مكة المكرمة', 'المدينة المنورة', 'الدمام', 'الخبر',
  'الطائف', 'تبوك', 'بريدة', 'خميس مشيط', 'الهفوف', 'المبرز',
  'حفر الباطن', 'الجبيل', 'الخرج', 'أبها', 'نجران', 'ينبع',
  'صبيا', 'الدوادمي', 'صامطة', 'وادي الدواسر', 'الأحساء', 'عرعر',
  'سكاكا', 'جازان', 'الباحة', 'القريات', 'القنفذة', 'الزلفي',
];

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
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [showFilter, setShowFilter] = useState(false);
  const [selectedCity, setSelectedCity] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const { width } = useWindowDimensions();

  const getGridConfig = () => {
    let numColumns = 2;
    if (width >= 1024) numColumns = 4;
    else if (width >= 768) numColumns = 3;

    const spacing = 16;
    const totalPadding = 32; // 16 left + 16 right
    const totalGap = (numColumns - 1) * spacing;
    const cardWidth = (width - totalPadding - totalGap) / numColumns;

    return { numColumns, cardWidth };
  };

  const { numColumns, cardWidth } = getGridConfig();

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
      if (selectedCity) filters.city = selectedCity;
      if (minPrice) filters.minPrice = parseFloat(minPrice);
      if (maxPrice) filters.maxPrice = parseFloat(maxPrice);
      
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
      if (selectedCity) filters.city = selectedCity;
      if (minPrice) filters.minPrice = parseFloat(minPrice);
      if (maxPrice) filters.maxPrice = parseFloat(maxPrice);
      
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
      if (selectedCity) filters.city = selectedCity;
      if (minPrice) filters.minPrice = parseFloat(minPrice);
      if (maxPrice) filters.maxPrice = parseFloat(maxPrice);
      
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
      if (selectedCity) filters.city = selectedCity;
      if (minPrice) filters.minPrice = parseFloat(minPrice);
      if (maxPrice) filters.maxPrice = parseFloat(maxPrice);
      
      const adsData = await classifiedAdsService.getAds(filters);
      setAds(adsData.ads);
      setHasMore(adsData.pagination.totalPages > 1);
    } catch (error) {
      console.error('Failed to search:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyFilters = async () => {
    setShowFilter(false);
    setPage(1);
    setLoading(true);
    try {
      const filters: any = { page: 1, limit: 20 };
      if (selectedCategory) filters.categoryId = selectedCategory;
      if (searchQuery.trim()) filters.search = searchQuery.trim();
      if (selectedCity) filters.city = selectedCity;
      if (minPrice) filters.minPrice = parseFloat(minPrice);
      if (maxPrice) filters.maxPrice = parseFloat(maxPrice);
      
      const adsData = await classifiedAdsService.getAds(filters);
      setAds(adsData.ads);
      setHasMore(adsData.pagination.totalPages > 1);
    } catch (error) {
      console.error('Failed to apply filters:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResetFilters = () => {
    setSelectedCity('');
    setMinPrice('');
    setMaxPrice('');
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
      style={[styles.adCard, { width: cardWidth }]}
      onPress={() => router.push(`/ads/details/${item.id}`)}
      activeOpacity={0.9}
    >
      <View style={[styles.adImageContainer, { height: cardWidth }]}>
        {item.images && item.images.length > 0 ? (
          <Image source={{ uri: item.images[0].url }} style={styles.adImage} />
        ) : (
          <View style={[styles.adImagePlaceholder, { backgroundColor: item.category?.color + '20' || '#C9DEFF' }]}>
            <MaterialCommunityIcons 
              name={getCategoryIcon(item.category?.icon) as any} 
              size={40} 
              color={item.category?.color || '#68788F'} 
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
            <Ionicons name="location-outline" size={12} color="#4D5D73" />
            <Text style={styles.adLocationText} numberOfLines={1}>{item.city}</Text>
          </View>
          <View style={styles.adViews}>
            <Ionicons name="eye-outline" size={12} color="#4D5D73" />
            <Text style={styles.adViewsText}>{item.viewCount}</Text>
          </View>
          <View style={styles.adComments}>
            <Ionicons name="chatbubble-outline" size={12} color="#4D5D73" />
            <Text style={styles.adCommentsText}>{item._count?.comments || 0}</Text>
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
          <View style={[styles.adListImagePlaceholder, { backgroundColor: item.category?.color + '20' || '#C9DEFF' }]}>
            <MaterialCommunityIcons 
              name={getCategoryIcon(item.category?.icon) as any} 
              size={32} 
              color={item.category?.color || '#68788F'} 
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
            <Ionicons name="location-outline" size={14} color="#4D5D73" />
            <Text style={styles.adListLocationText}>{item.city}</Text>
          </View>
          <View style={styles.adListStats}>
            <Ionicons name="eye-outline" size={14} color="#4D5D73" />
            <Text style={styles.adListStatsText}>{item.viewCount}</Text>
          </View>
          <View style={styles.adListStats}>
            <Ionicons name="chatbubble-outline" size={14} color="#4D5D73" />
            <Text style={styles.adListStatsText}>{item._count?.comments || 0}</Text>
          </View>
        </View>
      </View>
      
      <Ionicons name="chevron-back" size={24} color="#C9DEFF" style={styles.adListArrow} />
    </TouchableOpacity>
  );

  const renderHeader = () => {
    if (ads.length === 0) return null;
    return (
      <View>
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
                <MaterialCommunityIcons name="apps" size={28} color="#006945" />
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
              <Ionicons name="list" size={20} color={viewMode === 'list' ? '#006945' : '#4D5D73'} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.viewModeButton, viewMode === 'grid' && styles.viewModeButtonActive]}
              onPress={() => setViewMode('grid')}
            >
              <Ionicons name="grid" size={20} color={viewMode === 'grid' ? '#006945' : '#4D5D73'} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      <View style={{ height: 40 }} />


      <SearchAndFilter
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={handleSearch}
        placeholder="ابحث عن اي شي..."
        filterVisible={showFilter}
        setFilterVisible={setShowFilter}
        onReset={handleResetFilters}
        onApply={handleApplyFilters}
      >
        {/* Category */}
        <Text style={styles.filterLabel}>التصنيف</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.citiesFilterList}>
          <TouchableOpacity
            style={[styles.cityFilterItem, selectedCategory === null && styles.cityFilterItemActive]}
            onPress={() => setSelectedCategory(null)}
          >
            <Text style={[styles.cityFilterText, selectedCategory === null && styles.cityFilterTextActive]}>الكل</Text>
          </TouchableOpacity>
          {categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[styles.cityFilterItem, selectedCategory === category.id && styles.cityFilterItemActive]}
              onPress={() => setSelectedCategory(category.id)}
            >
              <Text style={[styles.cityFilterText, selectedCategory === category.id && styles.cityFilterTextActive]}>{category.nameAr}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* City */}
        <Text style={styles.filterLabel}>المدينة</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.citiesFilterList}>
          <TouchableOpacity
            style={[styles.cityFilterItem, selectedCity === '' && styles.cityFilterItemActive]}
            onPress={() => setSelectedCity('')}
          >
            <Text style={[styles.cityFilterText, selectedCity === '' && styles.cityFilterTextActive]}>الكل</Text>
          </TouchableOpacity>
          {CITIES.map(city => (
            <TouchableOpacity
              key={city}
              style={[styles.cityFilterItem, selectedCity === city && styles.cityFilterItemActive]}
              onPress={() => setSelectedCity(city)}
            >
              <Text style={[styles.cityFilterText, selectedCity === city && styles.cityFilterTextActive]}>{city}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Price Range */}
        <Text style={styles.filterLabel}>السعر</Text>
        <View style={styles.priceFilterRow}>
          <View style={styles.priceInputWrapper}>
              <Text style={styles.priceLabel}>من</Text>
              <TextInput
                style={styles.priceInput}
                placeholder="0"
                keyboardType="numeric"
                value={minPrice}
                onChangeText={setMinPrice}
              />
          </View>
          <View style={styles.priceInputWrapper}>
              <Text style={styles.priceLabel}>إلى</Text>
              <TextInput
                style={styles.priceInput}
                placeholder="0"
                keyboardType="numeric"
                value={maxPrice}
                onChangeText={setMaxPrice}
              />
          </View>
        </View>
      </SearchAndFilter>

      {/* Ads List */}
      <FlatList
        data={ads}
        renderItem={viewMode === 'grid' ? renderAdCard : renderAdListItem}
        keyExtractor={(item) => item.id}
        numColumns={viewMode === 'grid' ? numColumns : 1}
        key={viewMode + numColumns}
        contentContainerStyle={viewMode === 'grid' ? styles.adsList : styles.adsListColumn}
        columnWrapperStyle={viewMode === 'grid' ? [styles.adsRow, { gap: 16 }] : undefined}
        ListHeaderComponent={renderHeader}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#006945']} />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#006945" />
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="tag-off" size={64} color="#C9DEFF" />
              <Text style={styles.emptyText}>لا توجد إعلانات</Text>
              <Text style={styles.emptySubtext}>كن أول من ينشر إعلاناً في هذا القسم</Text>
            </View>
          )
        }
        ListFooterComponent={
          hasMore && ads.length > 0 ? (
            <ActivityIndicator style={styles.loadMoreIndicator} color="#006945" />
          ) : null
        }
      />

      {/* FAB - Add Ad */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          if (user) {
            router.push('/ads/create');
          } else {
            router.push('/signin');
          }
        }}
      >
        <Ionicons name="add" size={32} color="#fff" />
      </TouchableOpacity>



      {/* Unified Bottom Navigation */}
      <BottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6FF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#C9DEFF',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#203044',
  },
  myAdsButton: {
    padding: 8,
    backgroundColor: '#E6FFF5',
    borderRadius: 8,
  },
  // New Category Design
  categoriesSectionNew: {
    backgroundColor: '#fff',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#C9DEFF',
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
    color: '#203044',
    fontWeight: '500',
    textAlign: 'center',
  },
  categoryNameActiveNew: {
    color: '#006945',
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
    borderBottomColor: '#C9DEFF',
  },
  resultsCount: {
    fontSize: 14,
    color: '#4D5D73',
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
    backgroundColor: '#EAF1FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewModeButtonActive: {
    backgroundColor: '#E6FFF5',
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
    backgroundColor: '#904D00',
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
    color: '#203044',
    marginBottom: 8,
    textAlign: 'right',
    height: 40,
  },
  adPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#006945',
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
    color: '#4D5D73',
    marginLeft: 4,
    flex: 1,
  },
  adViews: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  adViewsText: {
    fontSize: 11,
    color: '#4D5D73',
    marginLeft: 4,
  },
  adComments: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
  },
  adCommentsText: {
    fontSize: 11,
    color: '#4D5D73',
    marginLeft: 4,
  },
  // List View Styles
  adListItem: {
    flexDirection: 'row',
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
    backgroundColor: '#904D00',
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
    marginLeft: 8,
    marginRight: 12,
    alignItems: 'flex-end',
  },
  adListTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#203044',
    marginBottom: 6,
    width: '100%',
  },
  adListPrice: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#006945',
    marginBottom: 8,
    width: '100%',
  },
  adListFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    width: '100%',
    gap: 12,
  },
  adListLocation: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  adListLocationText: {
    fontSize: 12,
    color: '#4D5D73',
    marginRight: 4,
  },
  adListStats: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  adListStatsText: {
    fontSize: 12,
    color: '#4D5D73',
    marginRight: 4,
  },
  adListArrow: {
    marginRight: 4,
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
    color: '#4D5D73',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#68788F',
    marginTop: 8,
  },
  loadMoreIndicator: {
    marginVertical: 16,
  },
  fab: {
    position: 'absolute',
    bottom: 96,
    left: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#006945',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#006945',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  // Modal Styles - Content Only (Shell is in Component)
  filterLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#203044',
    marginBottom: 12,
    marginTop: 8,
    textAlign: 'center',
  },
  citiesFilterList: {
    gap: 8,
    paddingBottom: 8,
  },
  cityFilterItem: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#EAF1FF',
    borderWidth: 1,
    borderColor: '#C9DEFF',
  },
  cityFilterItemActive: {
    backgroundColor: '#E6FFF5',
    borderColor: '#006945',
  },
  cityFilterText: {
    fontSize: 14,
    color: '#4D5D73',
  },
  cityFilterTextActive: {
    color: '#006945',
    fontWeight: 'bold',
  },
  priceFilterRow: {
    flexDirection: 'row',
    gap: 16,
  },
  priceInputWrapper: {
    flex: 1,
  },
  priceLabel: {
    fontSize: 12,
    color: '#4D5D73',
    marginBottom: 4,
    textAlign: 'right',
  },
  priceInput: {
    backgroundColor: '#F4F6FF',
    borderWidth: 1,
    borderColor: '#C9DEFF',
    borderRadius: 12,
    padding: 12,
    textAlign: 'center',
    fontSize: 16,
  },

});
