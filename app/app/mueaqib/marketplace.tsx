import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert, RefreshControl, Platform, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { mueaqibService } from '../../src/services/mueaqib';
import { theme } from '../../theme';
import { Ionicons } from '@expo/vector-icons';

export default function Marketplace() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'available' | 'my_tasks'>('available');
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Status Modal State
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    loadRequests();
  }, [activeTab]);

  const loadRequests = async () => {
    setLoading(true);
    try {
        const data = activeTab === 'available' 
            ? await mueaqibService.getMarketplaceRequests()
            : await mueaqibService.getMoaqebTasks();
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
      if (Platform.OS === 'web') {
          alert('تم قبول المهمة بنجاح');
          loadRequests();
      } else {
          Alert.alert('نجاح', 'تم قبول المهمة بنجاح', [
              { text: 'تم', onPress: () => loadRequests() }
          ]);
      }
    } catch (e) {
      if (Platform.OS === 'web') {
          alert('فشل قبول المهمة - قد تكون المهمة مقبولة بالفعل');
      } else {
          Alert.alert('خطأ', 'فشل قبول المهمة');
      }
    }
  };

  const handleUpdateStatus = async (status: string) => {
    if (!selectedTaskId) return;
    setUpdating(true);
    try {
        await mueaqibService.updateStatus(selectedTaskId, status, 'Update via dashboard');
        setStatusModalVisible(false);
        loadRequests();
        if (Platform.OS === 'web') {
            alert('تم تحديث الحالة بنجاح');
        } else {
            Alert.alert('نجاح', 'تم تحديث حالة الطلب');
        }
    } catch (e) {
        console.error(e);
        if (Platform.OS === 'web') {
            alert('فشل تحديث الحالة');
        } else {
            Alert.alert('خطأ', 'فشل تحديث الحالة');
        }
    } finally {
        setUpdating(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
        case 'ACCEPTED': return 'text-[#0050D4] bg-secondary';
        case 'IN_PROGRESS': return 'text-orange-600 bg-orange-50';
        case 'COMPLETED': return 'text-primary bg-accent';
        default: return 'text-muted-foreground bg-background';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
        case 'ACCEPTED': return 'مقبولة';
        case 'IN_PROGRESS': return 'جاري التنفيذ';
        case 'COMPLETED': return 'مكتملة';
        default: return status;
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <View className="bg-white p-4 rounded-xl mb-3 shadow-sm mx-4">
      <View className="flex-row justify-between items-center mb-2">
         <View className="bg-accent px-2 py-1 rounded">
             <Text className="text-primary text-xs font-bold">{item.service?.name}</Text>
         </View>
         <Text className="text-muted-foreground text-xs">{new Date(item.createdAt).toLocaleDateString()}</Text>
      </View>
      
      <Text className="text-foreground text-right font-medium mb-2">{item.description}</Text>
      
      <View className="flex-row justify-between items-center mt-2 border-t border-border pt-3">
          {activeTab === 'available' ? (
              <TouchableOpacity 
                className="bg-primary px-4 py-2 rounded-lg flex-row items-center"
                onPress={() => handleAccept(item.id)}
              >
                  <Text className="text-white font-bold text-sm ml-1">قبول المهمة</Text>
                  <Ionicons name="checkmark-circle-outline" size={18} color="white" />
              </TouchableOpacity>
          ) : (
              <TouchableOpacity 
                onPress={() => {
                  setSelectedTaskId(item.id);
                  setStatusModalVisible(true);
                }}
                className={`flex-row items-center px-3 py-2 rounded-lg ${getStatusColor(item.status)}`}
              >
                  <Text className={`font-bold text-xs ml-1 ${getStatusColor(item.status).split(' ')[0]}`}>
                      {getStatusLabel(item.status)}
                  </Text>
                  <Ionicons name="create-outline" size={16} />
              </TouchableOpacity>
          )}
          
          <TouchableOpacity onPress={() => router.push(`/mueaqib/${item.id}`)}>
              <Text className="text-muted-foreground text-sm">التفاصيل</Text>
          </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      {/* Tabs */}
      <View className="flex-row bg-white p-2 shadow-sm mb-2">
        <TouchableOpacity 
          className={`flex-1 py-3 border-b-2 ${activeTab === 'my_tasks' ? 'border-green-600' : 'border-transparent'}`}
          onPress={() => setActiveTab('my_tasks')}
        >
          <Text className={`text-center font-bold ${activeTab === 'my_tasks' ? 'text-primary' : 'text-muted-foreground'}`}>
            مهامي
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          className={`flex-1 py-3 border-b-2 ${activeTab === 'available' ? 'border-green-600' : 'border-transparent'}`}
          onPress={() => setActiveTab('available')}
        >
          <Text className={`text-center font-bold ${activeTab === 'available' ? 'text-primary' : 'text-muted-foreground'}`}>
            المهام المتاحة
          </Text>
        </TouchableOpacity>
      </View>

      {loading && !refreshing ? (
          <ActivityIndicator size="large" color={theme.colors.primary} className="mt-10" />
      ) : (
          <FlatList
            data={requests}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadRequests(); }} />}
            contentContainerStyle={{ paddingTop: 8, paddingBottom: 20 }}
            ListEmptyComponent={
                <View className="items-center mt-10">
                    <Text className="text-muted-foreground">
                        {activeTab === 'available' ? 'لا يوجد طلبات متاحة حالياً' : 'لا يوجد مهام مقبولة لديك'}
                    </Text>
                </View>
            }
          />
      )}

      {/* Status Selection Modal */}
      <Modal
        visible={statusModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setStatusModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-6">
                <TouchableOpacity onPress={() => setStatusModalVisible(false)}>
                    <Ionicons name="close" size={24} color="gray" />
                </TouchableOpacity>
                <Text className="text-lg font-bold">تحديث حالة الطلب</Text>
            </View>

            {['ACCEPTED', 'IN_PROGRESS', 'COMPLETED'].map((status) => (
                <TouchableOpacity
                    key={status}
                    disabled={updating}
                    onPress={() => handleUpdateStatus(status)}
                    className="flex-row justify-between items-center bg-background p-4 rounded-xl mb-3"
                >
                    <Ionicons 
                        name={status === 'COMPLETED' ? 'checkmark-done' : status === 'IN_PROGRESS' ? 'time' : 'bookmark'} 
                        size={20} 
                        color={status === 'COMPLETED' ? 'green' : 'blue'}
                    />
                    <Text className="font-bold text-foreground">{getStatusLabel(status)}</Text>
                </TouchableOpacity>
            ))}
            
            {updating && <ActivityIndicator color={theme.colors.primary} className="mt-2" />}
          </View>
        </View>
      </Modal>
    </View>
  );
}
