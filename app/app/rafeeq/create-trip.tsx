import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, ActivityIndicator, Alert, Platform, useColorScheme } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import DateTimePicker from '@react-native-community/datetimepicker';
import { StatusBar } from 'expo-status-bar';

import { authService } from '../../src/services/auth';
import { api } from '../../src/services/api';
import { KeyboardAvoidingWrapper } from '../../components/mycomponent/KeyboardAvoidingWrapper';
import { SafeAreaView } from 'react-native-safe-area-context';

const COUNTRIES = ['المملكة العربية السعودية', 'الجمهورية اليمنية'];

const CITIES: Record<string, string[]> = {
  'المملكة العربية السعودية': ['الرياض', 'جدة', 'الدمام', 'مكة المكرمة', 'المدينة المنورة', 'أبها', 'نجران', 'جيزان'],
  'الجمهورية اليمنية': ['صنعاء', 'عدن', 'تعز', 'المكلا', 'إب', 'ذمار', 'الحديدة', 'مأرب', 'سيئون']
};

export default function CreateTrip() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [date, setDate] = useState(new Date());
  const totalSteps = 7;
  const [user, setUser] = useState<any>(null);

  const [formData, setFormData] = useState({
    fromCountry: COUNTRIES[0],
    fromCity: '',
    toCountry: COUNTRIES[1],
    toCity: '',
    date: '',
    time: '08:00',
    seats: 4,
    price: 150,
    notes: ''
  });

  useEffect(() => {
    async function getUser() {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
    }
    getUser();
  }, []);

  const nextStep = () => {
    if (step < totalSteps) setStep(step + 1);
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
    else router.back();
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDate(selectedDate);
      const dateStr = selectedDate.toISOString().split('T')[0];
      setFormData({ ...formData, date: dateStr });
    }
  };

  const onTimeChange = (event: any, selectedTime?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (selectedTime) {
      const hours = selectedTime.getHours().toString().padStart(2, '0');
      const minutes = selectedTime.getMinutes().toString().padStart(2, '0');
      setFormData({ ...formData, time: `${hours}:${minutes}` });
    }
  };

  const handleSubmit = async () => {
    if (!user) {
      Alert.alert('خطأ', 'يجب تسجيل الدخول لنشر رحلة');
      return;
    }
    setIsSubmitting(true);

    try {
      const response = await api.post('/rafeeq/trips', {
        userId: user.id,
        fromCountry: formData.fromCountry,
        fromCity: formData.fromCity,
        toCountry: formData.toCountry,
        toCity: formData.toCity,
        date: formData.date,
        time: formData.time,
        price: formData.price,
        seatsAvailable: formData.seats,
        notes: formData.notes,
        currency: 'SAR',
        status: 'ACTIVE'
      });

      if (response.ok) {
        setStep(8); // Success step
      } else {
        Alert.alert('خطأ', response.data?.message || 'فشل حفظ الرحلة');
      }
    } catch (error: any) {
      console.error("Failed to save trip:", error);
      Alert.alert('خطأ', 'فشل الاتصال بالخادم');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>من أين ستنطلق؟</Text>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>الدولة</Text>
              <View style={styles.row}>
                {COUNTRIES.map(c => (
                  <TouchableOpacity
                    key={c}
                    onPress={() => setFormData({ ...formData, fromCountry: c, fromCity: '' })}
                    style={[styles.countryButton, formData.fromCountry === c && styles.activeButton]}
                  >
                    <Text style={[styles.buttonText, formData.fromCountry === c && styles.activeButtonText]}>{c}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>المدينة</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cityScroll}>
                {CITIES[formData.fromCountry].map(c => (
                  <TouchableOpacity
                    key={c}
                    onPress={() => setFormData({ ...formData, fromCity: c })}
                    style={[styles.cityChip, formData.fromCity === c && styles.activeChip]}
                  >
                    <Text style={[styles.chipText, formData.fromCity === c && styles.activeChipText]}>{c}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
            <TouchableOpacity
              disabled={!formData.fromCity}
              onPress={nextStep}
              style={[styles.mainButton, !formData.fromCity && styles.disabledButton]}
            >
              <Text style={styles.mainButtonText}>استمرار</Text>
            </TouchableOpacity>
          </View>
        );

      case 2:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>إلى أين تريد الذهاب؟</Text>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>الدولة</Text>
              <View style={styles.row}>
                {COUNTRIES.map(c => (
                  <TouchableOpacity
                    key={c}
                    onPress={() => setFormData({ ...formData, toCountry: c, toCity: '' })}
                    style={[styles.countryButton, formData.toCountry === c && styles.activeButton]}
                  >
                    <Text style={[styles.buttonText, formData.toCountry === c && styles.activeButtonText]}>{c}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>المدينة</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cityScroll}>
                {CITIES[formData.toCountry].map(c => (
                  <TouchableOpacity
                    key={c}
                    onPress={() => setFormData({ ...formData, toCity: c })}
                    style={[styles.cityChip, formData.toCity === c && styles.activeChip]}
                  >
                    <Text style={[styles.chipText, formData.toCity === c && styles.activeChipText]}>{c}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
            <TouchableOpacity
              disabled={!formData.toCity}
              onPress={nextStep}
              style={[styles.mainButton, !formData.toCity && styles.disabledButton]}
            >
              <Text style={styles.mainButtonText}>استمرار</Text>
            </TouchableOpacity>
          </View>
        );

      case 3:
        const isWeb = Platform.OS === 'web';
        const displayDate = formData.date 
          ? new Date(formData.date).toLocaleDateString('ar-SA', { month: 'long', day: 'numeric', year: 'numeric' })
          : 'اختر التاريخ';
        
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>متى ستسافر؟</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>التاريخ</Text>
              <View style={styles.inputWrapper}>
                <Ionicons 
                  name="calendar-outline" 
                  size={18} 
                  color={isDark ? '#006945' : '#0050D4'} 
                  style={{ marginLeft: 10 }}
                />
                {isWeb ? (
                  <TextInput
                    style={[styles.input, { flex: 1, textAlign: 'right', minHeight: 45 }]}
                    // @ts-ignore - Web only
                    type="date"
                    value={formData.date}
                    onChangeText={(text) => {
                      setFormData({ ...formData, date: text });
                      if (text) setDate(new Date(text));
                    }}
                  />
                ) : (
                  <TouchableOpacity 
                    style={{ flex: 1, paddingVertical: 12 }} 
                    onPress={() => setShowDatePicker(true)}
                  >
                    <Text style={[styles.eventDateText, { fontSize: 16, color: isDark ? '#fff' : '#203044', textAlign: 'right' }]}>
                      {displayDate}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
              
              {!isWeb && showDatePicker && (
                <DateTimePicker
                  value={date}
                  mode="date"
                  display="default"
                  minimumDate={new Date()}
                  onChange={(e, d) => {
                    setShowDatePicker(Platform.OS === 'ios');
                    if (d) onDateChange(e, d);
                  }}
                />
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>الوقت</Text>
              <View style={styles.inputWrapper}>
                <Ionicons 
                  name="time-outline" 
                  size={18} 
                  color={isDark ? '#006945' : '#0050D4'} 
                  style={{ marginLeft: 10 }}
                />
                {isWeb ? (
                  <TextInput
                    style={[styles.input, { flex: 1, textAlign: 'right', minHeight: 45 }]}
                    // @ts-ignore - Web only
                    type="time"
                    value={formData.time}
                    onChangeText={(text) => setFormData({ ...formData, time: text })}
                  />
                ) : (
                  <TouchableOpacity 
                    style={{ flex: 1, paddingVertical: 12 }} 
                    onPress={() => setShowTimePicker(true)}
                  >
                    <Text style={[styles.eventDateText, { fontSize: 16, color: isDark ? '#fff' : '#203044', textAlign: 'right' }]}>
                      {formData.time || 'اختر الوقت'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
              
              {!isWeb && showTimePicker && (
                <DateTimePicker
                  value={date}
                  mode="time"
                  is24Hour={true}
                  display="default"
                  onChange={(e, d) => {
                    setShowTimePicker(Platform.OS === 'ios');
                    if (d) onTimeChange(e, d);
                  }}
                />
              )}
            </View>

            <TouchableOpacity
              disabled={!formData.date}
              onPress={nextStep}
              style={[styles.mainButton, !formData.date && styles.disabledButton]}
            >
              <Text style={styles.mainButtonText}>استمرار</Text>
            </TouchableOpacity>
          </View>
        );

      case 4:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>كم عدد الركاب؟</Text>
            <View style={styles.counterContainer}>
              <TouchableOpacity
                onPress={() => setFormData({ ...formData, seats: Math.max(1, formData.seats - 1) })}
                style={styles.counterBtn}
              >
                <Ionicons name="remove" size={32} color="#0050D4" />
              </TouchableOpacity>
              <Text style={styles.counterText}>{formData.seats}</Text>
              <TouchableOpacity
                onPress={() => setFormData({ ...formData, seats: Math.min(8, formData.seats + 1) })}
                style={styles.counterBtn}
              >
                <Ionicons name="add" size={32} color="#0050D4" />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              onPress={nextStep}
              style={styles.mainButton}
            >
              <Text style={styles.mainButtonText}>استمرار</Text>
            </TouchableOpacity>
          </View>
        );

      case 5:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>حدد سعر المقعد الواحد</Text>
            <View style={styles.priceInputWrapper}>
              <TextInput
                keyboardType="numeric"
                style={styles.priceInput}
                value={String(formData.price)}
                onChangeText={(text) => setFormData({ ...formData, price: parseInt(text) || 0 })}
              />
              <Text style={styles.currencyTag}>ر.س</Text>
            </View>
            <View style={styles.infoBox}>
              <Ionicons name="checkmark-circle" size={24} color="#006945" />
              <Text style={styles.infoText}>سعر رائع! ستجد ركاباً بسرعة بهذا السعر.</Text>
            </View>
            <TouchableOpacity
              onPress={nextStep}
              style={styles.mainButton}
            >
              <Text style={styles.mainButtonText}>استمرار</Text>
            </TouchableOpacity>
          </View>
        );

      case 6:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>هل تريد إضافة تفاصيل أخرى؟</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                multiline
                numberOfLines={6}
                style={[styles.input, { height: 150, textAlignVertical: 'top' }]}
                placeholder="مثال: التدخين ممنوع، يوجد مكان للحقائب الكبيرة..."
                value={formData.notes}
                onChangeText={(text) => setFormData({ ...formData, notes: text })}
              />
            </View>
            <TouchableOpacity
              onPress={nextStep}
              style={styles.mainButton}
            >
              <Text style={styles.mainButtonText}>استمرار</Text>
            </TouchableOpacity>
          </View>
        );

      case 7:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>راجع رحلتك قبل النشر</Text>
            <View style={styles.reviewCard}>
              <View style={styles.routeBox}>
                <View style={styles.routeVisual}>
                  <View style={styles.dot} />
                  <View style={styles.line} />
                  <View style={[styles.dot, { backgroundColor: '#fff', borderWidth: 2, borderColor: '#0050D4' }]} />
                </View>
                <View style={styles.routeDetails}>
                  <Text style={styles.confirmCity}>{formData.fromCity}</Text>
                  <Text style={[styles.confirmCity, { marginTop: 25 }]}>{formData.toCity}</Text>
                </View>
              </View>
              
              <View style={styles.detailsDivider} />
              
              <View style={styles.summaryGrid}>
                <View style={styles.summaryItem}>
                  <Ionicons name="calendar-outline" size={16} color="#4D5D73" />
                  <Text style={styles.summaryText}>{formData.date}</Text>
                </View>
                <View style={styles.summaryItem}>
                  <Ionicons name="time-outline" size={16} color="#4D5D73" />
                  <Text style={styles.summaryText}>{formData.time}</Text>
                </View>
                <View style={styles.summaryItem}>
                  <Ionicons name="people-outline" size={16} color="#4D5D73" />
                  <Text style={styles.summaryText}>{formData.seats} مقاعد</Text>
                </View>
                <View style={styles.summaryItem}>
                   <Text style={[styles.summaryText, { color: '#0050D4', fontWeight: '900' }]}>{formData.price} ر.س</Text>
                </View>
              </View>
            </View>
            <TouchableOpacity
              onPress={handleSubmit}
              disabled={isSubmitting}
              style={[styles.mainButton, { backgroundColor: '#0050D4', shadowColor: '#0050D4', flexDirection: 'row', gap: 10 }]}
            >
              {isSubmitting && <ActivityIndicator color="#fff" />}
              <Text style={styles.mainButtonText}>{isSubmitting ? 'جاري النشر...' : 'نشر الرحلة الآن'}</Text>
            </TouchableOpacity>
          </View>
        );

      case 8:
        return (
          <View style={styles.successContainer}>
            <LinearGradient colors={['#E6FFF5', '#fff']} style={styles.successBg} />
            <View style={styles.successIconBox}>
                <Ionicons name="checkmark-circle" size={80} color="#006945" />
            </View>
            <Text style={styles.successTitle}>تم النشر بنجاح!</Text>
            <Text style={styles.successDesc}>رحلتك الآن متاحة لآلاف المسافرين.</Text>
            
            <TouchableOpacity 
                style={styles.mainButton} 
                onPress={() => router.push('/rafeeq')}
            >
                <Text style={styles.mainButtonText}>العودة للرئيسية</Text>
            </TouchableOpacity>
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingWrapper>
        <StatusBar style="dark" />
        <View style={{ height: 40 }} />
  
        {/* ProgressBar */}
        {step < 8 && (
          <View style={styles.header}>
            <TouchableOpacity onPress={prevStep} style={styles.backBtn}>
              <Ionicons name="arrow-forward" size={24} color="#203044" />
            </TouchableOpacity>
            <View style={styles.progressContainer}>
              <View style={[styles.progressBar, { width: `${(step / totalSteps) * 100}%` }]} />
            </View>
            <Text style={styles.stepCounter}>{step}/{totalSteps}</Text>
          </View>
        )}
  
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {renderStep()}
        </ScrollView>
      </KeyboardAvoidingWrapper>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6FF' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 20, gap: 15 },
  backBtn: { padding: 8, backgroundColor: '#EAF1FF', borderRadius: 20 },
  progressContainer: { flex: 1, height: 8, backgroundColor: '#EAF1FF', borderRadius: 4, overflow: 'hidden' },
  progressBar: { height: '100%', backgroundColor: '#0050D4' },
  stepCounter: { fontSize: 12, fontWeight: 'bold', color: '#68788F' },
  
  scrollContent: { padding: 20, flexGrow: 1 },
  stepContainer: { flex: 1, gap: 30 },
  stepTitle: { fontSize: 24, fontWeight: '900', color: '#203044', textAlign: 'right' },
  
  inputGroup: { gap: 12 },
  label: { fontSize: 14, color: '#4D5D73', fontWeight: 'bold', textAlign: 'right' },
  row: { flexDirection: 'row', gap: 10 },
  countryButton: { flex: 1, padding: 15, borderRadius: 15, borderWidth: 1, borderColor: '#C9DEFF', alignItems: 'center' },
  activeButton: { borderColor: '#0050D4', backgroundColor: '#EAF1FF' },
  buttonText: { fontSize: 14, color: '#4D5D73', fontWeight: 'bold' },
  activeButtonText: { color: '#0050D4' },
  
  cityScroll: { flexDirection: 'row' },
  cityChip: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 25, borderWidth: 1, borderColor: '#C9DEFF', marginLeft: 10, backgroundColor: '#fff' },
  activeChip: { backgroundColor: '#0050D4', borderColor: '#0050D4' },
  chipText: { fontSize: 14, fontWeight: 'bold', color: '#4D5D73' },
  activeChipText: { color: '#fff' },
  
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F4F6FF', borderRadius: 15, paddingHorizontal: 15, borderWidth: 1, borderColor: '#EAF1FF' },
  inputIcon: { marginLeft: 10 },
  input: { flex: 1, paddingVertical: 15, fontSize: 16, fontWeight: 'bold', color: '#203044', textAlign: 'right' },
  
  mainButton: { backgroundColor: '#203044', padding: 20, borderRadius: 20, alignItems: 'center', marginTop: 'auto', shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
  disabledButton: { opacity: 0.5 },
  mainButtonText: { color: '#fff', fontSize: 18, fontWeight: '900' },
  
  counterContainer: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', backgroundColor: '#F4F6FF', padding: 30, borderRadius: 30 },
  counterBtn: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#C9DEFF' },
  counterText: { fontSize: 40, fontWeight: '900', color: '#203044' },
  
  priceInputWrapper: { position: 'relative', alignItems: 'center' },
  priceInput: { fontSize: 60, fontWeight: '900', color: '#203044', backgroundColor: '#F4F6FF', width: '100%', borderRadius: 30, padding: 40, textAlign: 'center' },
  currencyTag: { position: 'absolute', right: 30, top: 20, fontSize: 20, fontWeight: 'bold', color: '#68788F' },
  infoBox: { flexDirection: 'row', backgroundColor: '#E6FFF5', padding: 15, borderRadius: 15, gap: 10, alignItems: 'center' },
  infoText: { color: '#005C3C', fontWeight: 'bold', fontSize: 13 },
  
  reviewCard: { backgroundColor: '#fff', borderRadius: 25, padding: 20, borderWidth: 2, borderColor: '#EAF1FF', gap: 20 },
  routeBox: { flexDirection: 'row', gap: 20 },
  routeVisual: { alignItems: 'center', width: 20 },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#0050D4' },
  line: { width: 2, height: 40, backgroundColor: '#C9DEFF' },
  routeDetails: { flex: 1 },
  confirmCity: { fontSize: 18, fontWeight: '900', color: '#203044', textAlign: 'right' },
  detailsDivider: { height: 1, backgroundColor: '#EAF1FF' },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  summaryItem: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#F4F6FF', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
  summaryText: { fontSize: 13, fontWeight: 'bold', color: '#4D5D73' },
  
  successContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20, minHeight: 400 },
  successBg: { ...StyleSheet.absoluteFillObject },
  successIconBox: { width: 120, height: 120, backgroundColor: '#fff', borderRadius: 60, justifyContent: 'center', alignItems: 'center', shadowOpacity: 0.1, shadowRadius: 20, elevation: 10 },
  successTitle: { fontSize: 28, fontWeight: '900', color: '#203044' },
  successDesc: { fontSize: 16, color: '#4D5D73', textAlign: 'center', fontWeight: 'bold' },
  dummyInput: { flex: 1, paddingVertical: 15, fontSize: 16, fontWeight: 'bold', color: '#203044', textAlign: 'right' },
  eventDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  eventDateText: {
    fontWeight: 'bold',
  }
});
