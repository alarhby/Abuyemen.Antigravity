import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  TextInput, 
  SafeAreaView, 
  ActivityIndicator,
  Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { authService, User } from '../../../src/services/auth';
import { souqAlmalahService } from '../../../src/services/souq-almalah';
import { souqAlmalahCartStore as cartStore, CartItem } from './CartStore';

export default function SouqAlmalahCheckoutPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [maxShipping, setMaxShipping] = useState(30);

  // Form State
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    country: 'المملكة العربية السعودية',
    city: '',
    district: '',
    street: '',
    houseNumber: '',
  });
  const [paymentMethod, setPaymentMethod] = useState<'BANK_TRANSFER' | 'CASH_ON_DELIVERY'>('CASH_ON_DELIVERY');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [currentUser, cartItems, settings] = await Promise.all([
        authService.getCurrentUser(),
        cartStore.getCart(),
        souqAlmalahService.getSettings()
      ]);
      
      if (!currentUser) {
        router.push('/signin');
        return;
      }
      
      setUser(currentUser);
      setCart(cartItems);
      if (settings) setMaxShipping(settings.maxShippingFee);
      
      setFormData(prev => ({
        ...prev,
        customerName: currentUser.name,
        customerPhone: currentUser.phone
      }));

      if (cartItems.length === 0) {
        router.push('/shein/souq-almalah');
      }
    } catch (error) {
      console.error('Failed to load data', error);
    } finally {
      setLoading(false);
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

  const handlePlaceOrder = async () => {
    if (!formData.customerName || !formData.customerPhone) {
      Alert.alert('تنبيه', 'يرجى إكمال بيانات التواصل (الاسم ورقم الجوال)');
      return;
    }

    if (!formData.city || !formData.district || !formData.street) {
      Alert.alert('تنبيه', 'بيانات التوصيل إلزامية. يرجى إدخال المدينة، الحي، والشارع لإتمام طلبك.');
      return;
    }

    try {
      setSubmitting(true);
      const { total } = calculateTotal();
      
      const orderData = {
        ...formData,
        houseNumber: formData.houseNumber || '-', // Provide default if empty
        paymentMethod,
        items: cart.map(item => ({
          productId: item.productId,
          quantity: item.quantity
        }))
      };

      if (!user?.id) {
        Alert.alert('خطأ', 'يجب تسجيل الدخول لإتمام الطلب');
        return;
      }
      
      const order = await souqAlmalahService.createOrder(user.id, orderData);
      
      // Clear Cart
      await cartStore.clearCart();
      
      // Navigate to confirmation with order details
      router.push({
        pathname: '/shein/souq-almalah/confirmation',
        params: { 
          orderId: order.id,
          total: order.finalPrice,
          paymentMethod: order.paymentMethod,
          customerName: order.customerName
        }
      });
    } catch (error: any) {
      Alert.alert('خطأ', error.message || 'فشل إتمام الطلب');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <ActivityIndicator size="large" color="#F59E0B" style={{ flex: 1 }} />;

  const { total } = calculateTotal();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-forward" size={24} color="#374151" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>إتمام الطلب</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Customer Info Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>بيانات التواصل</Text>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>الاسم بالكامل <Text style={styles.required}>*</Text></Text>
            <TextInput
              style={styles.input}
              value={formData.customerName}
              onChangeText={(text) => setFormData({ ...formData, customerName: text })}
              textAlign="right"
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>رقم الجوال <Text style={styles.required}>*</Text></Text>
            <TextInput
              style={styles.input}
              value={formData.customerPhone}
              onChangeText={(text) => setFormData({ ...formData, customerPhone: text })}
              keyboardType="phone-pad"
              textAlign="right"
            />
          </View>
        </View>

        {/* Address Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>بيانات التوصيل</Text>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>المدينة <Text style={styles.required}>*</Text></Text>
            <TextInput
              style={styles.input}
              placeholder="مثال: الرياض"
              value={formData.city}
              onChangeText={(text) => setFormData({ ...formData, city: text })}
              textAlign="right"
            />
          </View>
          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>الشارع <Text style={styles.required}>*</Text></Text>
                <TextInput
                style={styles.input}
                placeholder="مثال: شارع الملك فهد"
                value={formData.street}
                onChangeText={(text) => setFormData({ ...formData, street: text })}
                textAlign="right"
                />
            </View>
            <View style={[styles.inputGroup, { flex: 1, marginLeft: 12 }]}>
                <Text style={styles.label}>الحي <Text style={styles.required}>*</Text></Text>
                <TextInput
                style={styles.input}
                placeholder="مثال: حي العليا"
                value={formData.district}
                onChangeText={(text) => setFormData({ ...formData, district: text })}
                textAlign="right"
                />
            </View>
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>رقم المنزل / الشقة (اختياري)</Text>
            <TextInput
              style={styles.input}
              placeholder="مثال: فيلا 12 أو شقة 5"
              value={formData.houseNumber}
              onChangeText={(text) => setFormData({ ...formData, houseNumber: text })}
              textAlign="right"
            />
          </View>
        </View>

        {/* Payment Method Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>طريقة الدفع</Text>
          <TouchableOpacity 
            style={[styles.paymentOption, paymentMethod === 'CASH_ON_DELIVERY' && styles.activePayment]}
            onPress={() => setPaymentMethod('CASH_ON_DELIVERY')}
          >
            <Ionicons 
                name={paymentMethod === 'CASH_ON_DELIVERY' ? "radio-button-on" : "radio-button-off"} 
                size={22} 
                color={paymentMethod === 'CASH_ON_DELIVERY' ? "#F59E0B" : "#D1D5DB"} 
            />
            <View style={styles.paymentInfo}>
                <Text style={styles.paymentTitle}>الدفع عند الاستلام (كاش)</Text>
                <Text style={styles.paymentDesc}>ادفع نقداً عند استلام شحنتك</Text>
            </View>
            <FontAwesome5 name="money-bill-wave" size={20} color="#6B7280" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.paymentOption, paymentMethod === 'BANK_TRANSFER' && styles.activePayment]}
            onPress={() => setPaymentMethod('BANK_TRANSFER')}
          >
            <Ionicons 
                name={paymentMethod === 'BANK_TRANSFER' ? "radio-button-on" : "radio-button-off"} 
                size={22} 
                color={paymentMethod === 'BANK_TRANSFER' ? "#F59E0B" : "#D1D5DB"} 
            />
            <View style={styles.paymentInfo}>
                <Text style={styles.paymentTitle}>تحويل بنكي</Text>
                <Text style={styles.paymentDesc}>سيتم ارسال بيانات الحساب بعد تأكيد الطلب</Text>
            </View>
            <FontAwesome5 name="university" size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      <View style={styles.bottomBar}>
        <View style={styles.totalRow}>
          <Text style={styles.totalValue}>{total} ر.س</Text>
          <Text style={styles.totalLabel}>المجموع الإجمالي</Text>
        </View>
        <TouchableOpacity 
          style={styles.orderButton}
          onPress={handlePlaceOrder}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.orderButtonText}>تأكيد الطلب</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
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
  section: { backgroundColor: '#fff', borderRadius: 20, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: '#F3F4F6' },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#111827', marginBottom: 20, textAlign: 'right' },
  
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 13, color: '#374151', marginBottom: 8, textAlign: 'right', fontWeight: '500' },
  required: { color: '#EF4444' },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 50,
    fontSize: 14,
    color: '#111827',
  },
  row: { flexDirection: 'row-reverse' },

  paymentOption: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    marginBottom: 12,
  },
  activePayment: { borderColor: '#F59E0B', backgroundColor: '#FEF3C7' },
  paymentInfo: { flex: 1, marginRight: 12, alignItems: 'flex-end' },
  paymentTitle: { fontSize: 14, fontWeight: 'bold', color: '#111827', marginBottom: 2 },
  paymentDesc: { fontSize: 11, color: '#6B7280' },

  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: 20,
    paddingBottom: 34,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalRow: { alignItems: 'flex-end' },
  totalLabel: { fontSize: 12, color: '#6B7280' },
  totalValue: { fontSize: 20, fontWeight: 'bold', color: '#F59E0B' },
  orderButton: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 16,
    minWidth: 160,
    alignItems: 'center',
  },
  orderButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
