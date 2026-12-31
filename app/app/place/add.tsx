import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView 
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { placesService } from '../../src/services/places';
import { authService } from '../../src/services/auth';
import { StatusBar } from 'expo-status-bar';

export default function AddPlaceScreen() {
  const router = useRouter();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [addedPlaceName, setAddedPlaceName] = useState('');

  const handleAdd = async () => {
    if (!url || (!url.includes('google.com/maps') && !url.includes('maps.app.goo.gl'))) {
      Alert.alert('خطأ', 'يرجى إدخال رابط خرائط جوجل صحيح');
      return;
    }

    setLoading(true);
    try {
      const user = await authService.getCurrentUser();
      if (!user) {
        router.push('/signin');
        return;
      }

      const result = await placesService.addPlace(url, user.id);
      const placeName = result?.name || 'النشاط التجاري';
      setAddedPlaceName(placeName);
      setSuccess(true);

      // Show alert for native platforms
      if (Platform.OS !== 'web') {
        Alert.alert('✅ تم بنجاح', `تم إضافة "${placeName}" إلى الدليل بنجاح!`, [
          { text: 'عرض الدليل', onPress: () => router.replace('/place') }
        ]);
      }

      // Auto-redirect after 2.5 seconds (works on all platforms including web)
      setTimeout(() => {
        router.replace('/place');
      }, 2500);
    } catch (error: any) {
      console.error('Add place error:', error);
      Alert.alert('خطأ', error.message || 'فشل إضافة المكان');
    } finally {
      setLoading(false);
    }
  };

  // Success overlay
  if (success) {
    return (
      <View style={styles.container}>
        <StatusBar style="dark" />
        <Stack.Screen 
          options={{ 
            title: 'إضافة نشاط تجاري',
            headerTitleAlign: 'center',
            headerStyle: { backgroundColor: '#fff' },
            headerShadowVisible: false,
            headerLeft: () => null,
          }} 
        />
        <View style={styles.successContainer}>
          <View style={styles.successIconCircle}>
            <Ionicons name="checkmark-circle" size={80} color="#006945" />
          </View>
          <Text style={styles.successTitle}>تم بنجاح! 🎉</Text>
          <Text style={styles.successMessage}>
            تم إضافة "{addedPlaceName}" إلى الدليل بنجاح
          </Text>
          <Text style={styles.successSubtext}>
            جاري التحويل إلى صفحة الدليل...
          </Text>
          <TouchableOpacity 
            style={styles.successButton} 
            onPress={() => router.replace('/place')}
          >
            <Text style={styles.successButtonText}>عرض الدليل الآن</Text>
            <Ionicons name="arrow-back" size={20} color="#fff" style={{ marginRight: 8 }} />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <Stack.Screen 
        options={{ 
          title: 'إضافة نشاط تجاري',
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: '#fff' },
          headerShadowVisible: false,
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Ionicons name="arrow-forward" size={24} color="#203044" />
            </TouchableOpacity>
          ),
        }} 
      />

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.iconCircle}>
            <Ionicons name="map-outline" size={48} color="#006945" />
          </View>
          
          <Text style={styles.title}>أضف نشاطك إلى الدليل</Text>
          <Text style={styles.subtitle}>
            كل ما عليك فعله هو نسخ رابط نشاطك من خرائط جوجل ولصقه هنا وسنقوم بالباقي
          </Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>رابط خرائط جوجل</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="link-outline" size={20} color="#006945" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="https://maps.google.com/..."
                value={url}
                onChangeText={setUrl}
                autoCapitalize="none"
                autoCorrect={false}
                selectionColor="#006945"
              />
            </View>
            <Text style={styles.hint}>
              افتح خرائط جوجل {'>'} ابحث عن نشاطك {'>'} مشاركة {'>'} نسخ الرابط
            </Text>
          </View>

          <TouchableOpacity 
            style={[styles.button, loading && styles.buttonDisabled]} 
            onPress={handleAdd}
            disabled={loading}
          >
            {loading ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator color="#fff" />
                <Text style={styles.loadingText}>جاري جلب البيانات من جوجل...</Text>
              </View>
            ) : (
              <Text style={styles.buttonText}>تأكيد وإضافة</Text>
            )}
          </TouchableOpacity>

          <View style={styles.infoCard}>
            <Ionicons name="information-circle-outline" size={20} color="#006945" />
            <Text style={styles.infoText}>
              يتم جلب البيانات تلقائياً (الصور، التقييمات، العنوان) من جوجل لضمان دقة المعلومات وتوفير الوقت عليك.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6FF',
  },
  backButton: {
    padding: 8,
    backgroundColor: '#EAF1FF',
    borderRadius: 20,
  },
  content: {
    padding: 24,
    alignItems: 'center',
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E6FFF5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#203044',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    color: '#4D5D73',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 40,
  },
  inputContainer: {
    width: '100%',
    marginBottom: 32,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#203044',
    marginBottom: 8,
    textAlign: 'right',
  },
  inputWrapper: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#F4F6FF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C9DEFF',
    paddingHorizontal: 16,
    height: 56,
  },
  inputIcon: {
    marginLeft: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#203044',
    textAlign: 'left',
  },
  hint: {
    fontSize: 12,
    color: '#68788F',
    marginTop: 8,
    textAlign: 'right',
  },
  button: {
    width: '100%',
    height: 56,
    backgroundColor: '#006945',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#006945',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  loadingRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  infoCard: {
    flexDirection: 'row-reverse',
    backgroundColor: '#E6FFF5',
    padding: 16,
    borderRadius: 12,
    marginTop: 40,
    borderWidth: 1,
    borderColor: '#C9FFDF',
  },
  infoText: {
    flex: 1,
    marginRight: 12,
    fontSize: 13,
    color: '#005C3C',
    lineHeight: 20,
    textAlign: 'right',
  },
  // Success state styles
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  successIconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#E6FFF5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  successTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#005C3C',
    textAlign: 'center',
    marginBottom: 12,
  },
  successMessage: {
    fontSize: 17,
    color: '#203044',
    textAlign: 'center',
    lineHeight: 26,
    marginBottom: 8,
  },
  successSubtext: {
    fontSize: 14,
    color: '#68788F',
    textAlign: 'center',
    marginBottom: 32,
  },
  successButton: {
    flexDirection: 'row-reverse',
    backgroundColor: '#006945',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#006945',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  successButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
});
