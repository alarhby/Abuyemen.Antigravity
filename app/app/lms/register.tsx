import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Switch, ActivityIndicator, Alert, Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/services/api';

export default function LmsRegister() {
  const { courseId, title, price, currency } = useLocalSearchParams();
  const router = useRouter();

  const [isForOther, setIsForOther] = useState(false);
  const [beneficiaryName, setBeneficiaryName] = useState('');
  const [beneficiaryPhone, setBeneficiaryPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [registrationId, setRegistrationId] = useState<string | null>(null);

  const getUserId = async () => {
    try {
      const userStr = await AsyncStorage.getItem('user');
      if (userStr) {
        const user = JSON.parse(userStr);
        return user.id;
      }
    } catch (e) {
      console.error('Failed to get user from storage', e);
    }
    return 'dummy-user-id'; // Fallback
  };

  const handleSubmit = async () => {
    if (isForOther && (!beneficiaryName || !beneficiaryPhone)) {
      Alert.alert('Error', 'Please fill in the beneficiary details');
      return;
    }

    setLoading(true);
    try {
      const userId = await getUserId();
      const res = await api.post('/v1/registrations', {
        courseId,
        userId,
        beneficiaryName: isForOther ? beneficiaryName : null,
        beneficiaryPhone: isForOther ? beneficiaryPhone : null,
      });
      setRegistrationId(res.data.id);
    } catch (err: any) {
      Alert.alert('Registration Failed', err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsAppPayment = () => {
    const text = encodeURIComponent(`Hi Institute, I want to confirm my booking for ${title} for ${isForOther ? beneficiaryName : 'myself'}. My registration ID is ${registrationId}`);
    // Replace with actual institute WhatsApp number from API later
    const whatsappUrl = `https://wa.me/966500000000?text=${text}`;
    Linking.openURL(whatsappUrl);
  };

  const handleUploadReceipt = () => {
    // Navigate to a dedicated upload receipt screen, passing registrationId
    // For simplicity, we just simulate success here or push to a placeholder
    router.push(`/lms/upload-receipt?registrationId=${registrationId}`);
  };

  if (registrationId) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="close" size={24} color="#111827" />
          </TouchableOpacity>
        </View>
        <View style={styles.successContainer}>
          <Ionicons name="checkmark-circle" size={80} color="#10B981" />
          <Text style={styles.successTitle}>Seat Reserved!</Text>
          <Text style={styles.successText}>Your booking is pending payment. Please contact the institute to arrange payment, then upload your receipt.</Text>
          
          <TouchableOpacity style={styles.whatsappBtn} onPress={handleWhatsAppPayment}>
            <Ionicons name="logo-whatsapp" size={20} color="#FFF" />
            <Text style={styles.whatsappBtnText}>Contact Institute to Pay</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.uploadBtn} onPress={handleUploadReceipt}>
            <Ionicons name="cloud-upload-outline" size={20} color="#3B82F6" />
            <Text style={styles.uploadBtnText}>Upload Payment Receipt</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryBtn} onPress={() => router.push('/lms/my-courses')}>
            <Text style={styles.secondaryBtnText}>Go to My Courses</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Register</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>{title}</Text>
          <Text style={styles.summaryPrice}>Total: {price === '0' ? 'Free' : `${price} ${currency}`}</Text>
        </View>

        <View style={styles.toggleRow}>
          <Text style={styles.toggleText}>Register for someone else</Text>
          <Switch
            value={isForOther}
            onValueChange={setIsForOther}
            trackColor={{ false: '#D1D5DB', true: '#93C5FD' }}
            thumbColor={isForOther ? '#3B82F6' : '#F3F4F6'}
          />
        </View>

        {isForOther && (
          <View style={styles.formGroup}>
            <Text style={styles.label}>Beneficiary Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter name"
              value={beneficiaryName}
              onChangeText={setBeneficiaryName}
            />

            <Text style={styles.label}>Beneficiary Phone</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter WhatsApp/Phone"
              keyboardType="phone-pad"
              value={beneficiaryPhone}
              onChangeText={setBeneficiaryPhone}
            />
          </View>
        )}

        <View style={styles.disclaimerBox}>
          <Ionicons name="information-circle" size={20} color="#4B5563" />
          <Text style={styles.disclaimerText}>By booking, you reserve a seat which will be held for a limited time pending payment confirmation.</Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.submitBtnText}>Confirm Booking</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: { padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  content: { padding: 20 },
  summaryCard: {
    backgroundColor: '#EFF6FF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  summaryTitle: { fontSize: 16, fontWeight: 'bold', color: '#1E3A8A', marginBottom: 8 },
  summaryPrice: { fontSize: 16, fontWeight: 'bold', color: '#2563EB' },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  toggleText: { fontSize: 16, color: '#374151', fontWeight: '500' },
  formGroup: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  label: { fontSize: 14, color: '#4B5563', marginBottom: 8, fontWeight: '500' },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
    backgroundColor: '#F9FAFB',
  },
  disclaimerBox: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    padding: 16,
    borderRadius: 12,
    alignItems: 'flex-start',
    gap: 12,
  },
  disclaimerText: { flex: 1, color: '#4B5563', fontSize: 14, lineHeight: 20 },
  footer: {
    padding: 16,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  submitBtn: {
    backgroundColor: '#3B82F6',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },

  // Success view
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  successText: {
    fontSize: 15,
    color: '#4B5563',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  whatsappBtn: {
    flexDirection: 'row',
    backgroundColor: '#25D366',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    gap: 12,
    width: '100%',
    justifyContent: 'center',
    marginBottom: 16,
  },
  whatsappBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  uploadBtn: {
    flexDirection: 'row',
    backgroundColor: '#EFF6FF',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    gap: 12,
    width: '100%',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  uploadBtnText: { color: '#3B82F6', fontSize: 16, fontWeight: 'bold' },
  secondaryBtn: {
    paddingVertical: 16,
    width: '100%',
    alignItems: 'center',
  },
  secondaryBtnText: { color: '#6B7280', fontSize: 16, fontWeight: '600' },
});
