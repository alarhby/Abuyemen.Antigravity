import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  SafeAreaView, 
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
  Platform
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons, FontAwesome } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

import * as ImagePicker from 'expo-image-picker';
import { sandrylaService, SandrylaSettings } from '../../../src/services/sandryla';
import { mueaqibService } from '../../../src/services/mueaqib';

export default function SandrylaPaymentProofPage() {
  const router = useRouter();
  const { orderId, total } = useLocalSearchParams();
  const [settings, setSettings] = useState<SandrylaSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [image, setImage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const data = await sandrylaService.getSettings();
      setSettings(data);
    } catch (error) {
      console.error('Failed to fetch settings', error);
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('عذراً', 'نحتاج لإذن الوصول لصورك لرفع الإثبات');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const [statusText, setStatusText] = useState('');

  const handleSubmit = async () => {
    if (!image) {
      Alert.alert('تنبيه', 'يرجى اختيار صورة إثبات الدفع أولاً');
      return;
    }

    setSubmitting(true);
    setStatusText('جاري رفع صورة الإيصال...');
    try {
      // 1. Upload image
      let fileExt = 'jpg';
      const lowercaseImage = image.toLowerCase();
      if (lowercaseImage.endsWith('.png') || image.includes('image/png')) fileExt = 'png';
      else if (lowercaseImage.endsWith('.gif') || image.includes('image/gif')) fileExt = 'gif';
      else if (lowercaseImage.endsWith('.webp') || image.includes('image/webp')) fileExt = 'webp';
      
      const fileName = `payment_proof_${String(orderId || 'order').slice(0, 8)}_${Date.now()}.${fileExt}`;
      
      const imageUrl = await mueaqibService.uploadFile({
        uri: image,
        name: fileName,
        type: fileExt === 'jpg' ? 'image/jpeg' : `image/${fileExt}`
      });

      // 2. Update order in backend
      setStatusText('جاري تحديث حالة الطلب...');
      await sandrylaService.uploadPaymentProof(orderId as string, imageUrl);

      setStatusText('تم الرفع بنجاح!');
      Alert.alert('تم بنجاح', 'تم إرسال إثبات الدفع بنجاح، سيتم مراجعة طلبك وتأكيده قريباً', [
        { 
          text: 'حسناً', 
          onPress: () => router.replace('/shein/sandryla/my-orders') 
        }
      ]);
      
      // Fallback for platforms where Alert doesn't block or has no callback
      if (Platform.OS === 'web') {
        setTimeout(() => {
          router.replace('/shein/sandryla/my-orders');
        }, 1500);
      }
    } catch (error) {
      console.error('Failed to submit payment proof', error);
      Alert.alert('خطأ', 'فشل إرسال إثبات الدفع، يرجى المحاولة مرة أخرى');
      setStatusText('');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <ActivityIndicator size="large" color="#10B981" style={{ flex: 1 }} />;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={{ height: 40 }} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-forward" size={24} color="#374151" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>إثبات الدفع</Text>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.orderInfo}>
          <Text style={styles.orderLabel}>رقم الطلب:</Text>
          <Text style={styles.orderValue}>#{String(orderId || '').slice(0, 8)}</Text>
        </View>
        <View style={styles.orderInfo}>
          <Text style={styles.orderLabel}>المبلغ المطلوب:</Text>
          <Text style={styles.orderAmount}>{total || '0'} ر.س</Text>
        </View>
        <View style={styles.divider} />
        {settings?.bankName ? (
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
        <Text style={styles.instruction}>يرجى إرفاق صورة من إيصال التحويل البنكي</Text>
        <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
          {image ? (
            <Image source={{ uri: image }} style={styles.previewImage} />
          ) : (
            <View style={styles.placeholder}>
              <Ionicons name="camera" size={48} color="#9CA3AF" />
              <Text style={styles.placeholderText}>اضغط هنا لاختيار الصورة</Text>
            </View>
          )}
        </TouchableOpacity>
        {submitting && statusText ? (
          <Text style={styles.statusText}>{statusText}</Text>
        ) : null}

        <TouchableOpacity 
          style={[styles.submitButton, (!image || submitting) && styles.submitButtonDisabled]} 
          onPress={handleSubmit}
          disabled={!image || submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 12 }}>
              <Ionicons name="cloud-upload" size={24} color="#fff" />
              <Text style={styles.submitButtonText}>إرسال الإثبات</Text>
            </View>
          )}
        </TouchableOpacity>
      </ScrollView>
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
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  backButton: { padding: 8 },
  
  scrollContent: { padding: 24 },
  orderInfo: { flexDirection: 'row-reverse', justifyContent: 'space-between', marginBottom: 12 },
  orderLabel: { fontSize: 16, color: '#6B7280' },
  orderValue: { fontSize: 16, fontWeight: 'bold', color: '#111827' },
  orderAmount: { fontSize: 20, fontWeight: 'bold', color: '#10B981' },
  
  divider: { height: 1, backgroundColor: '#F3F4F6', width: '100%', marginVertical: 20 },
  
  bankCard: {
    backgroundColor: '#F9FAFB',
    padding: 20,
    borderRadius: 16,
    width: '100%',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  bankTitle: { fontSize: 16, fontWeight: 'bold', color: '#111827', marginBottom: 16, textAlign: 'right' },
  bankDetail: { flexDirection: 'row-reverse', justifyContent: 'space-between', marginBottom: 12 },
  bankLabel: { fontSize: 14, color: '#6B7280' },
  bankValue: { fontSize: 14, fontWeight: 'bold', color: '#111827', textAlign: 'left' },
  
  instruction: { fontSize: 15, color: '#4B5563', textAlign: 'right', marginBottom: 16 },
  
  imagePicker: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    marginBottom: 30,
  },
  previewImage: { width: '100%', height: '100%' },
  placeholder: { alignItems: 'center' },
  placeholderText: { marginTop: 12, color: '#9CA3AF', fontSize: 14 },
  
  submitButton: {
    backgroundColor: '#10B981',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 12,
  },
  submitButtonDisabled: { backgroundColor: '#D1D5DB' },
  submitButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  statusText: { 
    textAlign: 'center', 
    color: '#10B981', 
    fontSize: 14, 
    fontWeight: '600',
    marginBottom: 10 
  },
});
