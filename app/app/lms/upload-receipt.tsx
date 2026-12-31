import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/services/api';

export default function LmsUploadReceipt() {
  const { registrationId } = useLocalSearchParams();
  const router = useRouter();
  
  const [loading, setLoading] = useState(false);
  const [receiptUrl, setReceiptUrl] = useState('');

  // Dummy upload handler for demonstration
  const handleSelectImage = () => {
    // In a real app, use expo-image-picker
    Alert.alert('Simulated Upload', 'Image selected');
    setReceiptUrl('https://via.placeholder.com/300x500.png?text=Receipt');
  };

  const handleSubmit = async () => {
    if (!receiptUrl) {
      Alert.alert('Error', 'Please select an image first');
      return;
    }
    setLoading(true);
    try {
      await api.patch(`/v1/registrations/${registrationId}/upload-receipt`, { receiptUrl });
      Alert.alert('Success', 'Receipt uploaded! Awaiting admin review.', [
        { text: 'OK', onPress: () => router.push('/lms/my-courses') }
      ]);
    } catch (err) {
      Alert.alert('Error', 'Failed to upload receipt');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#203044" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Upload Receipt</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.instructions}>
          Please upload a clear picture of your bank transfer or payment receipt to confirm your booking.
        </Text>

        <TouchableOpacity style={styles.imagePicker} onPress={handleSelectImage}>
          {receiptUrl ? (
            <Image source={{ uri: receiptUrl }} style={styles.previewImage} resizeMode="contain" />
          ) : (
            <View style={styles.placeholder}>
              <Ionicons name="camera-outline" size={48} color="#68788F" />
              <Text style={styles.placeholderText}>Tap to select image</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.submitBtn, !receiptUrl && styles.disabledBtn]} 
          onPress={handleSubmit}
          disabled={!receiptUrl || loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.submitBtnText}>Submit Receipt</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6FF' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#C9DEFF',
  },
  backButton: { padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#203044' },
  content: {
    padding: 24,
    alignItems: 'center',
  },
  instructions: {
    fontSize: 15,
    color: '#4D5D73',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
  },
  imagePicker: {
    width: '100%',
    height: 400,
    backgroundColor: '#EAF1FF',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#C9DEFF',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    marginBottom: 32,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    alignItems: 'center',
  },
  placeholderText: {
    marginTop: 12,
    color: '#4D5D73',
    fontSize: 16,
  },
  submitBtn: {
    backgroundColor: '#0050D4',
    width: '100%',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  disabledBtn: {
    backgroundColor: '#68788F',
  },
  submitBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
