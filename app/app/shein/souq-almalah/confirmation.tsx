import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  SafeAreaView, 
  Linking,
  ActivityIndicator
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons, FontAwesome } from '@expo/vector-icons';
import { souqAlmalahService, SouqAlmalahSettings } from '../../../src/services/souq-almalah';

export default function SouqAlmalahConfirmationPage() {
  const router = useRouter();
  const { orderId, total, paymentMethod, customerName } = useLocalSearchParams();
  const [settings, setSettings] = useState<SouqAlmalahSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const data = await souqAlmalahService.getSettings();
      setSettings(data);
    } catch (error) {
      console.error('Failed to fetch settings', error);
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
      <View style={styles.content}>
        <View style={styles.successIcon}>
          <Ionicons name="checkmark-circle" size={100} color="#F59E0B" />
        </View>
        
        <Text style={styles.title}>شكراً لك! تم استلام طلبك</Text>
        <Text style={styles.orderNumber}>رقم الطلب: #{(orderId as string).slice(0, 8)}</Text>
        
        <View style={styles.divider} />
        
        <Text style={styles.instruction}>
            يرجى الضغط على الزر أدناه لتأكيد الطلب مع خدمة العملاء عبر الواتساب وإرسال بيانات التحويل (في حال اختيار التحويل البنكي).
        </Text>

        <TouchableOpacity style={styles.whatsappButton} onPress={handleWhatsAppConfirm}>
          <FontAwesome name="whatsapp" size={24} color="#fff" />
          <Text style={styles.whatsappButtonText}>تأكيد عبر الواتساب</Text>
        </TouchableOpacity>

        {paymentMethod === 'BANK_TRANSFER' && settings?.bankName && (
          <View style={styles.bankCard}>
            <Text style={styles.bankTitle}>بيانات التحويل البنكي</Text>
            <View style={styles.bankDetail}>
                <Text style={styles.bankLabel}>البنك:</Text>
                <Text style={styles.bankValue}>{settings.bankName}</Text>
            </View>
            <View style={styles.bankDetail}>
                <Text style={styles.bankLabel}>الآيبان:</Text>
                <Text style={styles.bankValue}>{settings.iban}</Text>
            </View>
            <View style={styles.bankDetail}>
                <Text style={styles.bankLabel}>باسم:</Text>
                <Text style={styles.bankValue}>{settings.accountHolder}</Text>
            </View>
          </View>
        )}

        <TouchableOpacity 
          style={styles.homeButton} 
          onPress={() => router.push('/shein/souq-almalah')}
        >
          <Text style={styles.homeButtonText}>العودة للمتجر</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { flex: 1, alignItems: 'center', padding: 24, justifyContent: 'center' },
  successIcon: { marginBottom: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#111827', marginBottom: 10, textAlign: 'center' },
  orderNumber: { fontSize: 16, color: '#6B7280', marginBottom: 30 },
  divider: { height: 1, backgroundColor: '#F3F4F6', width: '100%', marginBottom: 30 },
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
  },
  homeButtonText: { color: '#F59E0B', fontSize: 16, fontWeight: 'bold' },
});
