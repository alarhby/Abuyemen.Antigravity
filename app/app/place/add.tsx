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

  const handleAdd = async () => {
    if (!url || !url.includes('google.com/maps') && !url.includes('maps.app.goo.gl')) {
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

      await placesService.addPlace(url, user.id);
      Alert.alert('نجح', 'تم إضافة المكان بنجاح وسيتم مراجعته', [
        { text: 'حسناً', onPress: () => router.back() }
      ]);
    } catch (error: any) {
      console.error('Add place error:', error);
      Alert.alert('خطأ', error.message || 'فشل إضافة المكان');
    } finally {
      setLoading(false);
    }
  };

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
              <Ionicons name="arrow-forward" size={24} color="#1F2937" />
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
            <Ionicons name="map-outline" size={48} color="#10B981" />
          </View>
          
          <Text style={styles.title}>أضف نشاطك إلى الدليل</Text>
          <Text style={styles.subtitle}>
            كل ما عليك فعله هو نسخ رابط نشاطك من خرائط جوجل ولصقه هنا وسنقوم بالباقي
          </Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>رابط خرائط جوجل</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="link-outline" size={20} color="#10B981" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="https://maps.google.com/..."
                value={url}
                onChangeText={setUrl}
                autoCapitalize="none"
                autoCorrect={false}
                selectionColor="#10B981"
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
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>تأكيد وإضافة</Text>
            )}
          </TouchableOpacity>

          <View style={styles.infoCard}>
            <Ionicons name="information-circle-outline" size={20} color="#059669" />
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
    backgroundColor: '#fff',
  },
  backButton: {
    padding: 8,
    backgroundColor: '#F3F4F6',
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
    backgroundColor: '#F0FDF4',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    color: '#6B7280',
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
    color: '#374151',
    marginBottom: 8,
    textAlign: 'right',
  },
  inputWrapper: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 16,
    height: 56,
  },
  inputIcon: {
    marginLeft: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
    textAlign: 'left',
  },
  hint: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 8,
    textAlign: 'right',
  },
  button: {
    width: '100%',
    height: 56,
    backgroundColor: '#10B981',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  infoCard: {
    flexDirection: 'row-reverse',
    backgroundColor: '#F0FDF4',
    padding: 16,
    borderRadius: 12,
    marginTop: 40,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  infoText: {
    flex: 1,
    marginRight: 12,
    fontSize: 13,
    color: '#065F46',
    lineHeight: 20,
    textAlign: 'right',
  },
});
