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
import { placesService, Place, NearbyPlace } from '../../src/services/places';
import { StatusBar } from 'expo-status-bar';
import * as Location from 'expo-location';
import { BottomNav } from '../../components/mycomponent/BottomNav';
import { SearchAndFilter } from '../../components/mycomponent/SearchAndFilter';

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6FF',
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
    color: '#203044',
  },
  addButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#E6FFF5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#C9FFDF',
  },
  addButtonText: {
    marginRight: 6,
    color: '#006945',
    fontWeight: '700',
    fontSize: 13,
  },
  
  filterSection: { marginBottom: 24 },
  filterLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#203044',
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
    backgroundColor: '#EAF1FF',
    borderWidth: 1,
    borderColor: '#C9DEFF',
  },
  activeFilterGridItem: {
    backgroundColor: '#C9FFDF',
    borderColor: '#006945',
  },
  filterGridText: {
    fontSize: 14,
    color: '#4D5D73',
  },
  activeFilterGridText: {
    color: '#006945',
    fontWeight: 'bold',
  },

  categoriesContainer: { paddingVertical: 12, backgroundColor: '#fff' },
  categoriesScroll: { paddingHorizontal: 16, flexDirection: 'row-reverse' },
  categoryTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#EAF1FF',
    marginLeft: 8,
  },
  activeCategoryTab: { backgroundColor: '#006945' },
  categoryTabText: { fontSize: 13, color: '#4D5D73', fontWeight: '500' },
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
    backgroundColor: '#C9DEFF',
  },
  placeInfo: {
    padding: 16,
    alignItems: 'flex-end',
  },
  placeName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#203044',
    marginBottom: 4,
  },
  placeAddress: {
    fontSize: 14,
    color: '#4D5D73',
    marginBottom: 12,
  },
  ratingRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#203044',
    marginRight: 4,
  },
  ratingCount: {
    fontSize: 13,
    color: '#68788F',
    marginRight: 4,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#C9DEFF',
    marginHorizontal: 8,
  },
  categoryBadge: {
    fontSize: 12,
    fontWeight: '600',
    color: '#006945',
    backgroundColor: '#E6FFF5',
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
    color: '#4D5D73',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#006945',
    borderRadius: 10,
  },
  retryText: {
    color: '#fff',
    fontWeight: '700',
  },
  nearbySection: {
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  nearbySectionHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  nearbySectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#203044',
    textAlign: 'right',
  },
  nearbySubtitle: {
    fontSize: 12,
    color: '#68788F',
  },
  nearbyCard: {
    width: 160,
    marginLeft: 12,
    borderRadius: 14,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    overflow: 'hidden',
  },
  nearbyImage: {
    width: '100%',
    height: 100,
    backgroundColor: '#EAF1FF',
  },
  nearbyInfo: {
    padding: 10,
  },
  nearbyName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#203044',
    textAlign: 'right',
    marginBottom: 4,
  },
  nearbyDistanceRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
  },
  nearbyDistanceText: {
    fontSize: 11,
    color: '#006945',
    fontWeight: '600',
  },
  nearbyRatingRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 3,
    marginTop: 4,
  },
  nearbyRatingText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#203044',
  },
  nearbyLoadingContainer: {
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
  },
  locationDeniedText: {
    fontSize: 12,
    color: '#68788F',
    textAlign: 'center',
    paddingVertical: 8,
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
  const [nearbyPlaces, setNearbyPlaces] = useState<NearbyPlace[]>([]);
  const [nearbyLoading, setNearbyLoading] = useState(true);
  const [locationDenied, setLocationDenied] = useState(false);

  useEffect(() => {
    loadCategories();
    loadNearbyPlaces();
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

  const loadNearbyPlaces = async () => {
    setNearbyLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationDenied(true);
        setNearbyLoading(false);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const data = await placesService.getNearby(
        loc.coords.latitude,
        loc.coords.longitude,
        10,
      );
      setNearbyPlaces(data);
    } catch (error) {
      console.error('Load nearby places error:', error);
    } finally {
      setNearbyLoading(false);
    }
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
          <Ionicons name="add-circle" size={24} color="#006945" />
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

      {/* Nearby Places Section */}
      {!locationDenied && (
        <View style={styles.nearbySection}>
          <View style={styles.nearbySectionHeader}>
            <Text style={styles.nearbySectionTitle}>أماكن قريبة منك</Text>
            <View style={styles.nearbyDistanceRow}>
              <Ionicons name="navigate-outline" size={14} color="#006945" />
              <Text style={styles.nearbySubtitle}>في حدود 10 كم</Text>
            </View>
          </View>
          {nearbyLoading ? (
            <View style={styles.nearbyLoadingContainer}>
              <ActivityIndicator size="small" color="#006945" />
            </View>
          ) : nearbyPlaces.length === 0 ? (
            <Text style={styles.locationDeniedText}>لا توجد أماكن قريبة مسجلة حالياً</Text>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingLeft: 12 }}>
              {nearbyPlaces.map((item) => {
                const photo = item.metadata?.photos?.[0]?.name;
                const photoUrl = photo
                  ? placesService.getPhotoUrl(photo, 400)
                  : 'https://via.placeholder.com/400x300?text=No+Image';
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.nearbyCard}
                    onPress={() => router.push(`/place/${item.id}`)}
                  >
                    <Image source={{ uri: photoUrl }} style={styles.nearbyImage} />
                    <View style={styles.nearbyInfo}>
                      <Text style={styles.nearbyName} numberOfLines={1}>{item.name}</Text>
                      <View style={styles.nearbyDistanceRow}>
                        <Ionicons name="location-outline" size={12} color="#006945" />
                        <Text style={styles.nearbyDistanceText}>{item.distance} كم</Text>
                      </View>
                      <View style={styles.nearbyRatingRow}>
                        <Ionicons name="star" size={12} color="#FBBF24" />
                        <Text style={styles.nearbyRatingText}>{item.rating || 0}</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}
        </View>
      )}

      {/* Content */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#006945" />
        </View>
      ) : places.length === 0 ? (
        <View style={styles.centerContainer}>
          <Ionicons name="location-outline" size={64} color="#C9DEFF" />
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
