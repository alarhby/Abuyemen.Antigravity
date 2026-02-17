import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  ActivityIndicator, 
  SafeAreaView, 
  Dimensions,
  TextInput,
  FlatList
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { sandrylaService, SandrylaProduct } from '../../../src/services/sandryla';
import { cartStore } from './CartStore';
import { authService } from '../../../src/services/auth';
import { BottomNav } from '../../../components/mycomponent/BottomNav';

const { width } = Dimensions.get('window');
const COLUMN_WIDTH = (width - 48) / 2;

export default function SandrylaCatalogPage() {
  const router = useRouter();
  const [products, setProducts] = useState<SandrylaProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [totalCartQuantity, setTotalCartQuantity] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      checkCartStatus();
      checkLoginStatus();
    }, [])
  );

  const checkCartStatus = async () => {
    const items = await cartStore.getCart();
    const total = items.reduce((acc, curr) => acc + curr.quantity, 0);
    setTotalCartQuantity(total);
  };

  const checkLoginStatus = async () => {
    const auth = await authService.isAuthenticated();
    setIsLoggedIn(auth);
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await sandrylaService.getProducts();
      setProducts(data);
    } catch (error) {
      console.error('Failed to fetch products', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['الكل', ...new Set(products.map(p => p.category))];

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         p.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || selectedCategory === 'الكل' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const renderProduct = ({ item }: { item: SandrylaProduct }) => (
    <TouchableOpacity 
      style={styles.productCard}
      onPress={() => router.push(`/shein/sandryla/details/${item.id}`)}
    >
      <View style={styles.imageContainer}>
        {item.images && item.images.length > 0 ? (
          <Image source={{ uri: item.images[0].url }} style={styles.productImage} />
        ) : (
          <View style={styles.placeholderImage}>
            <Ionicons name="image-outline" size={40} color="#D1D5DB" />
          </View>
        )}
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryBadgeText}>{item.category}</Text>
        </View>
      </View>
      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
        {item.size && <Text style={styles.productSize}>المقاس: {item.size}</Text>}
        <View style={styles.priceRow}>
          <Text style={styles.productPrice}>{item.price} ر.س</Text>
          {item.quantity < 5 && (
            <Text style={styles.lowStockText}>بقي {item.quantity}</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-forward" size={24} color="#374151" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>متجر Sandryla</Text>
        <TouchableOpacity style={styles.cartButton} onPress={() => router.push('/shein/sandryla/cart')}>
          <Ionicons name="cart-outline" size={26} color="#374151" />
          {totalCartQuantity > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{totalCartQuantity}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={20} color="#9CA3AF" />
          <TextInput
            style={styles.searchInput}
            placeholder="ابحث عن ملابس، أحذية..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            textAlign="right"
          />
        </View>
      </View>

      {/* Categories */}
      <View style={styles.categoriesContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScroll}>
          {categories.map(cat => (
            <TouchableOpacity 
              key={cat} 
              style={[styles.categoryTab, selectedCategory === cat && styles.activeCategoryTab]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={[styles.categoryTabText, selectedCategory === cat && styles.activeCategoryTabText]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#10B981" style={{ flex: 1 }} />
      ) : (
        <FlatList
          data={filteredProducts}
          renderItem={renderProduct}
          keyExtractor={item => item.id}
          numColumns={2}
          contentContainerStyle={styles.productList}
          columnWrapperStyle={styles.productRow}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="tag-off-outline" size={64} color="#D1D5DB" />
              <Text style={styles.emptyText}>لا توجد منتجات مطابقة</Text>
            </View>
          }
        />
      )}

      {/* Bottom Actions - Only for logged in users */}
      {isLoggedIn && (
        <View style={styles.bottomActions}>
           <TouchableOpacity 
             style={styles.myOrdersButton}
             onPress={() => router.push('/shein/sandryla/my-orders')}
           >
             <Ionicons name="list-outline" size={20} color="#10B981" />
             <Text style={styles.myOrdersText}>طلباتي في المتجر</Text>
           </TouchableOpacity>
        </View>
      )}
      <BottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  cartButton: { padding: 4, position: 'relative' },
  cartBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  cartBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  
  searchContainer: { padding: 16 },
  searchBox: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 45,
  },
  searchInput: { flex: 1, marginRight: 8, fontSize: 14, color: '#111827' },

  categoriesContainer: { paddingBottom: 8 },
  categoriesScroll: { paddingHorizontal: 16 },
  categoryTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    marginRight: 8,
  },
  activeCategoryTab: { backgroundColor: '#10B981' },
  categoryTabText: { fontSize: 13, color: '#6B7280', fontWeight: '500' },
  activeCategoryTabText: { color: '#fff' },

  productList: { padding: 16, paddingBottom: 80 },
  productRow: { justifyContent: 'space-between' },
  productCard: {
    width: COLUMN_WIDTH,
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    overflow: 'hidden',
  },
  imageContainer: { width: '100%', height: COLUMN_WIDTH, backgroundColor: '#F9FAFB' },
  productImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  placeholderImage: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  categoryBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryBadgeText: { fontSize: 10, fontWeight: 'bold', color: '#10B981' },
  
  productInfo: { padding: 12, alignItems: 'flex-end' },
  productName: { fontSize: 14, fontWeight: 'bold', color: '#111827', marginBottom: 4 },
  productSize: { fontSize: 11, color: '#6B7280', marginBottom: 8 },
  priceRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', width: '100%', alignItems: 'center' },
  productPrice: { fontSize: 15, fontWeight: 'bold', color: '#10B981' },
  lowStockText: { fontSize: 10, color: '#EF4444', fontWeight: 'bold' },

  emptyState: { alignItems: 'center', justifyContent: 'center', marginTop: 100 },
  emptyText: { marginTop: 16, color: '#9CA3AF', fontSize: 15 },

  bottomActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  myOrdersButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ECFDF5',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  myOrdersText: { fontSize: 14, fontWeight: 'bold', color: '#065F46' },
});
