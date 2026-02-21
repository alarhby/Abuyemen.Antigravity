
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, Alert, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { authService, User } from '../../../src/services/auth';
import { sheinService, SheinOrder } from '../../../src/services/shein';
import { StatusBar } from 'expo-status-bar';


const TABS = [
  { id: 'ALL', label: 'الكل' },
  { id: 'PENDING', label: 'بانتظار التسعير' },
  { id: 'PROCESSING', label: 'قيد التنفيذ' },
  { id: 'SHIPPED', label: 'تم الشحن' },
];

export default function SheinOrdersPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<SheinOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ALL');

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const isAuthenticated = await authService.isAuthenticated();
    if (!isAuthenticated) {
      Alert.alert('تسجيل الدخول مطلوب', 'يجب عليك تسجيل الدخول للوصول إلى هذه الخدمة', [
        { text: 'حسناً', onPress: () => router.push('/signin') }
      ]);
      return;
    }
    const currentUser = await authService.getCurrentUser();
    setUser(currentUser);
    if (currentUser) {
      fetchOrders(currentUser.id);
    }
  };

  const fetchOrders = async (userId: string) => {
    try {
      setLoading(true);
      const data = await sheinService.getUserOrders(userId);
      setOrders(data);
    } catch (error) {
      console.error('Failed to fetch orders', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      'PENDING': 'بانتظار التسعير',
      'PAYMENT_PENDING': 'بانتظار الدفع',
      'PAID': 'تم الدفع',
      'PURCHASED': 'تم الشراء',
      'SHIPPED_TO_KSA': 'وصل السعودية',
      'IN_KSA': 'في المستودع',
      'SHIPPED_TO_YEMEN': 'تم الشحن',
      'READY_FOR_PICKUP': 'جاهز للاستلام',
      'DELIVERED': 'مكتمل',
      'CANCELLED': 'ملغي'
    };
    return labels[status] || status;
  };

  const getStatusColor = (status: string) => {
     if(status === 'PENDING') return '#F59E0B';
     if(status === 'DELIVERED') return '#6B7280';
     if(status === 'SHIPPED_TO_YEMEN') return '#10B981';
     if(status === 'CANCELLED') return '#EF4444';
     return '#3B82F6';
  };

  const filteredOrders = orders.filter(order => {
      if (activeTab === 'ALL') return true;
      if (activeTab === 'PENDING') return order.status === 'PENDING';
      if (activeTab === 'PROCESSING') return ['PAID', 'PURCHASED', 'SHIPPED_TO_KSA', 'IN_KSA'].includes(order.status);
      if (activeTab === 'SHIPPED') return ['SHIPPED_TO_YEMEN', 'READY_FOR_PICKUP'].includes(order.status);
      return true;
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={{ height: 40 }} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.profileButton}>
            <View style={styles.profileIcon}>
                <Ionicons name="person" size={20} color="#374151" />
            </View>
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>طلباتي</Text>
        
        <View style={styles.headerActions}>
            <TouchableOpacity style={styles.iconButton}>
                <Ionicons name="search-outline" size={24} color="#000" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton}>
                <Ionicons name="notifications-outline" size={24} color="#000" />
                <View style={styles.notifDot} />
            </TouchableOpacity>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
              {TABS.map(tab => (
                  <TouchableOpacity 
                    key={tab.id} 
                    style={[styles.tab, activeTab === tab.id && styles.activeTab]}
                    onPress={() => setActiveTab(tab.id)}
                  >
                      <Text style={[styles.tabText, activeTab === tab.id && styles.activeTabText]}>
                          {tab.label}
                      </Text>
                  </TouchableOpacity>
              ))}
          </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {loading ? (
              <ActivityIndicator size="large" color="#10B981" style={{ marginTop: 50 }} />
          ) : filteredOrders.length === 0 ? (
              <View style={styles.emptyState}>
                   <MaterialCommunityIcons name="shopping-outline" size={80} color="#D1D5DB" />
                   <Text style={styles.emptyText}>لا توجد طلبات في هذا القسم</Text>
              </View>
          ) : (
              filteredOrders.map(order => (
                  <View key={order.id} style={styles.orderCard}>
                      <View style={styles.cardMain}>
                         <View style={styles.orderImagePlaceholder}>
                            <Ionicons name="bag-outline" size={32} color="#9CA3AF" />
                         </View>
                         
                         <View style={styles.orderInfo}>
                             <View style={styles.statusRow}>
                                <TouchableOpacity>
                                    <Ionicons name="link-outline" size={16} color="#9CA3AF" />
                                </TouchableOpacity>
                                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) + '20' }]}>
                                    <Text style={[styles.statusText, { color: getStatusColor(order.status) }]}>
                                        {getStatusLabel(order.status)}
                                    </Text>
                                </View>
                             </View>

                             <Text style={styles.orderNumber}>طلب رقم #{order.id.slice(0, 5)}</Text>
                             <Text style={styles.orderDescription} numberOfLines={1}>
                                 {order.description || order.cartLink}
                             </Text>
                             <Text style={styles.orderDate}>
                                 {new Date(order.createdAt).toLocaleDateString('ar-SA')}
                             </Text>
                         </View>
                      </View>

                      <View style={styles.cardFooter}>
                          <View style={styles.priceContainer}>
                              <Text style={styles.priceLabel}>إجمالي الطلب</Text>
                              <Text style={styles.priceValue}>
                                  {order.finalPrice ? `${order.finalPrice} ${order.currency}` : 'سيتم تحديده'}
                              </Text>
                          </View>

                          <TouchableOpacity 
                             style={[
                                styles.actionButton, 
                                (order.status === 'SHIPPED_TO_YEMEN' || order.status === 'READY_FOR_PICKUP') && styles.trackButton
                             ]}
                             onPress={() => router.push(`/shein/buy-me/details/${order.id}`)}
                          >
                              <Text style={[
                                  styles.actionButtonText,
                                  (order.status === 'SHIPPED_TO_YEMEN' || order.status === 'READY_FOR_PICKUP') && styles.trackButtonText
                              ]}>
                                  {['SHIPPED_TO_YEMEN', 'READY_FOR_PICKUP'].includes(order.status) ? 'تتبع الشحنة' : 'تفاصيل الطلب'}
                              </Text>
                          </TouchableOpacity>
                      </View>
                  </View>
              ))
          )}
          <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB */}
      <View style={styles.fabContainer}>
          <TouchableOpacity 
             style={styles.fabButton}
             onPress={() => router.push('/shein/buy-me/add')}
          >
              <Ionicons name="add" size={32} color="#fff" />
          </TouchableOpacity>
          <View style={styles.fabLabel}>
              <Text style={styles.fabLabelText}>إضافة طلب</Text>
          </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    height: 70,
    backgroundColor: '#fff',
  },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  headerActions: { flexDirection: 'row-reverse', alignItems: 'center' },
  iconButton: { padding: 8, marginLeft: 4 },
  notifDot: {
      position: 'absolute',
      top: 10,
      right: 12,
      width: 8,
      height: 8,
      backgroundColor: '#EF4444',
      borderRadius: 4,
      borderWidth: 2,
      borderColor: '#fff',
  },
  profileButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: '#F3F4F6',
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
  },
  profileIcon: {
      width: '100%',
      height: '100%',
      backgroundColor: '#E5E7EB',
      justifyContent: 'center',
      alignItems: 'center',
  },

  tabsContainer: {
      backgroundColor: '#fff',
      borderBottomWidth: 1,
      borderBottomColor: '#F3F4F6',
  },
  tabsScroll: { paddingHorizontal: 16 },
  tab: {
      paddingHorizontal: 16,
      paddingVertical: 14,
      marginRight: 8,
  },
  activeTab: {
      borderBottomWidth: 3,
      borderBottomColor: '#10B981',
  },
  tabText: { fontSize: 14, color: '#6B7280', fontWeight: '500' },
  activeTabText: { color: '#10B981', fontWeight: 'bold' },

  content: { padding: 16 },
  orderCard: {
      backgroundColor: '#fff',
      borderRadius: 20,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: '#F3F4F6',
      shadowColor: '#000',
      shadowOpacity: 0.03,
      shadowRadius: 10,
      elevation: 2,
  },
  cardMain: { flexDirection: 'row-reverse' },
  orderImagePlaceholder: {
      width: 90,
      height: 90,
      borderRadius: 12,
      backgroundColor: '#F3F4F6',
      justifyContent: 'center',
      alignItems: 'center',
  },
  orderInfo: { flex: 1, marginRight: 16, alignItems: 'flex-end' },
  statusRow: { flexDirection: 'row-reverse', alignItems: 'center', marginBottom: 6 },
  statusBadge: {
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 6,
      marginLeft: 8,
  },
  statusText: { fontSize: 11, fontWeight: 'bold' },
  orderNumber: { fontSize: 16, fontWeight: 'bold', color: '#111827', marginBottom: 4 },
  orderDescription: { fontSize: 13, color: '#4B5563', marginBottom: 4 },
  orderDate: { fontSize: 11, color: '#9CA3AF' },

  cardFooter: {
      flexDirection: 'row-reverse',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 16,
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: '#F3F4F6',
  },
  priceContainer: { alignItems: 'flex-end' },
  priceLabel: { fontSize: 11, color: '#9CA3AF', marginBottom: 2 },
  priceValue: { fontSize: 15, fontWeight: 'bold', color: '#111827' },
  
  actionButton: {
      backgroundColor: '#F3F4F6',
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 10,
  },
  actionButtonText: { fontSize: 13, fontWeight: 'bold', color: '#374151' },
  trackButton: { backgroundColor: '#10B981' },
  trackButtonText: { color: '#fff' },

  emptyState: { alignItems: 'center', justifyContent: 'center', marginTop: 100 },
  emptyText: { marginTop: 16, color: '#9CA3AF', fontSize: 15 },

  fabContainer: {
      position: 'absolute',
      bottom: 30,
      left: 30,
      flexDirection: 'row',
      alignItems: 'center',
  },
  fabButton: {
      width: 65,
      height: 65,
      borderRadius: 32.5,
      backgroundColor: '#10B981',
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: '#10B981',
      shadowOpacity: 0.4,
      shadowRadius: 10,
      elevation: 8,
      zIndex: 10,
  },
  fabLabel: {
      backgroundColor: 'rgba(16, 185, 129, 0.1)',
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 20,
      marginLeft: -20,
      paddingLeft: 30,
      borderWidth: 1,
      borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  fabLabelText: { color: '#065F46', fontWeight: 'bold', fontSize: 14 },
});
