import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  SafeAreaView, 
  Dimensions,
  Alert,
  Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

import { souqAlmalahService } from '../../../src/services/souq-almalah';
import { authService } from '../../../src/services/auth';
import { souqAlmalahCartStore as cartStore, CartItem } from './CartStore';
import { BottomNav } from '../../../components/mycomponent/BottomNav';

export default function SouqAlmalahCartPage() {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [maxShipping, setMaxShipping] = useState(30);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [items, settings] = await Promise.all([
        cartStore.getCart(),
        souqAlmalahService.getSettings()
      ]);
      setCart(items);
      if (settings) setMaxShipping(settings.maxShippingFee);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQuantity = async (productId: string, newQty: number) => {
    const updated = await cartStore.updateQuantity(productId, newQty);
    setCart([...updated]);
  };

  const handleRemove = async (productId: string) => {
    if (Platform.OS === 'web') {
      if (window.confirm('هل تريد حذف هذا المنتج من السلة؟')) {
        const updated = await cartStore.removeFromCart(productId);
        setCart([...updated]);
      }
    } else {
      Alert.alert('حذف المنتج', 'هل تريد حذف هذا المنتج من السلة؟', [
        { text: 'إلغاء', style: 'cancel' },
        { text: 'حذف', style: 'destructive', onPress: async () => {
          const updated = await cartStore.removeFromCart(productId);
          setCart([...updated]);
        }}
      ]);
    }
  };

  const calculateTotal = () => {
    const price = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    let shipping = cart.reduce((sum, item) => sum + (item.shippingFee * item.quantity), 0);
    
    // Apply cap
    if (shipping > maxShipping) {
      shipping = maxShipping;
    }

    return { price, shipping, total: price + shipping };
  };

  const { price, shipping, total } = calculateTotal();

  if (cart.length === 0 && !loading) {
    return (
      <SafeAreaView style={styles.emptyContainer}>
        <StatusBar style="dark" />
        <View style={{ height: 40 }} />

        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-forward" size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>سلة التسوق</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.emptyContent}>
          <Ionicons name="cart-outline" size={100} color="#D1D5DB" />
          <Text style={styles.emptyText}>سلة التسوق فارغة</Text>
          <TouchableOpacity 
            style={styles.browseButton}
            onPress={() => router.push('/shein/souq-almalah')}
          >
            <Text style={styles.browseButtonText}>تصفح المنتجات</Text>
          </TouchableOpacity>
        </View>
        <BottomNav />
      </SafeAreaView>
    );
  }


  const handleCheckout = async () => {
    const isAuth = await authService.isAuthenticated();
    
    if (isAuth) {
      router.push('/shein/souq-almalah/checkout');
      return;
    }

    if (Platform.OS === 'web') {
      if (window.confirm('يجب تسجيل الدخول لإتمام الطلب. هل تريد تسجيل الدخول الآن؟')) {
        router.push('/signin');
      }
    } else {
      Alert.alert(
        'تسجيل الدخول',
        'يجب تسجيل الدخول لإتمام الطلب',
        [
          { text: 'إلغاء', style: 'cancel' },
          { text: 'تسجيل الدخول', onPress: () => router.push('/signin') }
        ]
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={{ height: 40 }} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-forward" size={24} color="#374151" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>سلة التسوق ({cart.length}) منتجات</Text>
        <TouchableOpacity onPress={() => {
          if (Platform.OS === 'web') {
            if (window.confirm('هل أنت متأكد من حذف جميع المنتجات؟')) {
              cartStore.clearCart().then(() => setCart([]));
            }
          } else {
            Alert.alert('تفريغ السلة', 'هل أنت متأكد من حذف جميع المنتجات؟', [
              { text: 'إلغاء', style: 'cancel' },
              { text: 'تفريغ', style: 'destructive', onPress: async () => {
                await cartStore.clearCart();
                setCart([]);
              }}
            ]);
          }
        }}>
          <Ionicons name="trash-outline" size={24} color="#EF4444" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {cart.map((item) => (
          <View key={item.productId} style={styles.cartItem}>
            <Image source={{ uri: item.image }} style={styles.itemImage} />
            <View style={styles.itemInfo}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                <TouchableOpacity onPress={() => handleRemove(item.productId)}>
                  <Ionicons name="trash-outline" size={20} color="#EF4444" />
                </TouchableOpacity>
              </View>
              <Text style={styles.itemSize}>المقاس: {item.size}</Text>
              
              <View style={styles.itemFooter}>
                <View style={styles.quantityContainer}>
                  <TouchableOpacity 
                    style={styles.qtyBtn}
                    onPress={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                  >
                    <Ionicons name="add" size={16} color="#374151" />
                  </TouchableOpacity>
                  <Text style={styles.qtyText}>{item.quantity}</Text>
                  <TouchableOpacity 
                    style={styles.qtyBtn}
                    onPress={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                  >
                    <Ionicons name="remove" size={16} color="#374151" />
                  </TouchableOpacity>
                </View>
                <Text style={styles.itemPrice}>{item.price} ر.س</Text>
              </View>
            </View>
          </View>
        ))}

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>ملخص الطلب</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryValue}>{price} ر.س</Text>
            <Text style={styles.summaryLabel}>المجموع</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryValue}>{shipping} ر.س</Text>
            <Text style={styles.summaryLabel}>إجمالي الشحن</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryRow}>
            <Text style={styles.totalValue}>{total} ر.س</Text>
            <Text style={styles.totalLabel}>الإجمالي النهائي</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity 
          style={styles.checkoutButton}
          onPress={handleCheckout}
        >
          <Text style={styles.checkoutButtonText}>إتمام الطلب</Text>
          <Ionicons name="chevron-back" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
      <BottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  emptyContainer: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 60,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  
  scrollContent: { padding: 16 },
  cartItem: {
    flexDirection: 'row-reverse',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  itemImage: { width: 80, height: 100, borderRadius: 8, backgroundColor: '#F9FAFB' },
  itemInfo: { flex: 1, marginRight: 12, justifyContent: 'space-between' },
  itemHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },
  itemName: { fontSize: 15, fontWeight: 'bold', color: '#111827', flex: 1, textAlign: 'right', marginLeft: 8 },
  itemSize: { fontSize: 12, color: '#6B7280', textAlign: 'right', marginTop: 4 },
  
  itemFooter: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  itemPrice: { fontSize: 16, fontWeight: 'bold', color: '#F59E0B' },
  
  quantityContainer: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 4,
  },
  qtyBtn: { width: 28, height: 28, justifyContent: 'center', alignItems: 'center' },
  qtyText: { paddingHorizontal: 12, fontSize: 14, fontWeight: 'bold', color: '#111827' },

  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  summaryTitle: { fontSize: 16, fontWeight: 'bold', color: '#111827', marginBottom: 16, textAlign: 'right' },
  summaryRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', marginBottom: 12 },
  summaryLabel: { fontSize: 14, color: '#6B7280' },
  summaryValue: { fontSize: 14, color: '#111827', fontWeight: '500' },
  divider: { height: 1, backgroundColor: '#F3F4F6', marginVertical: 12 },
  totalLabel: { fontSize: 16, fontWeight: 'bold', color: '#111827' },
  totalValue: { fontSize: 20, fontWeight: 'bold', color: '#F59E0B' },

  bottomBar: {
    backgroundColor: '#fff',
    padding: 16,
    paddingBottom: 34,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  checkoutButton: {
    backgroundColor: '#F59E0B',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
  },
  checkoutButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },

  emptyContent: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyText: { marginTop: 20, fontSize: 18, color: '#6B7280', fontWeight: '500' },
  browseButton: {
    marginTop: 30,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 12,
  },
  browseButtonText: { color: '#92400E', fontWeight: 'bold', fontSize: 16 },
});
