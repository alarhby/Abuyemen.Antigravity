import { View, Text, ScrollView, TouchableOpacity, Linking, ActivityIndicator, Alert, Image } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { mueaqibService } from '../../src/services/mueaqib';
import { authService } from '../../src/services/auth';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';

export default function RequestDetails() {
  const { id } = useLocalSearchParams();
  const [request, setRequest] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    loadRequest();
    authService.getCurrentUser().then(u => setUserId(u?.id || null));
  }, [id]);

  const loadRequest = async () => {
    setLoading(true);
    try {
        const data = await mueaqibService.getRequest(id as string);
        setRequest(data);
    } catch (e) {
        Alert.alert('خطأ', 'فشل تحميل الطلب');
    } finally {
        setLoading(false);
    }
  };

  const handleWhatsApp = (phone: string) => {
    if (phone) {
       Linking.openURL(`whatsapp://send?phone=${phone.replace('+', '')}`).catch(() => {
           Alert.alert('خطأ', 'لا يوجد واتساب مثبت');
       });
    }
  };

  if (loading) return <View className="flex-1 justify-center items-center"><ActivityIndicator size="large" color={theme.colors.primary} /></View>;
  if (!request) return <View className="flex-1 justify-center items-center"><Text>الطلب غير موجود</Text></View>;

  const isMoaqeb = userId && request.moaqebId === userId;
  const isClient = userId && request.userId === userId;
  const contactPhone = isClient ? request.moaqeb?.phone : (isMoaqeb ? request.user?.phone : null);

  return (
    <ScrollView className="flex-1 bg-background">
      {/* Header Status */}
      <View className="bg-white p-6 shadow-sm mb-4 items-center">
        <View className="w-16 h-16 bg-accent rounded-full items-center justify-center mb-4">
             <Ionicons name="document-text" size={32} color={theme.colors.primary} />
        </View>
        <Text className="text-xl font-bold text-foreground">{request.service?.name}</Text>
        <Text className="text-sm text-muted-foreground mt-1">{new Date(request.createdAt).toLocaleDateString()}</Text>
        <View className={`mt-3 px-4 py-1 rounded-full ${getStatusColor(request.status)}`}>
            <Text className={`font-bold ${getStatusTextColor(request.status)}`}>{getStatusText(request.status)}</Text>
        </View>
      </View>

      {/* Description */}
      <View className="bg-white p-4 shadow-sm mb-4 mx-4 rounded-lg">
        <Text className="text-muted-foreground text-right mb-2 text-xs">الوصف</Text>
        <Text className="text-foreground text-right text-lg leading-6">{request.description}</Text>
      </View>

      {/* Attachments */}
      {request.attachments && request.attachments.length > 0 && (
          <View className="bg-white p-4 shadow-sm mb-4 mx-4 rounded-lg">
          <Text className="text-foreground font-bold text-right mb-3">المرفقات</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
              {request.attachments.map((file: any, index: number) => (
                  <TouchableOpacity key={index} className="mr-2" onPress={() => Linking.openURL(file.url)}>
                      <Image source={{ uri: file.url }} className="w-24 h-24 rounded-lg bg-secondary" />
                  </TouchableOpacity>
              ))}
          </ScrollView>
        </View>
      )}

      {/* Contact Info (Only if Accepted) */}
      {(request.status === 'ACCEPTED' || request.status === 'IN_PROGRESS' || request.status === 'COMPLETED') && contactPhone && (
          <View className="bg-white p-4 shadow-sm mb-4 mx-4 rounded-lg flex-row items-center justify-between">
              <TouchableOpacity onPress={() => handleWhatsApp(contactPhone)} className="bg-primary px-4 py-2 rounded-lg flex-row items-center">
                  <Ionicons name="logo-whatsapp" size={20} color="white" />
                  <Text className="text-white ml-2 font-bold">تواصل واتساب</Text>
              </TouchableOpacity>
              <View>
                  <Text className="text-foreground font-bold text-right">{isClient ? request.moaqeb?.name : request.user?.name}</Text>
                  <Text className="text-muted-foreground text-right text-xs">{isClient ? 'المعقب' : 'العميل'}</Text>
              </View>
          </View>
      )}

      {/* Logs */}
      <View className="bg-white p-4 shadow-sm mb-4 mx-4 rounded-lg">
        <Text className="text-foreground font-bold text-right mb-4">سجل الحالة</Text>
        {request.logs?.map((log: any, index: number) => (
            <View key={index} className="flex-row items-start mb-4 border-r-2 border-green-200 pr-4 relative">
                <View className="absolute -right-[21px] top-0 w-3 h-3 rounded-full bg-primary border-2 border-white" />
                <View className="flex-1">
                    <Text className="text-foreground text-right font-medium">{getStatusText(log.status)}</Text>
                    <Text className="text-muted-foreground text-right text-xs">{new Date(log.createdAt).toLocaleString()}</Text>
                    {log.note && <Text className="text-muted-foreground text-right mt-1">{log.note}</Text>}
                </View>
            </View>
        ))}
      </View>
    </ScrollView>
  );
}

function getStatusColor(status: string) {
    switch(status) {
        case 'PENDING': return 'bg-[#FFDCC3]';
        case 'ACCEPTED': return 'bg-secondary';
        case 'COMPLETED': return 'bg-accent';
        default: return 'bg-secondary';
    }
}
function getStatusTextColor(status: string) {
    switch(status) {
        case 'PENDING': return 'text-[#904D00]';
        case 'ACCEPTED': return 'text-[#003EA9]';
        case 'COMPLETED': return 'text-primary';
        default: return 'text-foreground';
    }
}
function getStatusText(status: string) {
    switch(status) {
        case 'PENDING': return 'قيد الانتظار';
        case 'ACCEPTED': return 'تم القبول';
        case 'IN_PROGRESS': return 'جاري التنفيذ';
        case 'COMPLETED': return 'مكتمل';
        case 'CANCELLED': return 'ملغي';
        default: return status;
    }
}
