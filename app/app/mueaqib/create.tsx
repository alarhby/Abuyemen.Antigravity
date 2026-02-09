import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { mueaqibService } from '../../src/services/mueaqib';
import { theme } from '../../theme';
import { Ionicons } from '@expo/vector-icons';

export default function CreateRequest() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const serviceId = params.serviceId as string;
  const serviceName = params.serviceName as string;

  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!description.trim()) {
      Alert.alert('خطأ', 'يرجى كتابة وصف الطلب');
      return;
    }
    
    setLoading(true);
    try {
      await mueaqibService.createRequest({
        serviceId,
        description,
        attachments: [] // Todo: Add image picker
      });
      Alert.alert('نجاح', 'تم إرسال الطلب بنجاح', [
        { text: 'موافق', onPress: () => router.replace('/mueaqib') }
      ]);
    } catch (error) {
      console.error(error);
      Alert.alert('خطأ', 'فشل إرسال الطلب. تأكد من تسجيل الدخول.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-white p-4">
      <Text className="text-xl font-bold mb-4 text-right text-gray-800">
        طلب خدمة: {serviceName || 'عام'}
      </Text>
      
      <View className="mb-4">
        <Text className="text-gray-600 mb-2 text-right font-medium">وصف الطلب</Text>
        <TextInput
          className="bg-gray-50 border border-gray-200 rounded-lg p-4 h-40 text-right text-top"
          multiline
          placeholder="اشرح طلبك بالتفصيل..."
          value={description}
          onChangeText={setDescription}
          textAlignVertical="top"
        />
      </View>

      <TouchableOpacity className="bg-gray-100 p-4 rounded-lg flex-row items-center justify-center mb-6 border-dashed border-2 border-gray-300">
        <Ionicons name="attach" size={24} color="gray" />
        <Text className="text-gray-500 ml-2">إرفاق ملفات (صور/PDF)</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        className={`bg-green-600 p-4 rounded-xl items-center ${loading ? 'opacity-50' : ''}`}
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading ? (
            <ActivityIndicator color="white" />
        ) : (
            <Text className="text-white font-bold text-lg">إرسال الطلب</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}
