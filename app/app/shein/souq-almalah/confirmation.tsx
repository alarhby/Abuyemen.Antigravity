import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  SafeAreaView, 
  Linking,
  ActivityIndicator,
  ScrollView,
  Image
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons, FontAwesome } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

import { souqAlmalahService, SouqAlmalahSettings, SouqAlmalahOrder } from '../../../src/services/souq-almalah';

export default function SouqAlmalahConfirmationPage() {
  const router = useRouter();
  const { orderId, total, paymentMethod, customerName } = useLocalSearchParams();
  const [settings, setSettings] = useState<SouqAlmalahSettings | null>(null);
  const [order, setOrder] = useState<SouqAlmalahOrder | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [settingsData, orderData] = await Promise.all([
        souqAlmalahService.getSettings(),
        souqAlmalahService.getOrder(orderId as string)
      ]);
      setSettings(settingsData);
      setOrder(orderData || null);
    } catch (error) {
      console.error('Failed to fetch confirmation data', error);
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsAppConfirm = () => {
    if (!settings) return;
    
    const message = `مرحباً، أود تأكيد طلبي رقم #${(orderId as string).slice(0, 8)}.
الاسم: ${customerName}
الإجمالي: ${total} ر.س
طريقة الدفع: ${paymentMethod === 'BANK_TRANSFER' ? 'تحويل بنكي' : 'دفع عند الاستلام'}`;
    
    const url = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(message)}`;
    Linking.openURL(url);
  };

  if (loading) return <ActivityIndicator size="large" color="#F59E0B" style={{ flex: 1 }} />;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={{ height: 40 }} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark-circle" size={100} color="#F59E0B" />
          </View>
          
          <Text style={styles.title}>شكراً لك! تم استلام طلبك</Text>
          <Text style={styles.orderNumber}>رقم الطلب: #{String(orderId || '').slice(0, 8)}</Text>
          
          <View style={styles.divider} />
          
          {order ? (
            <View style={styles.productsSection}>
              <Text style={styles.productsTitle}>منتجاتك:</Text>
              {order.items.map((item, index) => (
                <TouchableOpacity 
                  key={index} 
                  style={styles.productRow}
                  onPress={() => router.push(`/shein/souq-almalah/details/${item.product.id}`)}
                >
                  <Image source={{ uri: item.product.images?.[0]?.url }} style={styles.productImage} />
                  <View style={styles.productInfo}>
                    <Text style={styles.productName} numberOfLines={1}>{item.product.name}</Text>
                    <Text style={styles.productMeta}>الكمية: {item.quantity} | المقاس: {item.product.size}</Text>
                  </View>
                  <Ionicons name="chevron-back" size={16} color="#D1D5DB" />
                </TouchableOpacity>
              ))}
            </View>
          ) : null}

          <View style={styles.divider} />
          
          <Text style={styles.instruction}>
            يرجى الضغط على الزر أدناه لتأكيد الطلب مع خدمة العملاء عبر الواتساب وإرسال صوره لإثبات الدفع .
          </Text>

          <TouchableOpacity style={styles.whatsappButton} onPress={handleWhatsAppConfirm}>
            <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 12 }}>
              <FontAwesome name="whatsapp" size={24} color="#fff" />
              <Text style={styles.whatsappButtonText}>تأكيد الطلب عبر الواتساب</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.paymentProofButton} 
            onPress={() => router.push({
              pathname: '/shein/souq-almalah/payment-proof',
              params: { orderId: orderId, total: total }
            })}
          >
            <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 12 }}>
              <Ionicons name="card-outline" size={24} color="#fff" />
              <Text style={styles.paymentProofButtonText}>إرفاق إثبات الدفع</Text>
            </View>
          </TouchableOpacity>

          {paymentMethod === 'BANK_TRANSFER' && settings?.bankName ? (
            <View style={styles.bankCard}>
              <Text style={styles.bankTitle}>بيانات التحويل البنكي</Text>
              <View style={styles.bankDetail}>
                  <Text style={styles.bankLabel}>البنك:</Text>
                  <Text style={styles.bankValue}>{settings.bankName}</Text>
              </View>
              <View style={styles.bankDetail}>
                  <Text style={styles.bankLabel}>الآيبان:</Text>
                  <Text style={[styles.bankValue, { color: '#3B82F6' }]}>{settings.iban}</Text>
              </View>
              <View style={styles.bankDetail}>
                  <Text style={styles.bankLabel}>باسم:</Text>
                  <Text style={styles.bankValue}>{settings.accountHolder}</Text>
              </View>
            </View>
          ) : null}

          <TouchableOpacity 
            style={styles.homeButton} 
            onPress={() => router.replace('/shein/souq-almalah')}
          >
            <Text style={styles.homeButtonText}>العودة للمتجر</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { paddingVertical: 20 },
  content: { flex: 1, alignItems: 'center', paddingHorizontal: 24 },
  successIcon: { marginBottom: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#111827', marginBottom: 10, textAlign: 'center' },
  orderNumber: { fontSize: 16, color: '#6B7280', marginBottom: 20 },
  divider: { height: 1, backgroundColor: '#F3F4F6', width: '100%', marginBottom: 20 },
  
  productsSection: { width: '100%', marginBottom: 20 },
  productsTitle: { fontSize: 16, fontWeight: 'bold', color: '#374151', marginBottom: 12, textAlign: 'right' },
  productRow: { 
    flexDirection: 'row-reverse', 
    alignItems: 'center', 
    backgroundColor: '#F9FAFB', 
    padding: 12, 
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#F3F4F6'
  },
  productImage: { width: 50, height: 60, borderRadius: 8, backgroundColor: '#fff' },
  productInfo: { flex: 1, marginRight: 12, alignItems: 'flex-end' },
  productName: { fontSize: 14, fontWeight: 'bold', color: '#374151' },
  productMeta: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },

  instruction: { fontSize: 15, color: '#4B5563', textAlign: 'center', lineHeight: 24, marginBottom: 30 },
  
  whatsappButton: {
    backgroundColor: '#25D366',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 30,
    borderRadius: 16,
    width: '100%',
    gap: 12,
    marginBottom: 20,
  },
  whatsappButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  paymentProofButton: {
    backgroundColor: '#F59E0B',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 30,
    borderRadius: 16,
    width: '100%',
    gap: 12,
    marginBottom: 20,
  },
  paymentProofButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },

  bankCard: {
    backgroundColor: '#F9FAFB',
    padding: 20,
    borderRadius: 16,
    width: '100%',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  bankTitle: { fontSize: 16, fontWeight: 'bold', color: '#111827', marginBottom: 12, textAlign: 'right' },
  bankDetail: { flexDirection: 'row-reverse', justifyContent: 'space-between', marginBottom: 8 },
  bankLabel: { fontSize: 14, color: '#6B7280' },
  bankValue: { fontSize: 14, fontWeight: 'bold', color: '#111827' },

  homeButton: {
    paddingVertical: 12,
    marginTop: 10,
  },
  homeButtonText: { color: '#F59E0B', fontSize: 16, fontWeight: 'bold' },
});
