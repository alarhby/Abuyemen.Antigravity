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
  Dimensions
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { placesService, Place } from '../../src/services/places';
import { StatusBar } from 'expo-status-bar';
import { BottomNav } from '../../components/mycomponent/BottomNav';

const { width } = Dimensions.get('window');

const CATEGORIES = [
  { id: 'restaurant', name: 'مطاعم', icon: 'restaurant-outline' },
  { id: 'cafe', name: 'كافيهات', icon: 'cafe-outline' },
  { id: 'grocery', name: 'تموينات', icon: 'cart-outline' },
  { id: 'clothing_store', name: 'ملابس', icon: 'shirt-outline' },
  { id: 'bakery', name: 'مخابز', icon: 'pizza-outline' },
  { id: 'hotel', name: 'فنادق', icon: 'bed-outline' },
];

export default function PlacesScreen() {
  const router = useRouter();
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    loadPlaces();
  }, [selectedCategory]);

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

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* Header */}
      <View style={styles.header}>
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

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color="#9CA3AF" />
          <TextInput
            style={styles.searchInput}
            placeholder="ابحث عن مطعم، محل، أو معلم..."
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={loadPlaces}
            textAlign="right"
          />
          {search ? (
            <TouchableOpacity onPress={() => { setSearch(''); loadPlaces(); }}>
              <Ionicons name="close-circle" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Categories */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesList}
          contentContainerStyle={styles.categoriesContent}
        >
          {CATEGORIES.map(cat => (
            <TouchableOpacity 
              key={cat.id}
              style={[
                styles.categoryItem,
                selectedCategory === cat.id && styles.categoryItemActive
              ]}
              onPress={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
            >
              <Ionicons 
                name={cat.icon as any} 
                size={20} 
                color={selectedCategory === cat.id ? '#fff' : '#4B5563'} 
              />
              <Text style={[
                styles.categoryText,
                selectedCategory === cat.id && styles.categoryTextActive
              ]}>{cat.name}</Text>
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
        />
      )}

      <BottomNav />
    </View>
  );
}

import { ScrollView } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingTop: 60,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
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
  searchContainer: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    marginHorizontal: 20,
    paddingHorizontal: 16,
    borderRadius: 12,
    height: 50,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#1F2937',
    marginRight: 10,
  },
  categoriesList: {
    marginTop: 16,
    marginBottom: 12,
  },
  categoriesContent: {
    paddingHorizontal: 20,
    flexDirection: 'row-reverse',
  },
  categoryItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 25,
    marginLeft: 10,
  },
  categoryItemActive: {
    backgroundColor: '#10B981',
  },
  categoryText: {
    marginRight: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#4B5563',
  },
  categoryTextActive: {
    color: '#fff',
  },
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
