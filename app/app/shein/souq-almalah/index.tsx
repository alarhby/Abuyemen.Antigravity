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
  FlatList,
  Switch
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { souqAlmalahService, SouqAlmalahProduct } from '../../../src/services/souq-almalah';
import { souqAlmalahCartStore as cartStore } from './CartStore';
import { authService } from '../../../src/services/auth';
import { BottomNav } from '../../../components/mycomponent/BottomNav';
import { SearchAndFilter } from '../../../components/mycomponent/SearchAndFilter';
import { StatusBar } from 'expo-status-bar';


const { width } = Dimensions.get('window');
const COLUMN_WIDTH = (width - 48) / 2;

export default function SouqAlmalahCatalogPage() {
  const router = useRouter();
  const [products, setProducts] = useState<SouqAlmalahProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [totalCartQuantity, setTotalCartQuantity] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  
  // Filter states
  const [filterVisible, setFilterVisible] = useState(false);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [tempMinPrice, setTempMinPrice] = useState('');
  const [tempMaxPrice, setTempMaxPrice] = useState('');
  const [tempOnlyInStock, setTempOnlyInStock] = useState(false);
  const [tempCategory, setTempCategory] = useState<string | null>(null);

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
      const data = await souqAlmalahService.getProducts();
      setProducts(data);
    } catch (error) {
      console.error('Failed to fetch products', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['الكل', ...new Set(products.map(p => p.category))];

  const handleResetFilters = () => {
    setTempMinPrice('');
    setTempMaxPrice('');
    setTempOnlyInStock(false);
    setTempCategory(null);
  };

  const handleApplyFilters = () => {
    setMinPrice(tempMinPrice);
    setMaxPrice(tempMaxPrice);
    setOnlyInStock(tempOnlyInStock);
    setSelectedCategory(tempCategory);
    setFilterVisible(false);
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         p.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || selectedCategory === 'الكل' || p.category === selectedCategory;
    
    // Price filter
    const price = Number(p.price);
    const min = minPrice ? Number(minPrice) : 0;
    const max = maxPrice ? Number(maxPrice) : Infinity;
    const matchesPrice = price >= min && price <= max;

    // Stock filter
    const matchesStock = !onlyInStock || p.quantity > 0;

    return matchesSearch && matchesCategory && matchesPrice && matchesStock;
  });

  const renderProduct = ({ item }: { item: SouqAlmalahProduct }) => (
    <TouchableOpacity 
      style={styles.productCard}
      onPress={() => router.push(`/shein/souq-almalah/details/${item.id}`)}
    >
      <View style={styles.imageContainer}>
        {item.images && item.images.length > 0 ? (
          <Image source={{ uri: item.images[0].url }} style={styles.productImage} />
        ) : (
          <View style={styles.placeholderImage}>
            <Ionicons name="image-outline" size={40} color="#C9DEFF" />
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
          <Text style={styles.productPrice}>
            {item.price} ر.س
            {item.weight && <Text style={styles.productWeight}> / {item.weight} كغ</Text>}
          </Text>
          {item.quantity < 5 && (
            <Text style={styles.lowStockText}>بقي {item.quantity}</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={{ height: 40 }} />

      {/* Search and Filters */}
      <SearchAndFilter
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={() => {}} // Search is live
        placeholder=""
        filterVisible={filterVisible}
        setFilterVisible={setFilterVisible}
        onReset={handleResetFilters}
        onApply={handleApplyFilters}
        additionalAction={
          <TouchableOpacity 
            style={styles.cartCircleButton} 
            onPress={() => router.push('/shein/souq-almalah/cart')}
          >
            <Ionicons name="cart-outline" size={26} color="#fff" />
            {totalCartQuantity > 0 && (
              <View style={styles.cartCircleBadge}>
                <Text style={styles.cartBadgeText}>{totalCartQuantity}</Text>
              </View>
            )}
          </TouchableOpacity>
        }
      >
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>التصنيفات</Text>
          <View style={styles.filterGrid}>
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
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>نطاق السعر</Text>
          <View style={styles.priceInputsRow}>
            <TextInput
              style={styles.priceInput}
              placeholder="إلى"
              keyboardType="numeric"
              value={tempMaxPrice}
              onChangeText={setTempMaxPrice}
              textAlign="right"
            />
            <View style={styles.priceDash} />
            <TextInput
              style={styles.priceInput}
              placeholder="من"
              keyboardType="numeric"
              value={tempMinPrice}
              onChangeText={setTempMinPrice}
              textAlign="right"
            />
          </View>
        </View>

        <View style={styles.filterSection}>
          <View style={styles.switchRow}>
            <Switch
              value={tempOnlyInStock}
              onValueChange={setTempOnlyInStock}
              trackColor={{ false: "#C9DEFF", true: "#FFDCC3" }}
              thumbColor={tempOnlyInStock ? "#904D00" : "#EAF1FF"}
            />
            <Text style={styles.filterLabel}>المتوفر في المخزن فقط</Text>
          </View>
        </View>
      </SearchAndFilter>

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
        <ActivityIndicator size="large" color="#904D00" style={{ flex: 1 }} />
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
              <MaterialCommunityIcons name="tag-off-outline" size={64} color="#C9DEFF" />
              <Text style={styles.emptyText}>لا توجد منتجات مطابقة</Text>
            </View>
          }
        />
      )}

      {/* Bottom Actions - Only for logged in users */}
      {/* {isLoggedIn && (
        <View style={styles.bottomActions}>
           <TouchableOpacity 
             style={styles.myOrdersButton}
             onPress={() => router.push('/shein/souq-almalah/my-orders')}
           >
             <Ionicons name="list-outline" size={20} color="#904D00" />
             <Text style={styles.myOrdersText}>طلباتي في سوق الملح</Text>
           </TouchableOpacity>
        </View>
      )} */}

      <BottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6FF' },
  
  cartCircleButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#203044',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  cartCircleBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#B90035',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: '#203044',
  },
  cartBadgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: 'bold',
  },
  
  searchContainer: { padding: 0 },
  
  filterSection: { marginBottom: 24 },
  filterLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#203044',
    marginBottom: 12,
    textAlign: 'right',
  },
  filterGrid: {
    flexDirection: 'row',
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
    backgroundColor: '#FFDCC3',
    borderColor: '#904D00',
  },
  filterGridText: {
    fontSize: 14,
    color: '#4D5D73',
  },
  activeFilterGridText: {
    color: '#904D00',
    fontWeight: 'bold',
  },
  priceInputsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  priceInput: {
    flex: 1,
    height: 48,
    backgroundColor: '#F4F6FF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C9DEFF',
    paddingHorizontal: 16,
    fontSize: 14,
    color: '#203044',
  },
  priceDash: {
    width: 12,
    height: 1,
    backgroundColor: '#68788F',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  categoriesContainer: { paddingBottom: 8 },
  categoriesScroll: { paddingHorizontal: 16 },
  categoryTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#EAF1FF',
    marginRight: 8,
  },
  activeCategoryTab: { backgroundColor: '#904D00' },
  categoryTabText: { fontSize: 13, color: '#4D5D73', fontWeight: '500' },
  activeCategoryTabText: { color: '#fff' },

  productList: { padding: 16, paddingBottom: 80 },
  productRow: { justifyContent: 'space-between' },
  productCard: {
    width: COLUMN_WIDTH,
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#EAF1FF',
    overflow: 'hidden',
  },
  imageContainer: { width: '100%', height: COLUMN_WIDTH, backgroundColor: '#F4F6FF' },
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
  categoryBadgeText: { fontSize: 10, fontWeight: 'bold', color: '#904D00' },
  
  productInfo: { padding: 12, alignItems: 'flex-end' },
  productName: { fontSize: 14, fontWeight: 'bold', color: '#203044', marginBottom: 4 },
  productSize: { fontSize: 11, color: '#4D5D73', marginBottom: 8 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', alignItems: 'center' },
  productPrice: { fontSize: 15, fontWeight: 'bold', color: '#904D00' },
  productWeight: { fontSize: 12, fontWeight: 'normal', color: '#4D5D73' },
  lowStockText: { fontSize: 10, color: '#B90035', fontWeight: 'bold' },

  emptyState: { alignItems: 'center', justifyContent: 'center', marginTop: 100 },
  emptyText: { marginTop: 16, color: '#68788F', fontSize: 15 },

  bottomActions: {
    position: 'absolute',
    bottom: 96,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#EAF1FF',
  },
  myOrdersButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFDCC3',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  myOrdersText: { fontSize: 14, fontWeight: 'bold', color: '#904D00' },
});
