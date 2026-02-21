import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, Image, StyleSheet, Dimensions } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { mueaqibService } from '../../src/services/mueaqib';
import { authService } from '../../src/services/auth';
import { theme } from '../../theme';
import { Ionicons } from '@expo/vector-icons';
import { BottomNav } from '../../components/mycomponent/BottomNav';
import { StatusBar } from 'expo-status-bar';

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
      style={styles.serviceCard}
      onPress={() => router.push({ pathname: '/mueaqib/create', params: { serviceId: item.id, serviceName: item.name } })}
    >
      <View style={styles.iconContainer}>
        <Ionicons name={item.icon || 'document-text-outline'} size={24} color={theme.colors.primary} />
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.serviceTitle}>{item.name}</Text>
        <Text style={styles.serviceDesc}>{item.description}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderRequestItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.serviceCard}
      onPress={() => router.push(`/mueaqib/${item.id}`)}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
        <View style={[styles.statusBadge, getStatusStyle(item.status)]}>
          <Text style={[styles.statusText, getStatusTextStyle(item.status)]}>
            {getStatusText(item.status)}
          </Text>
        </View>
        <Text style={styles.requestServiceTitle}>{item.service?.name || 'خدمة عامة'}</Text>
      </View>
      <Text style={styles.requestDesc} numberOfLines={2}>{item.description}</Text>
      <Text style={styles.dateText}>{new Date(item.createdAt).toLocaleDateString()}</Text>
    </TouchableOpacity>
  );

  const getStatusStyle = (status: string) => {
      switch(status) {
          case 'PENDING': return { backgroundColor: '#FEF3C7' };
          case 'ACCEPTED': return { backgroundColor: '#DBEAFE' };
          case 'COMPLETED': return { backgroundColor: '#D1FAE5' };
          default: return { backgroundColor: '#F3F4F6' };
      }
  };

  const getStatusTextStyle = (status: string) => {
    switch(status) {
        case 'PENDING': return { color: '#92400E' };
        case 'ACCEPTED': return { color: '#1E40AF' };
        case 'COMPLETED': return { color: '#065F46' };
        default: return { color: '#1F2937' };
    }
  };

  const getStatusText = (status: string) => {
      switch(status) {
          case 'PENDING': return 'قيد الانتظار';
          case 'ACCEPTED': return 'جاري التنفيذ';
          case 'IN_PROGRESS': return 'جاري التنفيذ';
          case 'COMPLETED': return 'مكتمل';
          case 'CANCELLED': return 'ملغي';
          default: return status;
      }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={{ height: 40 }} />
      {/* Services Explanation - Now at the very top */}
      <View style={{ paddingHorizontal: 16, paddingTop: 10 }}>
        <View style={styles.explanationSection}>
          <View style={styles.explanationHeader}>
            <Ionicons name="information-circle-outline" size={24} color={theme.colors.primary} />
            <Text style={styles.explanationTitle}>خدمات التعقيب المتميزة</Text>
          </View>
          <Text style={styles.explanationText}>
            نحن نوفر لك أفضل المعقبين المحترفين لتنفيذ كافة معاملاتك الحكومية (الجوازات، المرور، مكتب العمل، وغيرها) بسرعة وكفاءة عالية، لنغنيك عن عناء الانتظار والمتابعة.
          </Text>
          <View style={styles.featuresRow}>
            <View style={styles.featureItem}>
              <View style={styles.featureIconContainer}>
                <Ionicons name="rocket-outline" size={16} color={theme.colors.primary} />
              </View>
              <Text style={styles.featureText}>سرعة الإنجاز</Text>
            </View>
            <View style={styles.featureItem}>
              <View style={styles.featureIconContainer}>
                <Ionicons name="shield-checkmark-outline" size={16} color={theme.colors.primary} />
              </View>
              <Text style={styles.featureText}>أمان وموثوقية</Text>
            </View>
            <View style={styles.featureItem}>
              <View style={styles.featureIconContainer}>
                <Ionicons name="navigate-outline" size={16} color={theme.colors.primary} />
              </View>
              <Text style={styles.featureText}>تغطية شاملة</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Header Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity 
          style={[styles.tabItem, activeTab === 'services' && styles.activeTabItem]}
          onPress={() => setActiveTab('services')}
        >
          <Text style={[styles.tabText, activeTab === 'services' && styles.activeTabText]}>
            الخدمات
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tabItem, activeTab === 'requests' && styles.activeTabItem]}
          onPress={() => setActiveTab('requests')}
        >
          <Text style={[styles.tabText, activeTab === 'requests' && styles.activeTabText]}>
            طلباتي
          </Text>
        </TouchableOpacity>
      </View>

      {/* Subtle Refresh Row */}
      <View style={styles.refreshRow}>
        <TouchableOpacity onPress={fetchData} style={styles.refreshButton}>
            <Ionicons name="refresh" size={14} color={theme.colors.text} />
            <Text style={styles.refreshText}>تحديث القائمة</Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.listContainer}>
        {loading ? (
          <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 40 }} />
        ) : (
            <FlatList
                contentContainerStyle={{ paddingBottom: 100 }}
                data={activeTab === 'services' ? services : requests}
                keyExtractor={(item) => item.id}
                renderItem={activeTab === 'services' ? renderServiceItem : renderRequestItem}
                ListEmptyComponent={
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>لا يوجد بيانات لعرضها</Text>
                </View>
                }
            />
        )}
      </View>

      {/* Moaqeb Floating Button */}
      <TouchableOpacity 
        style={styles.floatingButton}
        onPress={() => router.push('/mueaqib/marketplace')}
      >
        <Ionicons name="briefcase" size={24} color="white" />
        <Text style={styles.floatingButtonText}>بوابة المعقبين</Text>
      </TouchableOpacity>

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    alignItems: 'center',
  },
  activeTabItem: {
    borderBottomColor: theme.colors.primary,
  },
  tabText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6B7280',
  },
  activeTabText: {
    color: theme.colors.primary,
  },
  refreshRow: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    backgroundColor: '#F9FAFB',
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    opacity: 0.7,
  },
  refreshText: {
    fontSize: 10,
    color: '#6B7280',
    marginLeft: 4,
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 16,
    marginTop: 4,
  },
  serviceCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    flexDirection: 'row-reverse', // Align items for RTL
    alignItems: 'center',
  },
  iconContainer: {
    backgroundColor: '#ECFDF5',
    padding: 12,
    borderRadius: 24,
    marginLeft: 16,
  },
  textContainer: {
    flex: 1,
    alignItems: 'flex-end',
  },
  serviceTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'right',
  },
  serviceDesc: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'right',
    marginTop: 2,
  },
  emptyContainer: {
    marginTop: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: '#9CA3AF',
    fontSize: 16,
  },
  floatingButton: {
    position: 'absolute',
    bottom: 80, // Above bottom nav
    left: 24,
    backgroundColor: '#047857', // green-700
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 30,
    shadowColor: '#047857',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  floatingButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  // Request Item Styles
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  requestServiceTitle: {
    fontWeight: 'bold',
    color: '#1F2937',
    fontSize: 15,
  },
  requestDesc: {
    color: '#4B5563',
    textAlign: 'right',
    marginTop: 8,
    fontSize: 13,
  },
  dateText: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 8,
    textAlign: 'right',
  },
  // Explanation Section Styles
  explanationSection: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 20,
    marginBottom: 24,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  explanationHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  explanationTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'right',
  },
  explanationText: {
    fontSize: 14,
    color: '#4B5563',
    textAlign: 'right',
    lineHeight: 22,
    marginBottom: 20,
  },
  featuresRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  featureItem: {
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  featureIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F0FDF4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#10B981',
    textAlign: 'center',
  },
});
