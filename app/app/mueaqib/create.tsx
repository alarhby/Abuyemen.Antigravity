import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Image, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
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
  const [uploading, setUploading] = useState(false);
  const [attachments, setAttachments] = useState<string[]>([]);
  const [tempImages, setTempImages] = useState<string[]>([]);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.7,
    });

    if (!result.canceled) {
      setUploading(true);
      try {
        const uploadedUrls = [];
        const previewUris = [];
        
        for (const asset of result.assets) {
           previewUris.push(asset.uri);
           const url = await mueaqibService.uploadFile({
               uri: asset.uri,
               name: asset.fileName || `image_${Date.now()}.jpg`,
               type: asset.mimeType || 'image/jpeg'
           });
           uploadedUrls.push(url);
        }
        
        setAttachments([...attachments, ...uploadedUrls]);
        setTempImages([...tempImages, ...previewUris]);
      } catch (error) {
        console.error(error);
        Alert.alert('خطأ', 'فشل رفع بعض الملفات');
      } finally {
        setUploading(false);
      }
    }
  };

  const removeImage = (index: number) => {
      const newAttachments = [...attachments];
      const newTemp = [...tempImages];
      newAttachments.splice(index, 1);
      newTemp.splice(index, 1);
      setAttachments(newAttachments);
      setTempImages(newTemp);
  };

  const handleSubmit = async () => {
    if (!description.trim()) {
      const msg = 'يرجى كتابة وصف الطلب';
      if (Platform.OS === 'web') alert(msg);
      else Alert.alert('خطأ', msg);
      return;
    }
    
    setLoading(true);
    try {
      const response = await mueaqibService.createRequest({
        serviceId,
        description,
        attachments: attachments
      });
      
      console.log('✅ Request created successfully:', response);
      
      const successMsg = 'تم إرسال الطلب بنجاح';
      if (Platform.OS === 'web') {
        alert(successMsg);
        router.replace({ pathname: '/mueaqib', params: { tab: 'requests' } });
      } else {
        Alert.alert('نجاح', successMsg, [
          { text: 'موافق', onPress: () => router.replace({ pathname: '/mueaqib', params: { tab: 'requests' } }) }
        ]);
      }
    } catch (error) {
      console.error('❌ Error submitting request:', error);
      const errorMsg = 'فشل إرسال الطلب. تأكد من تسجيل الدخول.';
      if (Platform.OS === 'web') alert(errorMsg);
      else Alert.alert('خطأ', errorMsg);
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

      <Text className="text-gray-600 mb-2 text-right font-medium">المرفقات</Text>
      <ScrollView horizontal className="flex-row mb-4" showsHorizontalScrollIndicator={false}>
          {tempImages.map((img, index) => (
              <View key={index} className="mr-2 relative">
                  <Image source={{ uri: img }} className="w-20 h-20 rounded-lg" />
                  <TouchableOpacity 
                    className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1"
                    onPress={() => removeImage(index)}
                  >
                      <Ionicons name="close" size={14} color="white" />
                  </TouchableOpacity>
              </View>
          ))}
          <TouchableOpacity 
            className="w-20 h-20 bg-gray-100 rounded-lg items-center justify-center border-dashed border-2 border-gray-300"
            onPress={pickImage}
            disabled={uploading}
          >
            {uploading ? (
                <ActivityIndicator color="gray" />
            ) : (
                <Ionicons name="add" size={32} color="gray" />
            )}
          </TouchableOpacity>
      </ScrollView>

      <TouchableOpacity 
        className={`bg-green-600 p-4 rounded-xl items-center mt-4 ${loading || uploading ? 'opacity-50' : ''}`}
        onPress={handleSubmit}
        disabled={loading || uploading}
      >
        {loading ? (
            <ActivityIndicator color="white" />
        ) : (
            <Text className="text-white font-bold text-lg">إرسال الطلب</Text>
        )}
      </TouchableOpacity>
      
      <View className="h-10" />
    </ScrollView>
  );
}
