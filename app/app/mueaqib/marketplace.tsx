import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Platform,
  Modal,
  StyleSheet,
  Linking,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { mueaqibService } from '../../src/services/mueaqib';

export default function Marketplace() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'available' | 'my_tasks'>('available');
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [moaqebStatus, setMoaqebStatus] = useState<{ isMoaqeb: boolean; services: any[] }>({
    isMoaqeb: false,
    services: [],
  });
  const [checkingRole, setCheckingRole] = useState(true);

  // Status Modal State
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    mueaqibService
      .getMyMoaqebStatus()
      .then((res) => {
        setMoaqebStatus(res);
        setCheckingRole(false);
        if (res.isMoaqeb) {
          loadRequests();
        } else {
          setLoading(false);
        }
      })
      .catch(() => {
        setCheckingRole(false);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (moaqebStatus.isMoaqeb) {
      loadRequests();
    }
  }, [activeTab]);

  const loadRequests = async () => {
    setLoading(true);
    try {
      const data =
        activeTab === 'available'
          ? await mueaqibService.getMarketplaceRequests()
          : await mueaqibService.getMoaqebTasks();
      setRequests(Array.isArray(data) ? data : []);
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
      Alert.alert('تم بنجاح', 'تم قبول المهمة وإضافتها إلى مهامك', [
        { text: 'حسناً', onPress: () => loadRequests() },
      ]);
    } catch (e: any) {
      const msg = e?.response?.data?.message || 'فشل قبول المهمة — قد تكون مقبولة بالفعل';
      Alert.alert('تنبيه', String(msg));
    }
  };

  const handleUpdateStatus = async (status: string) => {
    if (!selectedTaskId) return;
    setUpdating(true);
    try {
      await mueaqibService.updateStatus(selectedTaskId, status, 'تم التحديث من بوابة المعقّبين');
      setStatusModalVisible(false);
      loadRequests();
      Alert.alert('تم بنجاح', 'تم تحديث حالة الطلب');
    } catch {
      Alert.alert('خطأ', 'فشل تحديث الحالة');
    } finally {
      setUpdating(false);
    }
  };

  const handleWhatsApp = (rawPhone?: string) => {
    if (!rawPhone) return;
    let digits = rawPhone.replace(/[^0-9]/g, '');
    if (digits.startsWith('05') && digits.length === 10) digits = '966' + digits.slice(1);
    else if (digits.startsWith('5') && digits.length === 9) digits = '966' + digits;
    Linking.openURL(`https://wa.me/${digits}`).catch(() => {
      Alert.alert('تنبيه', 'تعذّر فتح واتساب');
    });
  };

  const getStatusMeta = (status: string) => {
    switch (status) {
      case 'ACCEPTED':
        return { bg: '#C4D0FF', text: '#003EA9', label: 'مقبولة' };
      case 'IN_PROGRESS':
        return { bg: '#EADDFF', text: '#25005A', label: 'جاري التنفيذ' };
      case 'COMPLETED':
        return { bg: '#C9FFDF', text: '#005C3C', label: 'مكتملة' };
      default:
        return { bg: '#FFDCC3', text: '#904D00', label: 'قيد الانتظار' };
    }
  };

  if (checkingRole) {
    return (
      <View style={styles.container}>
        <StatusBar style="dark" />
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#006945" />
        </View>
      </View>
    );
  }

  if (!moaqebStatus.isMoaqeb) {
    return (
      <View style={styles.container}>
        <StatusBar style="dark" />
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-forward" size={20} color="#203044" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>بوابة المعقّبين</Text>
          <View style={{ width: 38 }} />
        </View>
        <View style={styles.centerBox}>
          <View style={styles.lockedCard}>
            <Ionicons name="lock-closed-outline" size={44} color="#006945" />
            <Text style={styles.lockedTitle}>بوابة مخصّصة للمعقّبين المعتمدين</Text>
            <Text style={styles.lockedText}>
              هذه البوابة متاحة فقط للحسابات المعيّنة كمعقّبين من قِبل إدارة التطبيق.
            </Text>
            <TouchableOpacity style={styles.backHomeBtn} onPress={() => router.back()}>
              <Text style={styles.backHomeText}>العودة</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  const renderItem = ({ item }: { item: any }) => {
    const clientName = item.contactName || item.user?.name || 'عميل';
    const clientPhone = item.contactPhone || item.user?.phone || '';
    const st = getStatusMeta(item.status);

    return (
      <View style={styles.taskCard}>
        <View style={styles.taskTopRow}>
          <Text style={styles.taskDate}>
            {new Date(item.createdAt).toLocaleDateString('ar-SA')}
          </Text>
          <View style={styles.serviceChip}>
            <Text style={styles.serviceChipText}>{item.service?.name || 'خدمة تعقيب'}</Text>
          </View>
        </View>

        <Text style={styles.taskDesc} numberOfLines={3}>
          {item.description}
        </Text>

        <View style={styles.clientRow}>
          <Text style={styles.clientText}>
            {clientName} {clientPhone ? `• ${clientPhone}` : ''}
          </Text>
          <Ionicons name="person-outline" size={14} color="#4D5D73" />
        </View>

        <View style={styles.taskFooter}>
          <TouchableOpacity
            style={styles.detailsLinkBtn}
            onPress={() => router.push(`/mueaqib/${item.id}`)}
          >
            <Text style={styles.detailsLinkText}>التفاصيل</Text>
          </TouchableOpacity>

          <View style={styles.taskActionsRight}>
            {!!clientPhone && activeTab === 'my_tasks' && (
              <TouchableOpacity
                style={styles.waIconBtn}
                onPress={() => handleWhatsApp(clientPhone)}
              >
                <Ionicons name="logo-whatsapp" size={18} color="#FFFFFF" />
              </TouchableOpacity>
            )}
            {activeTab === 'available' ? (
              <TouchableOpacity
                style={styles.acceptBtn}
                onPress={() => handleAccept(item.id)}
              >
                <Ionicons name="checkmark-circle-outline" size={16} color="#FFFFFF" />
                <Text style={styles.acceptBtnText}>قبول المهمة</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.statusBtn, { backgroundColor: st.bg }]}
                onPress={() => {
                  setSelectedTaskId(item.id);
                  setStatusModalVisible(true);
                }}
              >
                <Ionicons name="create-outline" size={15} color={st.text} />
                <Text style={[styles.statusBtnText, { color: st.text }]}>{st.label}</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-forward" size={20} color="#203044" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>بوابة المعقّبين</Text>
          <Text style={styles.headerSub}>إدارة الطلبات المصرّح بها ومهامك</Text>
        </View>
        <TouchableOpacity style={styles.headerBtn} onPress={loadRequests}>
          <Ionicons name="refresh" size={18} color="#006945" />
        </TouchableOpacity>
      </View>

      {/* Assigned Services Chips */}
      {moaqebStatus.services.length > 0 && (
        <View style={styles.assignedBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.assignedScroll}
          >
            {moaqebStatus.services.map((s) => (
              <View key={s.id} style={styles.assignedChip}>
                <Ionicons name="checkmark-circle" size={13} color="#006945" />
                <Text style={styles.assignedChipText}>{s.name}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Segmented Tabs */}
      <View style={styles.tabsWrapper}>
        <View style={styles.tabsPill}>
          <TouchableOpacity
            style={[styles.tabItem, activeTab === 'available' && styles.activeTabItem]}
            onPress={() => setActiveTab('available')}
          >
            <Text style={[styles.tabText, activeTab === 'available' && styles.activeTabText]}>
              الطلبات المتاحة
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabItem, activeTab === 'my_tasks' && styles.activeTabItem]}
            onPress={() => setActiveTab('my_tasks')}
          >
            <Text style={[styles.tabText, activeTab === 'my_tasks' && styles.activeTabText]}>
              مهامي المسندة
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading && !refreshing ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#006945" />
        </View>
      ) : (
        <FlatList
          data={requests}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadRequests();
              }}
              colors={['#006945']}
            />
          }
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="briefcase-outline" size={40} color="#68788F" />
              <Text style={styles.emptyText}>
                {activeTab === 'available'
                  ? 'لا توجد طلبات متاحة حالياً ضمن خدماتك المصرّح بها'
                  : 'لا توجد مهام مسندة إليك حالياً'}
              </Text>
            </View>
          }
        />
      )}

      {/* Status Modal */}
      <Modal
        visible={statusModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setStatusModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setStatusModalVisible(false)}>
                <Ionicons name="close" size={22} color="#203044" />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>تحديث حالة الطلب</Text>
            </View>

            {['ACCEPTED', 'IN_PROGRESS', 'COMPLETED'].map((status) => {
              const st = getStatusMeta(status);
              return (
                <TouchableOpacity
                  key={status}
                  disabled={updating}
                  onPress={() => handleUpdateStatus(status)}
                  style={[styles.modalOption, { backgroundColor: st.bg }]}
                >
                  <Ionicons name="checkmark-circle" size={18} color={st.text} />
                  <Text style={[styles.modalOptionText, { color: st.text }]}>{st.label}</Text>
                </TouchableOpacity>
              );
            })}

            {updating && <ActivityIndicator color="#006945" style={{ marginTop: 10 }} />}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6FF',
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 52 : 38,
    paddingBottom: 12,
    paddingHorizontal: 16,
    backgroundColor: '#F4F6FF',
    borderBottomWidth: 1,
    borderBottomColor: '#C9DEFF',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#C9DEFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#203044',
  },
  headerSub: {
    fontSize: 11,
    color: '#006945',
    fontWeight: '600',
    marginTop: 1,
  },
  assignedBar: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE9FF',
    backgroundColor: '#FFFFFF',
  },
  assignedScroll: {
    paddingHorizontal: 16,
    gap: 8,
    flexDirection: 'row-reverse',
  },
  assignedChip: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#E6FFF5',
    borderWidth: 1,
    borderColor: '#C9FFDF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  assignedChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#005C3C',
  },
  tabsWrapper: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 6,
  },
  tabsPill: {
    flexDirection: 'row-reverse',
    backgroundColor: '#EAF1FF',
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: '#C9DEFF',
  },
  tabItem: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 9,
    alignItems: 'center',
  },
  activeTabItem: {
    backgroundColor: '#006945',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4D5D73',
  },
  activeTabText: {
    color: '#FFFFFF',
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
    gap: 12,
  },
  taskCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#C9DEFF',
    padding: 14,
    gap: 10,
  },
  taskTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskDate: {
    fontSize: 11,
    color: '#68788F',
  },
  serviceChip: {
    backgroundColor: '#E6FFF5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  serviceChipText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#005C3C',
  },
  taskDesc: {
    fontSize: 14,
    color: '#203044',
    textAlign: 'right',
    lineHeight: 21,
  },
  clientRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 6,
  },
  clientText: {
    fontSize: 12,
    color: '#4D5D73',
    fontWeight: '600',
  },
  taskFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#EAF1FF',
    paddingTop: 10,
  },
  detailsLinkBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
    backgroundColor: '#EAF1FF',
  },
  detailsLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#203044',
  },
  taskActionsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  waIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#25D366',
    alignItems: 'center',
    justifyContent: 'center',
  },
  acceptBtn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#006945',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  acceptBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  statusBtn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  statusBtnText: {
    fontSize: 12,
    fontWeight: '800',
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  lockedCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#C9DEFF',
    padding: 24,
    alignItems: 'center',
    width: '100%',
    gap: 10,
  },
  lockedTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#203044',
    textAlign: 'center',
  },
  lockedText: {
    fontSize: 13,
    color: '#4D5D73',
    textAlign: 'center',
    lineHeight: 20,
  },
  backHomeBtn: {
    backgroundColor: '#006945',
    paddingHorizontal: 24,
    paddingVertical: 11,
    borderRadius: 9999,
    marginTop: 6,
  },
  backHomeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  emptyBox: {
    alignItems: 'center',
    marginTop: 48,
    gap: 10,
  },
  emptyText: {
    fontSize: 13,
    color: '#68788F',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 15, 33, 0.55)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#C9DEFF',
    padding: 20,
    gap: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#203044',
  },
  modalOption: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
  },
  modalOptionText: {
    fontSize: 14,
    fontWeight: '800',
  },
});
