
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Image, SafeAreaView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { authService, User } from '../../../../src/services/auth';
import { sheinService, SheinOrder } from '../../../../src/services/shein';

export default function SheinOrderDetailsPage() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [order, setOrder] = useState<SheinOrder | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, [id]);

  const checkAuth = async () => {
    const currentUser = await authService.getCurrentUser();
    setUser(currentUser);
    if (currentUser) {
      fetchOrderDetails(id as string);
    }
  };

  const fetchOrderDetails = async (orderId: string) => {
    try {
      setLoading(true);
      // Re-fetching all orders and finding the one (simplest for now)
      const user = await authService.getCurrentUser();
      if (user) {
          const data = await sheinService.getUserOrders(user.id);
          const found = data.find((o: SheinOrder) => o.id === orderId);
          setOrder(found || null);
      }
    } catch (error) {
      console.error('Failed to fetch order details', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      'PENDING': 'في انتظار المراجعة',
      'PAYMENT_PENDING': 'جاري التحقق من الدفع',
      'PAID': 'تم الدفع',
      'PURCHASED': 'تم الشراء من شي ان',
      'SHIPPED_TO_KSA': 'مشحون إلى السعودية',
      'IN_KSA': 'وصل السعودية',
      'SHIPPED_TO_YEMEN': 'في الطريق لليمن',
      'READY_FOR_PICKUP': 'جاهز للاستلام',
      'DELIVERED': 'تم التسليم',
      'CANCELLED': 'ملغي'
    };
    return labels[status] || status;
  };

  const handleUploadProof = () => {
      Alert.prompt('إرفاق إثبات الدفع', 'أدخل رابط الصورة (تجريبي)', [
          { text: 'إلغاء' },
          { text: 'إرسال', onPress: async (url: string | undefined) => {
              if(!url || !order || !user) return;
              try {
                  await sheinService.uploadPaymentProof(order.id, user.id, url);
                  Alert.alert('تم', 'تم إرفاق الإثبات بنجاح');
                  fetchOrderDetails(order.id);
              } catch (e) {
                  Alert.alert('خطأ', 'فشل العملية');
              }
          }}
      ]);
  };

  const handleConfirmDelivery = () => {
      Alert.alert('تأكيد الاستلام', 'هل استلمت الشحنة بحالة جيدة؟', [
          { text: 'لا' },
          { text: 'نعم', onPress: async () => {
              if(!order || !user) return;
              try {
                  await sheinService.confirmDelivery(order.id, user.id);
                  Alert.alert('تم المكتمل', 'شكراً لك على استخدام خدماتنا');
                  fetchOrderDetails(order.id);
              } catch (e) {
                  Alert.alert('خطأ', 'فشل العملية');
              }
          }}
      ]);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#10B981" />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.emptyContainer}>
        <Text>الطلب غير موجود</Text>
        <TouchableOpacity onPress={() => router.back()}>
            <Text style={{ marginTop: 20, color: '#10B981' }}>العودة</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-forward" size={28} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>تفاصيل الطلب</Text>
        <TouchableOpacity style={styles.iconButton}>
            <Ionicons name="share-social-outline" size={24} color="#000" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Status Card */}
        <View style={styles.statusCard}>
            <View style={styles.statusHeader}>
                <Text style={styles.orderId}>طلب رقم #{order.id.slice(0, 8)}</Text>
                <View style={[styles.statusBadge, { backgroundColor: '#F3F4F6' }]}>
                    <Text style={styles.statusText}>{getStatusLabel(order.status)}</Text>
                </View>
            </View>
            <Text style={styles.orderDate}>{new Date(order.createdAt).toLocaleString('ar-SA')}</Text>
        </View>

        {/* Tracking Timeline (Simplified) */}
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>تتبع الطلب</Text>
            <View style={styles.timeline}>
                <View style={styles.timelineItem}>
                    <View style={[styles.timelineDot, styles.activeDot]} />
                    <View style={styles.timelineContent}>
                        <Text style={styles.timelineTitle}>تم تقديم الطلب</Text>
                        <Text style={styles.timelineDesc}>تاريخ: {new Date(order.createdAt).toLocaleDateString()}</Text>
                    </View>
                </View>
                {order.status !== 'PENDING' && (
                    <View style={styles.timelineItem}>
                        <View style={[styles.timelineDot, styles.activeDot]} />
                        <View style={styles.timelineContent}>
                            <Text style={styles.timelineTitle}>تم مراجعة الطلب</Text>
                            <Text style={styles.timelineDesc}>بانتظار تأكيد الدفع من قبلكم</Text>
                        </View>
                    </View>
                )}
            </View>
        </View>

        {/* Order Items Summary */}
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>محتوى السلة</Text>
            <TouchableOpacity style={styles.linkCard} onPress={() => Alert.alert('الرابط', order.cartLink)}>
                <Ionicons name="link" size={20} color="#3B82F6" />
                <Text style={styles.linkText} numberOfLines={1}>{order.cartLink}</Text>
                <Ionicons name="chevron-back" size={16} color="#9CA3AF" />
            </TouchableOpacity>
            {order.description && (
                <Text style={styles.descriptionText}>{order.description}</Text>
            )}
        </View>

        {/* Price Breakdown */}
        {order.totalPrice && (
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>تفاصيل التكلفة</Text>
                <View style={styles.priceCard}>
                    <View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>قيمة المنتجات</Text>
                        <Text style={styles.priceValue}>{order.totalPrice} {order.currency}</Text>
                    </View>
                    <View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>رسوم الخدمة</Text>
                        <Text style={styles.priceValue}>{order.appFee} {order.currency}</Text>
                    </View>
                    <View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>رسوم الشحن</Text>
                        <Text style={styles.priceValue}>{order.shippingFee || 0} {order.currency}</Text>
                    </View>
                    <View style={[styles.priceRow, styles.totalRow]}>
                        <Text style={styles.totalLabel}>الإجمالي المطلوب</Text>
                        <Text style={styles.totalValue}>{order.finalPrice} {order.currency}</Text>
                    </View>
                </View>
            </View>
        )}

        {/* Actions */}
        <View style={styles.actions}>
            {order.status === 'PENDING' && order.totalPrice && (
                <TouchableOpacity style={styles.primaryButton} onPress={handleUploadProof}>
                    <Text style={styles.primaryButtonText}>إرفاق إثبات الدفع</Text>
                </TouchableOpacity>
            )}
            
            {order.status === 'READY_FOR_PICKUP' && (
                <TouchableOpacity style={[styles.primaryButton, { backgroundColor: '#10B981' }]} onPress={handleConfirmDelivery}>
                    <Text style={styles.primaryButtonText}>تأكيد الاستلام</Text>
                </TouchableOpacity>
            )}

            {order.yemenShipmentDetails && (
                <View style={styles.deliveryInfoCard}>
                    <Text style={styles.infoTitle}>معلومات المندوب والتوصيل</Text>
                    <View style={styles.infoRow}>
                        <Ionicons name="person-outline" size={16} color="#4B5563" />
                        <Text style={styles.infoText}>{JSON.parse(order.yemenShipmentDetails).deliveryPersonName}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Ionicons name="call-outline" size={16} color="#4B5563" />
                        <Text style={styles.infoText}>{JSON.parse(order.yemenShipmentDetails).deliveryPersonPhone}</Text>
                    </View>
                </View>
            )}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 60,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#000' },
  backButton: { padding: 4 },
  iconButton: { padding: 8 },
  content: { padding: 16 },

  statusCard: {
      backgroundColor: '#fff',
      borderRadius: 16,
      padding: 16,
      marginBottom: 20,
      borderWidth: 1,
      borderColor: '#F3F4F6',
  },
  statusHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  orderId: { fontSize: 16, fontWeight: 'bold', color: '#111827' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 12, fontWeight: '600', color: '#4B5563' },
  orderDate: { fontSize: 12, color: '#9CA3AF', textAlign: 'right' },

  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#111827', marginBottom: 16, textAlign: 'right' },
  
  timeline: { borderRightWidth: 2, borderRightColor: '#E5E7EB', marginRight: 10, paddingRight: 20 },
  timelineItem: { marginBottom: 20, position: 'relative' },
  timelineDot: {
      position: 'absolute',
      right: -27,
      top: 5,
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor: '#E5E7EB',
      borderWidth: 2,
      borderColor: '#fff',
  },
  activeDot: { backgroundColor: '#10B981' },
  timelineContent: { alignItems: 'flex-end' },
  timelineTitle: { fontSize: 14, fontWeight: 'bold', color: '#111827' },
  timelineDesc: { fontSize: 12, color: '#6B7280' },

  linkCard: {
      flexDirection: 'row-reverse',
      backgroundColor: '#fff',
      padding: 16,
      borderRadius: 12,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: '#E5E7EB',
  },
  linkText: { flex: 1, marginHorizontal: 12, textAlign: 'right', color: '#3B82F6', fontSize: 14 },
  descriptionText: { marginTop: 12, textAlign: 'right', color: '#4B5563', fontSize: 14 },

  priceCard: {
      backgroundColor: '#fff',
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: '#F3F4F6',
  },
  priceRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', marginBottom: 12 },
  priceLabel: { color: '#6B7280', fontSize: 14 },
  priceValue: { fontWeight: 'bold', color: '#111827' },
  totalRow: { borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: 12, marginTop: 4 },
  totalLabel: { fontWeight: 'bold', color: '#111827', fontSize: 16 },
  totalValue: { fontWeight: 'bold', color: '#10B981', fontSize: 18 },

  actions: { marginTop: 10 },
  primaryButton: {
      backgroundColor: '#10B981',
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: 'center',
      shadowColor: '#10B981',
      shadowOpacity: 0.2,
      shadowRadius: 10,
      elevation: 4,
  },
  primaryButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

  deliveryInfoCard: {
      backgroundColor: '#EFF6FF',
      borderRadius: 16,
      padding: 16,
      marginTop: 16,
      borderWidth: 1,
      borderColor: '#DBEAFE',
  },
  infoTitle: { fontSize: 14, fontWeight: 'bold', color: '#1E40AF', marginBottom: 12, textAlign: 'right' },
  infoRow: { flexDirection: 'row-reverse', alignItems: 'center', marginBottom: 8 },
  infoText: { marginRight: 8, color: '#1F2937', fontSize: 14 },
});
