import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { mueaqibService } from '../../src/services/mueaqib';
import { theme } from '../../theme';
import { Ionicons } from '@expo/vector-icons';
import { authService } from '../../src/services/auth';

export default function Marketplace() {
  const router = useRouter();
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    setLoading(true);
    try {
        const data = await mueaqibService.getMarketplaceRequests();
        setRequests(data);
    } catch (e) {
        console.error(e);
    } finally {
        setLoading(false);
        setRefreshing(false);
    }
  };

  const handleAccept = async (requestId: string) => {
      try {
          await mueaqibService.acceptTask(requestId);
          Alert.alert('نجاح', 'تم قبول المهمة بنجاح', [
              { text: 'تم', onPress: () => loadRequests() }
          ]);
      } catch (e) {
          Alert.alert('خطأ', 'فشل قبول المهمة');
      }
  };

  const renderItem = ({ item }: { item: any }) => (
    <View className="bg-white p-4 rounded-xl mb-3 shadow-sm mx-4">
      <View className="flex-row justify-between items-center mb-2">
         <View className="bg-green-50 px-2 py-1 rounded">
             <Text className="text-green-800 text-xs font-bold">{item.service?.name}</Text>
         </View>
         <Text className="text-gray-400 text-xs">{new Date(item.createdAt).toLocaleDateString()}</Text>
      </View>
      
      <Text className="text-gray-800 text-right font-medium mb-2">{item.description}</Text>
      
      <View className="flex-row justify-between items-center mt-2 border-t border-gray-100 pt-3">
          <TouchableOpacity 
            className="bg-green-600 px-4 py-2 rounded-lg flex-row items-center"
            onPress={() => handleAccept(item.id)}
          >
              <Text className="text-white font-bold text-sm ml-1">قبول المهمة</Text>
              <Ionicons name="checkmark-circle-outline" size={18} color="white" />
          </TouchableOpacity>
          
          <TouchableOpacity onPress={() => router.push(`/mueaqib/${item.id}`)}>
              <Text className="text-gray-500 text-sm">التفاصيل</Text>
          </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-gray-50">
      {loading ? (
          <ActivityIndicator size="large" color={theme.colors.primary} className="mt-10" />
      ) : (
          <FlatList
            data={requests}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadRequests(); }} />}
            contentContainerStyle={{ paddingTop: 16 }}
            ListEmptyComponent={
                <View className="items-center mt-10">
                    <Text className="text-gray-500">لا يوجد طلبات متاحة حالياً</Text>
                </View>
            }
          />
      )}
    </View>
  );
}


