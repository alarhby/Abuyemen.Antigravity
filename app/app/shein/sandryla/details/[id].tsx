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
  Linking,
  Alert
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

import { sandrylaService, SandrylaProduct } from '../../../../src/services/sandryla';
import { cartStore } from '../CartStore';

const { width } = Dimensions.get('window');

export default function SandrylaProductDetailsPage() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [product, setProduct] = useState<SandrylaProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [addingToCart, setAddingToCart] = useState(false);
  const [inCartQuantity, setInCartQuantity] = useState(0);
  const [totalCartQuantity, setTotalCartQuantity] = useState(0);

  useEffect(() => {
    fetchProduct();
    checkCartStatus();
  }, [id]);

  const checkCartStatus = async () => {
    const items = await cartStore.getCart();
    // Count specific item quantity
    const item = items.find(i => i.productId === id);
    setInCartQuantity(item ? item.quantity : 0);
    
    // Count total items quantity
    const total = items.reduce((acc, curr) => acc + curr.quantity, 0);
    setTotalCartQuantity(total);
  };

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const data = await sandrylaService.getProduct(id as string);
      setProduct(data);
    } catch (error) {
      console.error('Failed to fetch product', error);
      Alert.alert('خطأ', 'فشل تحميل تفاصيل المنتج');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!product) {
      console.warn('Attempted to add to cart but product is null');
      return;
    }
    
    console.log('Adding to cart:', product.name, 'Stock:', product.quantity);
    
    try {
      setAddingToCart(true);
      await cartStore.addToCart({
        productId: product.id,
        name: product.name,
        price: Number(product.price) || 0,
        shippingFee: Number(product.shippingFeeKsa) || 0,
        image: product.images?.[0]?.url || '',
        size: product.size || 'N/A',
        quantity: 1,
        stockQuantity: Number(product.quantity) || 0
      });

      console.log('Product added successfully');
      await checkCartStatus(); // Refresh local count
      
      Alert.alert('تم الإضافة', 'تم إضافة المنتج إلى السلة بنجاح', [
        { text: 'مواصلة التسوق', style: 'cancel' },
        { text: 'الذهاب للسلة', onPress: () => router.push('/shein/sandryla/cart') }
      ]);
    } catch (error: any) {
      console.error('Add to cart failed:', error);
      Alert.alert('خطأ', error.message || 'فشل إضافة المنتج للسلة');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleUpdateQuantity = async (newQty: number) => {
    if (!product) return;
    try {
      if (newQty <= 0) {
        await cartStore.removeFromCart(product.id);
      } else {
        await cartStore.updateQuantity(product.id, newQty);
      }
      await checkCartStatus();
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل تحديث الكمية');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#10B981" />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.errorContainer}>
        <Text>المنتج غير موجود</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={{ height: 40 }} />

      {/* Header Overlay */}
      <View style={styles.headerOverlay}>
        <TouchableOpacity style={styles.overlayButton} onPress={() => router.back()}>
          <Ionicons name="arrow-forward" size={24} color="#374151" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.overlayButton} onPress={() => router.push('/shein/sandryla/cart')}>
          <Ionicons name="cart-outline" size={24} color="#374151" />
          {totalCartQuantity > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{totalCartQuantity}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Image Carousel */}
        <View style={styles.imageSection}>
          <ScrollView 
            horizontal 
            pagingEnabled 
            showsHorizontalScrollIndicator={false}
            onScroll={(e) => {
              const x = e.nativeEvent.contentOffset.x;
              setCurrentImageIndex(Math.round(x / width));
            }}
          >
            {product.images.map((img, index) => (
              <Image key={index} source={{ uri: img.url }} style={styles.heroImage} />
            ))}
          </ScrollView>
          {product.images.length > 1 && (
            <View style={styles.pagination}>
              {product.images.map((_, index) => (
                <View 
                  key={index} 
                  style={[styles.dot, currentImageIndex === index && styles.activeDot]} 
                />
              ))}
            </View>
          )}
        </View>

        {/* Content */}
        <View style={styles.content}>
          <View style={styles.priceSection}>
            <Text style={styles.price}>{product.price} ر.س</Text>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>{product.category}</Text>
            </View>
          </View>

          <Text style={styles.productName}>{product.name}</Text>
          
          <View style={styles.infoRow}>
            {product.size && (
              <View style={styles.infoItem}>
                <Ionicons name="resize-outline" size={18} color="#6B7280" />
                <Text style={styles.infoText}>المقاس: {product.size}</Text>
              </View>
            )}
            <View style={styles.infoItem}>
              <Ionicons name="cube-outline" size={18} color="#6B7280" />
              <Text style={styles.infoText}>متوفر: {product.quantity}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>الوصف</Text>
          <Text style={styles.description}>{product.description || 'لا يوجد وصف متاح لهذا المنتج.'}</Text>

          <View style={styles.divider} />

          {/* Shipping Info */}
          <View style={styles.shippingBox}>
            <Ionicons name="airplane-outline" size={24} color="#10B981" />
            <View style={styles.shippingInfo}>
              <Text style={styles.shippingTitle}>رسوم الشحن (إلى السعودية)</Text>
              <Text style={styles.shippingValue}>{product.shippingFeeKsa} ر.س</Text>
            </View>
          </View>

          {product.sheinLink && (
            <TouchableOpacity 
              style={styles.sheinLinkButton}
              onPress={() => Linking.openURL(product.sheinLink!)}
            >
              <MaterialCommunityIcons name="link-variant" size={20} color="#374151" />
              <Text style={styles.sheinLinkText}>مشاهدة المنتج في شي إن</Text>
            </TouchableOpacity>
          )}

          <View style={{ height: 120 }} />
        </View>
      </ScrollView>

      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.totalSection}>
          <Text style={styles.totalLabel}>السعر النهائي</Text>
          <Text style={styles.totalValue}>{product.price + product.shippingFeeKsa} ر.س</Text>
        </View>
        {inCartQuantity > 0 ? (
          <View style={styles.quantitySelector}>
            <TouchableOpacity 
              style={styles.quantityBtn}
              onPress={() => handleUpdateQuantity(inCartQuantity + 1)}
            >
              <Ionicons name="add" size={20} color="#10B981" />
            </TouchableOpacity>
            <Text style={styles.quantityValue}>{inCartQuantity}</Text>
            <TouchableOpacity 
              style={styles.quantityBtn}
              onPress={() => handleUpdateQuantity(inCartQuantity - 1)}
            >
              <Ionicons name="remove" size={20} color="#10B981" />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity 
            style={styles.addToCartButton}
            onPress={handleAddToCart}
            disabled={addingToCart || product.quantity === 0}
          >
            {addingToCart ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Text style={styles.addToCartText}>
                  {product.quantity > 0 ? 'إضافة للسلة' : 'نفذت الكمية'}
                </Text>
                <Ionicons name="add-circle-outline" size={24} color="#fff" />
              </>
            )}
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  headerOverlay: {
    position: 'absolute',
    top: 80,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  overlayButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  cartBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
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
  quantitySelector: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
    padding: 4,
    minWidth: 150,
  },
  quantityBtn: {
    width: 44,
    height: 44,
    backgroundColor: '#fff',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  quantityValue: {
    paddingHorizontal: 20,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },

  imageSection: { width: width, height: width * 1.2 },
  heroImage: { width: width, height: '100%', resizeMode: 'cover' },
  pagination: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255, 255, 255, 0.5)' },
  activeDot: { backgroundColor: '#fff', width: 20 },

  content: { padding: 20, alignItems: 'flex-end' },
  priceSection: { flexDirection: 'row-reverse', justifyContent: 'space-between', width: '100%', alignItems: 'center', marginBottom: 12 },
  price: { fontSize: 28, fontWeight: 'bold', color: '#10B981' },
  statusBadge: { backgroundColor: '#ECFDF5', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  statusText: { color: '#059669', fontSize: 13, fontWeight: 'bold' },
  
  productName: { fontSize: 20, fontWeight: 'bold', color: '#111827', textAlign: 'right', marginBottom: 16 },
  
  infoRow: { flexDirection: 'row-reverse', gap: 20, marginBottom: 20 },
  infoItem: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
  infoText: { fontSize: 14, color: '#6B7280' },
  
  divider: { height: 1, backgroundColor: '#F3F4F6', width: '100%', marginVertical: 20 },
  
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827', marginBottom: 12 },
  description: { fontSize: 15, color: '#4B5563', lineHeight: 24, textAlign: 'right' },
  
  shippingBox: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 16,
    width: '100%',
    gap: 16,
  },
  shippingInfo: { flex: 1, alignItems: 'flex-end' },
  shippingTitle: { fontSize: 14, color: '#374151', marginBottom: 4 },
  shippingValue: { fontSize: 16, fontWeight: 'bold', color: '#10B981' },

  sheinLinkButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingVertical: 12,
    marginTop: 20,
    width: '100%',
    gap: 10,
  },
  sheinLinkText: { fontSize: 14, color: '#374151', fontWeight: '500' },

  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: 20,
    paddingBottom: 34,
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  totalSection: { alignItems: 'flex-end' },
  totalLabel: { fontSize: 12, color: '#6B7280', marginBottom: 4 },
  totalValue: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  
  addToCartButton: {
    backgroundColor: '#10B981',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
    minWidth: 180,
  },
  addToCartText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
