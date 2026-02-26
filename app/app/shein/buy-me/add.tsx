
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, Alert, SafeAreaView, Platform } from 'react-native';
import { KeyboardAvoidingWrapper } from '../../../components/mycomponent/KeyboardAvoidingWrapper';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { authService } from '../../../src/services/auth';
import { sheinService } from '../../../src/services/shein';
import { StatusBar } from 'expo-status-bar';
import { theme } from '../../../theme';


export default function AddSheinOrderPage() {
  const router = useRouter();
  const [cartLink, setCartLink] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleAddOrder = async () => {
    console.log('--- Order Submission Start ---');
    if (!cartLink || cartLink.trim() === '') {
        if (Platform.OS === 'web') alert('خطأ: يرجى إدخال رابط السلة');
        else Alert.alert('خطأ', 'يرجى إدخال رابط السلة');
        return;
    }
    
    setSubmitting(true);
    try {
      const user = await authService.getCurrentUser();
      if (!user) {
          if (Platform.OS === 'web') {
              alert('يجب تسجيل الدخول أولاً لإضافة طلب');
              router.push('/signin');
          } else {
              Alert.alert('تنبيه', 'يجب تسجيل الدخول أولاً لإضافة طلب', [
                { text: 'تسجيل الدخول', onPress: () => router.push('/signin') },
                { text: 'إلغاء', style: 'cancel' }
              ]);
          }
          setSubmitting(false);
          return;
      }
      
      const result = await sheinService.createOrder(user.id, cartLink, description || '', user.name, user.phone);
      
      if (Platform.OS === 'web') {
          alert('تم إضافة طلبك بنجاح!');
          router.push('/shein/buy-me');
      } else {
          Alert.alert('تم بنجاح', 'تم إضافة طلبك بنجاح، سيقوم المسؤول بمراجعته وتحديد السعر.', [
              { text: 'حسناً', onPress: () => router.push('/shein/buy-me') }
          ]);
      }
    } catch (error) {
      console.error('Error:', error);
      const msg = error instanceof Error ? error.message : 'Unknown error';
      if (Platform.OS === 'web') alert('خطأ: ' + msg);
      else Alert.alert('خطأ في النظام', msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <KeyboardAvoidingWrapper>
        <View style={{ height: 40 }} />

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="chevron-forward" size={28} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>إضافة سلة جديدة</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.mainTitle}>خطوات إضافة السلة</Text>
          <Text style={styles.subtitle}>اتبع الخطوات البسيطة التالية لجلب منتجاتك من تطبيق التسوق</Text>

          {/* Steps */}
          <View style={styles.stepCard}>
             <View style={styles.stepIconContainer}>
                 <MaterialCommunityIcons name="storefront-outline" size={24} color="#10B981" />
             </View>
             <View style={styles.stepTextContainer}>
                 <Text style={styles.stepTitle}>افتح تطبيق التسوق</Text>
                 <Text style={styles.stepDesc}>اذهب إلى سلة التسوق الخاصة بك في التطبيق</Text>
             </View>
          </View>

          <View style={styles.stepCard}>
             <View style={styles.stepIconContainer}>
                 <Feather name="share" size={24} color="#10B981" />
             </View>
             <View style={styles.stepTextContainer}>
                 <Text style={styles.stepTitle}>شارك السلة</Text>
                 <Text style={styles.stepDesc}>اضغط على أيقونة المشاركة في الزاوية العلوية</Text>
             </View>
          </View>

          <View style={styles.stepCard}>
             <View style={styles.stepIconContainer}>
                 <Ionicons name="copy-outline" size={24} color="#10B981" />
             </View>
             <View style={styles.stepTextContainer}>
                 <Text style={styles.stepTitle}>انسخ الرابط</Text>
                 <Text style={styles.stepDesc}>اختر "نسخ الرابط" من قائمة الخيارات</Text>
             </View>
          </View>

          {/* Form */}
          <View style={styles.formSection}>
              <View style={styles.inputHeader}>
                  <View style={styles.optionalBadge}>
                      <Text style={styles.optionalText}>اختياري</Text>
                  </View>
                  <Text style={styles.inputLabel}>وصف السلة</Text>
              </View>
              <TextInput 
                  style={styles.textArea}
                  placeholder="مثلاً: ملابس أطفال للعيد أو مجموعة إكسسوارات"
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={2}
                  textAlign="right"
              />

              <View style={styles.inputHeader}>
                  <View style={[styles.optionalBadge, { backgroundColor: '#FEE2E2' }]}>
                      <Text style={[styles.optionalText, { color: '#EF4444' }]}>مطلوب</Text>
                  </View>
                  <Text style={styles.inputLabel}>رابط مشاركة سلة شي إن</Text>
              </View>
              <TextInput 
                  style={styles.textArea}
                  placeholder="الصق الرابط هنا (مثال: https://shein.top/...)"
                  value={cartLink}
                  onChangeText={setCartLink}
                  autoCapitalize="none"
                  numberOfLines={2}
                  textAlign="right"
              />

              <TouchableOpacity 
                  style={styles.submitButton} 
                  onPress={handleAddOrder}
                  disabled={submitting}
              >
                  {submitting ? (
                      <ActivityIndicator color="#fff" />
                  ) : (
                      <>
                          <Ionicons name="send" size={20} color="#fff" style={{ marginLeft: 8 }} />
                          <Text style={styles.submitButtonText}>إرسال الطلب للمراجعة</Text>
                      </>
                  )}
              </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingWrapper>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 60,
    backgroundColor: '#F9FAFB',
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#000' },
  backButton: { padding: 4 },
  content: { padding: 20 },
  mainTitle: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 8, color: '#111827' },
  subtitle: { textAlign: 'center', color: '#6B7280', fontSize: 14, marginBottom: 30, paddingHorizontal: 20 },
  
  stepCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.02,
    shadowRadius: 5,
    elevation: 1,
  },
  stepIconContainer: {
    width: 48,
    height: 48,
    backgroundColor: '#ECFDF5',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 16,
  },
  stepTextContainer: { flex: 1, alignItems: 'flex-end' },
  stepTitle: { fontSize: 16, fontWeight: 'bold', color: '#111827', marginBottom: 4 },
  stepDesc: { fontSize: 12, color: '#6B7280' },

  formSection: { marginTop: 24 },
  inputHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  optionalBadge: { backgroundColor: '#E0F2FE', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  optionalText: { fontSize: 10, color: '#0369A1', fontWeight: '600' },
  inputLabel: { fontSize: 15, fontWeight: 'bold', color: '#111827' },
  
  textArea: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
    textAlign: 'right',
    height: 100,
    marginBottom: 24,
    fontSize: 14,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
    textAlign: 'right',
    marginBottom: 24,
    fontSize: 14,
  },
  submitButton: {
    backgroundColor: '#10B981',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#10B981',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  submitButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

  footerBanner: {
    marginTop: 40,
    backgroundColor: '#D1FAE5',
    paddingVertical: 20,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderStyle: 'dashed',
  },
  safeIcon: {
      width: 32,
      height: 32,
      backgroundColor: '#fff',
      borderRadius: 16,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 8,
  },
  footerBannerText: { fontSize: 12, fontWeight: 'bold', color: '#065F46', letterSpacing: 1 },
});
