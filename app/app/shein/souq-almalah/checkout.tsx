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
import { KeyboardAvoidingWrapper } from '../../../components/mycomponent/KeyboardAvoidingWrapper';
import { useRouter } from 'expo-router';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

import { authService, User } from '../../../src/services/auth';
import { souqAlmalahService } from '../../../src/services/souq-almalah';
import { souqAlmalahCartStore as cartStore, CartItem } from './CartStore';
import CityPicker from '../../../src/components/CityPicker';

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

  if (loading) return <ActivityIndicator size="large" color="#904D00" style={{ flex: 1 }} />;

  const { total } = calculateTotal();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <KeyboardAvoidingWrapper>
        <View style={{ height: 40 }} />

        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-forward" size={24} color="#203044" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>إتمام الطلب</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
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
            <CityPicker
              value={formData.city}
              onSelect={(city) => setFormData({ ...formData, city })}
              primaryColor="#904D00"
              label="المدينة"
              required
            />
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
                  color={paymentMethod === 'CASH_ON_DELIVERY' ? "#904D00" : "#C9DEFF"} 
              />
              <View style={styles.paymentInfo}>
                  <Text style={styles.paymentTitle}>الدفع عند الاستلام (كاش)</Text>
                  <Text style={styles.paymentDesc}>ادفع نقداً عند استلام شحنتك</Text>
              </View>
              <FontAwesome5 name="money-bill-wave" size={20} color="#4D5D73" />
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
      </KeyboardAvoidingWrapper>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6FF' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 60,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#EAF1FF',
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#203044' },
  
  scrollContent: { padding: 16 },
  section: { backgroundColor: '#fff', borderRadius: 20, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: '#EAF1FF' },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#203044', marginBottom: 20, textAlign: 'right' },
  
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 13, color: '#203044', marginBottom: 8, textAlign: 'right', fontWeight: '500' },
  required: { color: '#B90035' },
  input: {
    backgroundColor: '#F4F6FF',
    borderWidth: 1,
    borderColor: '#C9DEFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 50,
    fontSize: 14,
    color: '#203044',
  },
  row: { flexDirection: 'row' },

  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EAF1FF',
    marginBottom: 12,
  },
  activePayment: { borderColor: '#904D00', backgroundColor: '#FFDCC3' },
  paymentInfo: { flex: 1, marginRight: 12, alignItems: 'flex-end' },
  paymentTitle: { fontSize: 14, fontWeight: 'bold', color: '#203044', marginBottom: 2 },
  paymentDesc: { fontSize: 11, color: '#4D5D73' },

  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: 20,
    paddingBottom: 34,
    borderTopWidth: 1,
    borderTopColor: '#EAF1FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalRow: { alignItems: 'flex-end' },
  totalLabel: { fontSize: 12, color: '#4D5D73' },
  totalValue: { fontSize: 20, fontWeight: 'bold', color: '#904D00' },
  orderButton: {
    backgroundColor: '#904D00',
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 16,
    minWidth: 160,
    alignItems: 'center',
  },
  orderButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
