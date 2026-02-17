import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, Image } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { mueaqibService } from '../../src/services/mueaqib';
import { authService } from '../../src/services/auth';
import { theme } from '../../theme';
import { Ionicons } from '@expo/vector-icons';
import { BottomNav } from '../../components/mycomponent/BottomNav';

export default function MueaqibHome() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [activeTab, setActiveTab] = useState<'services' | 'requests'>((params.tab as any) || 'services');
  const [services, setServices] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string>('');

  useEffect(() => {
    if (params.tab === 'requests' || params.tab === 'services') {
      setActiveTab(params.tab as any);
    }
  }, [params.tab]);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    // Get user for debug 
    const user = await authService.getCurrentUser();
    if (user) setUserId(user.id);
    
    setLoading(true);
    try {
      if (activeTab === 'services') {
        const data = await mueaqibService.getServices();
        setServices(data || []);
        if (!data || data.length === 0) {
            setServices([
                { id: '1', name: 'الجوازات', icon: 'card-outline', description: 'تجديد جوازات، تأشيرات' },
                { id: '2', name: 'مكتب العمل', icon: 'briefcase-outline', description: 'نقل كفالة، بلاغات' },
                { id: '3', name: 'المرور', icon: 'car-sport-outline', description: 'رخص قيادة، مخالفات' },
                { id: '4', name: 'وزارة التجارة', icon: 'business-outline', description: 'سجلات تجارية' },
            ]);
        }
      } else {
        const data = await mueaqibService.getRequests();
        setRequests(data || []);
      }
    } catch (error) {
      console.error('❌ FetchData error:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderServiceItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      className="bg-white p-4 rounded-xl mb-3 shadow-sm flex-row items-center"
      onPress={() => router.push({ pathname: '/mueaqib/create', params: { serviceId: item.id, serviceName: item.name } })}
    >
      <View className="bg-green-50 p-3 rounded-full mr-4">
        <Ionicons name={item.icon || 'document-text-outline'} size={24} color={theme.colors.primary} />
      </View>
      <View className="flex-1">
        <Text className="text-lg font-bold text-gray-800 text-right">{item.name}</Text>
        <Text className="text-sm text-gray-500 text-right">{item.description}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderRequestItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      className="bg-white p-4 rounded-xl mb-3 shadow-sm"
      onPress={() => router.push(`/mueaqib/${item.id}`)}
    >
      <View className="flex-row justify-between mb-2">
        <Text className={`text-xs px-2 py-1 rounded-full ${getStatusColor(item.status)}`}>
          {getStatusText(item.status)}
        </Text>
        <Text className="font-bold text-gray-800">{item.service?.name || 'خدمة عامة'}</Text>
      </View>
      <Text className="text-gray-600 text-right" numberOfLines={2}>{item.description}</Text>
      <Text className="text-xs text-gray-400 mt-2 text-right">{new Date(item.createdAt).toLocaleDateString()}</Text>
    </TouchableOpacity>
  );

  const getStatusColor = (status: string) => {
      switch(status) {
          case 'PENDING': return 'bg-yellow-100 text-yellow-800';
          case 'ACCEPTED': return 'bg-blue-100 text-blue-800';
          case 'COMPLETED': return 'bg-green-100 text-green-800';
          default: return 'bg-gray-100 text-gray-800';
      }
  };

  const getStatusText = (status: string) => {
      switch(status) {
          case 'PENDING': return 'قيد الانتظار';
          case 'ACCEPTED': return 'جاري التنفيذ'; // Or "Accepted"
          case 'IN_PROGRESS': return 'جاري التنفيذ';
          case 'COMPLETED': return 'مكتمل';
          case 'CANCELLED': return 'ملغي';
          default: return status;
      }
  };


  return (
    <View className="flex-1 bg-gray-50">
      {/* Header Tabs */}
      <View className="flex-row bg-white p-2 shadow-sm">
        <TouchableOpacity 
          className={`flex-1 py-3 border-b-2 ${activeTab === 'requests' ? 'border-green-600' : 'border-transparent'}`}
          onPress={() => setActiveTab('requests')}
        >
          <Text className={`text-center font-bold ${activeTab === 'requests' ? 'text-green-600' : 'text-gray-500'}`}>
            طلباتي
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          className={`flex-1 py-3 border-b-2 ${activeTab === 'services' ? 'border-green-600' : 'border-transparent'}`}
          onPress={() => setActiveTab('services')}
        >
          <Text className={`text-center font-bold ${activeTab === 'services' ? 'text-green-600' : 'text-gray-500'}`}>
            الخدمات
          </Text>
        </TouchableOpacity>
      </View>

      {/* Subtle Refresh Row */}
      <View className="px-4 py-2 flex-row justify-end items-center bg-gray-50">
        <TouchableOpacity onPress={fetchData} className="flex-row items-center opacity-70 active:opacity-100">
            <Ionicons name="refresh" size={14} color={theme.colors.text} />
            <Text className="text-[10px] text-gray-500 ml-1">تحديث القائمة</Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View className="flex-1 px-4 mt-1">
        {loading ? (
          <ActivityIndicator size="large" color={theme.colors.primary} className="mt-10" />
        ) : (
          <FlatList
            data={activeTab === 'services' ? services : requests}
            renderItem={activeTab === 'services' ? renderServiceItem : renderRequestItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingBottom: 20 }}
            ListEmptyComponent={
              <View className="mt-10 items-center">
                <Text className="text-gray-500">لا يوجد بيانات لعرضها</Text>
              </View>
            }
          />
        )}
      </View>

      {/* Moaqeb Floating Button (Hidden for normal users? For demo, show it) */}
      <TouchableOpacity 
        className="absolute bottom-6 left-6 bg-green-700 p-4 rounded-full shadow-lg flex-row items-center"
        onPress={() => router.push('/mueaqib/marketplace')}
      >
        <Ionicons name="briefcase" size={24} color="white" />
        <Text className="text-white ml-2 font-bold">بوابة المعقبين</Text>
      </TouchableOpacity>

      <BottomNav />
    </View>
  );
}
