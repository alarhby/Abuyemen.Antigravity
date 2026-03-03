import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  FlatList, 
  Image,
  ActivityIndicator,
  Platform,
  Dimensions,
  ScrollView
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { placesService, Place } from '../../src/services/places';
import { StatusBar } from 'expo-status-bar';
import { BottomNav } from '../../components/mycomponent/BottomNav';
import { SearchAndFilter } from '../../components/mycomponent/SearchAndFilter';

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  headerTop: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
  },
  addButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  addButtonText: {
    marginRight: 6,
    color: '#059669',
    fontWeight: '700',
    fontSize: 13,
  },
  
  filterSection: { marginBottom: 24 },
  filterLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 12,
    textAlign: 'right',
  },
  filterGrid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterGridItem: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  activeFilterGridItem: {
    backgroundColor: '#DCFCE7',
    borderColor: '#10B981',
  },
  filterGridText: {
    fontSize: 14,
    color: '#4B5563',
  },
  activeFilterGridText: {
    color: '#059669',
    fontWeight: 'bold',
  },

  categoriesContainer: { paddingVertical: 12, backgroundColor: '#fff' },
  categoriesScroll: { paddingHorizontal: 16, flexDirection: 'row-reverse' },
  categoryTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    marginLeft: 8,
  },
  activeCategoryTab: { backgroundColor: '#10B981' },
  categoryTabText: { fontSize: 13, color: '#6B7280', fontWeight: '500' },
  activeCategoryTabText: { color: '#fff' },

  listContent: {
    padding: 20,
    paddingBottom: 100,
  },
  placeCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
  placeImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#E5E7EB',
  },
  placeInfo: {
    padding: 16,
    alignItems: 'flex-end',
  },
  placeName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  placeAddress: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
  },
  ratingRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    marginRight: 4,
  },
  ratingCount: {
    fontSize: 13,
    color: '#9CA3AF',
    marginRight: 4,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#D1D5DB',
    marginHorizontal: 8,
  },
  categoryBadge: {
    fontSize: 12,
    fontWeight: '600',
    color: '#10B981',
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#10B981',
    borderRadius: 10,
  },
  retryText: {
    color: '#fff',
    fontWeight: '700',
  },
});

export default function PlacesScreen() {
  const router = useRouter();
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [filterVisible, setFilterVisible] = useState(false);
  const [tempCategory, setTempCategory] = useState<string | null>(null);

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadPlaces();
  }, [selectedCategory]);

  const loadCategories = async () => {
    try {
      const data = await placesService.getCategories();
      setCategories(data);
    } catch (error) {
      console.error('Load categories error:', error);
    }
  };

  const loadPlaces = async () => {
    setLoading(true);
    try {
      const data = await placesService.getAll(search, selectedCategory || undefined);
      setPlaces(data);
    } catch (error) {
      console.error('Load places error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyFilters = () => {
    setSelectedCategory(tempCategory);
    setFilterVisible(false);
  };

  const handleResetFilters = () => {
    setTempCategory(null);
  };

  const renderPlaceItem = ({ item }: { item: Place }) => {
    const photo = item.metadata?.photos?.[0]?.name;
    const photoUrl = photo 
      ? placesService.getPhotoUrl(photo, 400) 
      : 'https://via.placeholder.com/400x300?text=No+Image';

    return (
      <TouchableOpacity 
        style={styles.placeCard}
        onPress={() => router.push(`/place/${item.id}`)}
      >
        <Image source={{ uri: photoUrl }} style={styles.placeImage} />
        <View style={styles.placeInfo}>
          <Text style={styles.placeName}>{item.name}</Text>
          <Text style={styles.placeAddress} numberOfLines={1}>{item.address}</Text>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={16} color="#FBBF24" />
            <Text style={styles.ratingText}>{item.rating || 0}</Text>
            <Text style={styles.ratingCount}>({item.userRatingCount || 0})</Text>
            <View style={styles.dot} />
            <Text style={styles.categoryBadge}>{item.category || 'عام'}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const translateCategory = (cat: string) => {
    const map: Record<string, string> = {
      'restaurant': 'مطاعم',
      'cafe': 'كافيهات',
      'hotel': 'فنادق',
      'bakery': 'مخابز',
      'grocery_store': 'تموينات',
      'shopping_mall': 'مراكز تسوق',
      'hospital': 'مستشفيات',
      'pharmacy': 'صيدليات',
    };
    return map[cat] || cat;
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <Stack.Screen options={{ headerShown: false }} />
      <View style={{ height: 40 }} />
      
      {/* Header */}
      <View style={styles.headerTop}>
        <Text style={styles.headerTitle}>دليل الأماكن</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => router.push('/place/add')}
        >
          <Ionicons name="add-circle" size={24} color="#10B981" />
          <Text style={styles.addButtonText}>أضف نشاطك</Text>
        </TouchableOpacity>
      </View>

      {/* Search and Filters */}
      <SearchAndFilter
        searchQuery={search}
        onSearchChange={setSearch}
        onSearchSubmit={loadPlaces}
        placeholder="ابحث عن مطعم، محل، أو معلم..."
        filterVisible={filterVisible}
        setFilterVisible={setFilterVisible}
        onReset={handleResetFilters}
        onApply={handleApplyFilters}
      >
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>التصنيفات المتاحة</Text>
          <View style={styles.filterGrid}>
            <TouchableOpacity 
              style={[
                styles.filterGridItem, 
                tempCategory === null && styles.activeFilterGridItem
              ]}
              onPress={() => setTempCategory(null)}
            >
              <Text style={[
                styles.filterGridText, 
                tempCategory === null && styles.activeFilterGridText
              ]}>الكل</Text>
            </TouchableOpacity>
            {categories.map(cat => (
              <TouchableOpacity 
                key={cat} 
                style={[
                  styles.filterGridItem, 
                  tempCategory === cat && styles.activeFilterGridItem
                ]}
                onPress={() => setTempCategory(cat)}
              >
                <Text style={[
                  styles.filterGridText, 
                  tempCategory === cat && styles.activeFilterGridText
                ]}>
                  {translateCategory(cat)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </SearchAndFilter>

      {/* Categories Horizontal Tabs */}
      <View style={styles.categoriesContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScroll}>
          <TouchableOpacity 
            style={[styles.categoryTab, selectedCategory === null && styles.activeCategoryTab]}
            onPress={() => setSelectedCategory(null)}
          >
            <Text style={[styles.categoryTabText, selectedCategory === null && styles.activeCategoryTabText]}>الكل</Text>
          </TouchableOpacity>
          {categories.map(cat => (
            <TouchableOpacity 
              key={cat} 
              style={[styles.categoryTab, selectedCategory === cat && styles.activeCategoryTab]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={[styles.categoryTabText, selectedCategory === cat && styles.activeCategoryTabText]}>
                {translateCategory(cat)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#10B981" />
        </View>
      ) : places.length === 0 ? (
        <View style={styles.centerContainer}>
          <Ionicons name="location-outline" size={64} color="#D1D5DB" />
          <Text style={styles.emptyText}>لا توجد أماكن مطابقة لبحثك</Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadPlaces}>
            <Text style={styles.retryText}>إعادة المحاولة</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={places}
          renderItem={renderPlaceItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          onRefresh={loadPlaces}
          refreshing={loading}
        />
      )}

      <BottomNav />
    </View>
  );
}
