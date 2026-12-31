import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView, 
  ActivityIndicator,
  Alert,
  Image
} from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';

import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { authService } from '../../../src/services/auth';
import { souqAlmalahService, SouqAlmalahOrder } from '../../../src/services/souq-almalah';
import { BottomNav } from '../../../components/mycomponent/BottomNav';

export default function SouqAlmalahMyOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<SouqAlmalahOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      loadOrders();
    }, [])
  );

  const loadOrders = async () => {
    try {
      setLoading(true);
      const user = await authService.getCurrentUser();
      if (!user) {
        Alert.alert('تنبيه', 'يجب تسجيل الدخول لمشاهدة طلباتك');
        router.push('/account/login');
        return;
      }
      const data = await souqAlmalahService.getMyOrders(user.id);
      setOrders(data);
    } catch (error) {
      console.error('Failed to fetch orders', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      'PENDING': 'بانتظار التأكيد',
      'PAID': 'تم الدفع',
      'SHIPPED': 'تم الشحن',
      'DELIVERED': 'تم الاستلام',
      'CANCELED': 'ملغي'
    };
    return labels[status] || status;
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'PENDING': return '#904D00';
      case 'PAID': return '#006945';
      case 'SHIPPED': return '#0050D4';
      case 'DELIVERED': return '#4D5D73';
      case 'CANCELED': return '#B90035';
      default: return '#203044';
    }
  };

  if (loading) return <ActivityIndicator size="large" color="#904D00" style={{ flex: 1 }} />;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={{ height: 40 }} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-forward" size={24} color="#203044" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>طلباتي في سوق الملح</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {orders.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="clipboard-text-outline" size={80} color="#C9DEFF" />
            <Text style={styles.emptyText}>لا توجد طلبات سابقة</Text>
            <TouchableOpacity 
              style={styles.browseButton}
              onPress={() => router.push('/shein/souq-almalah')}
            >
              <Text style={styles.browseButtonText}>ابدأ التسوق الآن</Text>
            </TouchableOpacity>
          </View>
        ) : (
          orders.map((order) => (
            <View key={order.id} style={styles.orderCard}>
              <View style={styles.orderHeader}>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) + '15' }]}>
                  <Text style={[styles.statusText, { color: getStatusColor(order.status) }]}>
                    {getStatusLabel(order.status)}
                  </Text>
                </View>
                <Text style={styles.orderId}>طلب #{order.id.slice(0, 8)}</Text>
              </View>

              <View style={styles.divider} />

              {order.items.map((item, index) => (
                <TouchableOpacity 
                  key={index} 
                  style={styles.itemRow}
                  onPress={() => router.push(`/shein/souq-almalah/details/${item.product.id}`)}
                >
                  <Image source={{ uri: item.product.images?.[0]?.url }} style={styles.itemImage} />
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName} numberOfLines={1}>{item.product.name}</Text>
                    <Text style={styles.itemDetails}>الكمية: {item.quantity} | المقاس: {item.product.size}</Text>
                  </View>
                  <Ionicons name="chevron-back" size={16} color="#C9DEFF" />
                </TouchableOpacity>
              ))}

              <View style={styles.divider} />

              <View style={styles.orderFooter}>
                <View style={styles.totalBlock}>
                  <Text style={styles.totalLabel}>إجمالي المدفوع</Text>
                  <Text style={styles.totalValue}>{order.finalPrice} ر.س</Text>
                </View>
                <Text style={styles.orderDate}>
                  {new Date(order.createdAt).toLocaleDateString('ar-SA')}
                </Text>
              </View>

              {order.status === 'PENDING' && !order.paymentProofUrl && (
                <TouchableOpacity 
                  style={styles.confirmPaymentButton}
                  onPress={() => router.push({
                    pathname: '/shein/souq-almalah/payment-proof',
                    params: { orderId: order.id, total: order.finalPrice }
                  })}
                >
                  <Ionicons name="card-outline" size={20} color="#904D00" />
                  <Text style={styles.confirmPaymentText}>تأكيد الدفع (إرفاق الإيصال)</Text>
                </TouchableOpacity>
              )}

              {order.paymentProofUrl && order.status === 'PENDING' && (
                <View style={styles.proofSentBadge}>
                  <Ionicons name="checkmark-circle" size={16} color="#904D00" />
                  <Text style={styles.proofSentText}>تم إرسال إثبات الدفع - قيد المراجعة</Text>
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>
      <BottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6FF' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 60,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#EAF1FF',
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#203044' },

  scrollContent: { padding: 16 },
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#EAF1FF',
  },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  orderId: { fontSize: 15, fontWeight: 'bold', color: '#203044' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 12, fontWeight: 'bold' },

  divider: { height: 1, backgroundColor: '#EAF1FF', marginVertical: 12 },

  itemRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  itemImage: { width: 50, height: 60, borderRadius: 8, backgroundColor: '#F4F6FF' },
  itemInfo: { flex: 1, marginRight: 12, alignItems: 'flex-end' },
  itemName: { fontSize: 13, fontWeight: 'bold', color: '#203044' },
  itemDetails: { fontSize: 11, color: '#68788F', marginTop: 2 },

  orderFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalBlock: { alignItems: 'flex-end' },
  totalLabel: { fontSize: 11, color: '#68788F' },
  totalValue: { fontSize: 16, fontWeight: 'bold', color: '#904D00' },
  orderDate: { fontSize: 12, color: '#68788F' },

  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40, marginTop: 100 },
  emptyText: { marginTop: 20, fontSize: 18, color: '#4D5D73', fontWeight: '500' },
  browseButton: {
    marginTop: 30,
    backgroundColor: '#FFDCC3',
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 12,
  },
  browseButtonText: { color: '#904D00', fontWeight: 'bold', fontSize: 16 },
  confirmPaymentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFDCC3',
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#904D00',
    gap: 8,
  },
  confirmPaymentText: {
    color: '#904D00',
    fontWeight: 'bold',
    fontSize: 14,
  },
  proofSentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EAF1FF',
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 12,
    gap: 6,
  },
  proofSentText: {
    color: '#904D00',
    fontSize: 13,
    fontWeight: '500',
  },
});
