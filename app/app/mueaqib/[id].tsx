import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Linking,
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  Platform,
  RefreshControl,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { mueaqibService } from '../../src/services/mueaqib';
import { authService } from '../../src/services/auth';
import { fixImageUrl } from '../../src/services/api';

function getStatusMeta(status: string) {
  switch (status) {
    case 'PENDING':
      return { bg: '#FFDCC3', text: '#904D00', label: 'قيد الانتظار', icon: 'time-outline' };
    case 'ACCEPTED':
      return { bg: '#C4D0FF', text: '#003EA9', label: 'تم القبول', icon: 'checkmark-circle-outline' };
    case 'IN_PROGRESS':
      return { bg: '#EADDFF', text: '#25005A', label: 'جاري التنفيذ', icon: 'sync-outline' };
    case 'COMPLETED':
      return { bg: '#C9FFDF', text: '#005C3C', label: 'مكتمل', icon: 'checkmark-done-circle-outline' };
    case 'CANCELLED':
      return { bg: '#FFEFEF', text: '#B90035', label: 'ملغي', icon: 'close-circle-outline' };
    default:
      return { bg: '#EAF1FF', text: '#203044', label: status, icon: 'ellipse-outline' };
  }
}

export default function RequestDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [request, setRequest] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    loadRequest();
    authService.getCurrentUser().then((u) => setUserId(u?.id || null));
  }, [id]);

  const loadRequest = async (isPull = false) => {
    if (isPull) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await mueaqibService.getRequest(String(id));
      setRequest(data);
    } catch {
      Alert.alert('خطأ', 'تعذّر تحميل تفاصيل الطلب');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const normalizePhoneForWhatsApp = (raw: string) => {
    let digits = raw.replace(/[^0-9]/g, '');
    if (digits.startsWith('05') && digits.length === 10) {
      digits = '966' + digits.slice(1);
    } else if (digits.startsWith('5') && digits.length === 9) {
      digits = '966' + digits;
    } else if (digits.startsWith('00')) {
      digits = digits.slice(2);
    }
    return digits;
  };

  const handleWhatsApp = (phone?: string) => {
    if (!phone) return;
    const clean = normalizePhoneForWhatsApp(phone);
    Linking.openURL(`https://wa.me/${clean}`).catch(() => {
      Alert.alert('تنبيه', 'تعذّر فتح تطبيق واتساب');
    });
  };

  const handleCall = (phone?: string) => {
    if (!phone) return;
    Linking.openURL(`tel:${phone}`).catch(() => {
      Alert.alert('تنبيه', 'تعذّر إجراء المكالمة');
    });
  };

  const handleUpdateStatus = async (newStatus: string, note: string) => {
    if (!request?.id) return;
    setUpdatingStatus(true);
    try {
      await mueaqibService.updateStatus(request.id, newStatus, note);
      await loadRequest(true);
      Alert.alert('تم التحديث', 'تم تحديث حالة الطلب بنجاح');
    } catch {
      Alert.alert('خطأ', 'فشل تحديث حالة الطلب');
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <StatusBar style="dark" />
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-forward" size={20} color="#203044" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>تفاصيل الطلب</Text>
          <View style={{ width: 38 }} />
        </View>
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#006945" />
          <Text style={styles.centerText}>جاري تحميل تفاصيل الطلب...</Text>
        </View>
      </View>
    );
  }

  if (!request) {
    return (
      <View style={styles.container}>
        <StatusBar style="dark" />
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-forward" size={20} color="#203044" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>تفاصيل الطلب</Text>
          <View style={{ width: 38 }} />
        </View>
        <View style={styles.centerBox}>
          <Ionicons name="alert-circle-outline" size={44} color="#B90035" />
          <Text style={styles.centerText}>الطلب غير موجود</Text>
        </View>
      </View>
    );
  }

  const statusMeta = getStatusMeta(request.status);
  const isAssignedMoaqeb = Boolean(userId && request.moaqebId === userId);
  const isClient = Boolean(userId && request.userId === userId);

  const clientName = request.contactName || request.user?.name || 'عميل';
  const clientPhone = request.contactPhone || request.user?.phone || '';
  const clientCity = request.contactCity || '';

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Compact Stitch Vibrant Oasis Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-forward" size={20} color="#203044" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>تفاصيل الطلب</Text>
          <Text style={styles.headerSub} numberOfLines={1}>
            {request.service?.name || 'خدمة تعقيب'}
          </Text>
        </View>
        <TouchableOpacity style={styles.headerBtn} onPress={() => loadRequest(true)}>
          <Ionicons name="refresh" size={18} color="#006945" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadRequest(true)}
            colors={['#006945']}
          />
        }
      >
        {/* Hero Status Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View style={styles.serviceIconCircle}>
              <Ionicons
                name={(request.service?.icon || 'document-text-outline') as any}
                size={26}
                color="#006945"
              />
            </View>
            <View style={styles.heroTitleCol}>
              <Text style={styles.heroServiceName}>{request.service?.name || 'خدمة تعقيب'}</Text>
              <Text style={styles.heroDate}>
                {new Date(request.createdAt).toLocaleDateString('ar-SA', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </Text>
            </View>
          </View>

          <View style={[styles.statusPill, { backgroundColor: statusMeta.bg }]}>
            <Ionicons name={statusMeta.icon as any} size={15} color={statusMeta.text} />
            <Text style={[styles.statusPillText, { color: statusMeta.text }]}>
              {statusMeta.label}
            </Text>
          </View>
        </View>

        {/* Description Card */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>تفاصيل المعاملة</Text>
          <Text style={styles.descText}>{request.description}</Text>
        </View>

        {/* Client Contact Card (visible to Moaqeb or Client) */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>بيانات طالب الخدمة</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoValue}>{clientName}</Text>
            <Text style={styles.infoLabel}>الاسم</Text>
          </View>
          {!!clientPhone && (
            <View style={styles.infoRow}>
              <Text style={styles.infoValue}>{clientPhone}</Text>
              <Text style={styles.infoLabel}>رقم التواصل</Text>
            </View>
          )}
          {!!clientCity && (
            <View style={styles.infoRow}>
              <Text style={styles.infoValue}>{clientCity}</Text>
              <Text style={styles.infoLabel}>المدينة</Text>
            </View>
          )}

          {!!clientPhone && !isClient && (
            <View style={styles.contactActionsRow}>
              <TouchableOpacity
                style={styles.whatsappBtn}
                onPress={() => handleWhatsApp(clientPhone)}
              >
                <Ionicons name="logo-whatsapp" size={18} color="#FFFFFF" />
                <Text style={styles.actionBtnText}>واتساب العميل</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.callBtn}
                onPress={() => handleCall(clientPhone)}
              >
                <Ionicons name="call-outline" size={18} color="#FFFFFF" />
                <Text style={styles.actionBtnText}>اتصال</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Assigned Moaqeb Card */}
        {request.moaqeb && (
          <View style={styles.card}>
            <Text style={styles.cardHeading}>المعقّب المكلّف بالطلب</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoValue}>{request.moaqeb.name}</Text>
              <Text style={styles.infoLabel}>اسم المعقّب</Text>
            </View>
            {!!request.moaqeb.phone && (
              <View style={styles.contactActionsRow}>
                <TouchableOpacity
                  style={styles.whatsappBtn}
                  onPress={() => handleWhatsApp(request.moaqeb.phone)}
                >
                  <Ionicons name="logo-whatsapp" size={18} color="#FFFFFF" />
                  <Text style={styles.actionBtnText}>تواصل واتساب</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.callBtn}
                  onPress={() => handleCall(request.moaqeb.phone)}
                >
                  <Ionicons name="call-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.actionBtnText}>اتصال</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {/* Moaqeb Status Controls */}
        {isAssignedMoaqeb && request.status !== 'COMPLETED' && request.status !== 'CANCELLED' && (
          <View style={styles.card}>
            <Text style={styles.cardHeading}>تحديث حالة الطلب</Text>
            <View style={styles.moaqebBtnsRow}>
              {request.status !== 'IN_PROGRESS' && (
                <TouchableOpacity
                  style={[styles.statusActionBtn, { backgroundColor: '#732EE4' }]}
                  disabled={updatingStatus}
                  onPress={() => handleUpdateStatus('IN_PROGRESS', 'بدأ المعقّب تنفيذ المعاملة')}
                >
                  <Ionicons name="sync-outline" size={16} color="#FFFFFF" />
                  <Text style={styles.actionBtnText}>بدء التنفيذ</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={[styles.statusActionBtn, { backgroundColor: '#006945' }]}
                disabled={updatingStatus}
                onPress={() => handleUpdateStatus('COMPLETED', 'تم إنجاز المعاملة بنجاح')}
              >
                <Ionicons name="checkmark-done" size={16} color="#FFFFFF" />
                <Text style={styles.actionBtnText}>إكمال الطلب</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Attachments */}
        {Array.isArray(request.attachments) && request.attachments.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardHeading}>المرفقات ({request.attachments.length})</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
              {request.attachments.map((file: any, index: number) => (
                <TouchableOpacity
                  key={file.id || index}
                  style={styles.attachmentThumb}
                  onPress={() => Linking.openURL(fixImageUrl(file.url))}
                >
                  <Image
                    source={{ uri: fixImageUrl(file.url) }}
                    style={styles.attachmentImg}
                    resizeMode="cover"
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Status Timeline Logs */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>سجل متابعة الطلب</Text>
          {Array.isArray(request.logs) && request.logs.length > 0 ? (
            <View style={styles.timeline}>
              {request.logs.map((log: any, index: number) => {
                const lm = getStatusMeta(log.status);
                const isLast = index === request.logs.length - 1;
                return (
                  <View key={log.id || index} style={styles.timelineRow}>
                    <View style={styles.timelineContent}>
                      <Text style={styles.timelineTitle}>{lm.label}</Text>
                      {!!log.note && <Text style={styles.timelineNote}>{log.note}</Text>}
                      <Text style={styles.timelineDate}>
                        {new Date(log.createdAt).toLocaleString('ar-SA')}
                      </Text>
                    </View>
                    <View style={styles.timelineRail}>
                      <View style={[styles.timelineDot, { backgroundColor: lm.text }]} />
                      {!isLast && <View style={styles.timelineLine} />}
                    </View>
                  </View>
                );
              })}
            </View>
          ) : (
            <Text style={styles.emptyLogs}>لا توجد تحديثات إضافية بعد.</Text>
          )}
        </View>
      </ScrollView>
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
    paddingHorizontal: 8,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#203044',
  },
  headerSub: {
    fontSize: 12,
    color: '#006945',
    fontWeight: '600',
    marginTop: 1,
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  centerText: {
    fontSize: 14,
    color: '#4D5D73',
    fontWeight: '600',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 12,
  },
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#C9DEFF',
    padding: 16,
    gap: 14,
  },
  heroTopRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
  },
  serviceIconCircle: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: '#E6FFF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitleCol: {
    flex: 1,
    alignItems: 'flex-end',
  },
  heroServiceName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#203044',
    textAlign: 'right',
  },
  heroDate: {
    fontSize: 12,
    color: '#68788F',
    marginTop: 2,
  },
  statusPill: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
  },
  statusPillText: {
    fontSize: 12,
    fontWeight: '800',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#C9DEFF',
    padding: 16,
    gap: 10,
  },
  cardHeading: {
    fontSize: 14,
    fontWeight: '800',
    color: '#203044',
    textAlign: 'right',
    borderBottomWidth: 1,
    borderBottomColor: '#EAF1FF',
    paddingBottom: 8,
  },
  descText: {
    fontSize: 14,
    color: '#203044',
    textAlign: 'right',
    lineHeight: 22,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  infoLabel: {
    fontSize: 13,
    color: '#68788F',
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 14,
    color: '#203044',
    fontWeight: '700',
  },
  contactActionsRow: {
    flexDirection: 'row-reverse',
    gap: 10,
    marginTop: 6,
  },
  whatsappBtn: {
    flex: 1,
    backgroundColor: '#25D366',
    paddingVertical: 11,
    borderRadius: 11,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  callBtn: {
    flex: 1,
    backgroundColor: '#0050D4',
    paddingVertical: 11,
    borderRadius: 11,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  moaqebBtnsRow: {
    flexDirection: 'row-reverse',
    gap: 10,
  },
  statusActionBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 11,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  attachmentThumb: {
    width: 84,
    height: 84,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#C9DEFF',
    backgroundColor: '#EAF1FF',
  },
  attachmentImg: {
    width: '100%',
    height: '100%',
  },
  timeline: {
    gap: 4,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 12,
  },
  timelineContent: {
    flex: 1,
    alignItems: 'flex-end',
    paddingBottom: 14,
  },
  timelineTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#203044',
  },
  timelineNote: {
    fontSize: 12,
    color: '#4D5D73',
    textAlign: 'right',
    marginTop: 2,
  },
  timelineDate: {
    fontSize: 11,
    color: '#68788F',
    marginTop: 3,
  },
  timelineRail: {
    width: 18,
    alignItems: 'center',
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 4,
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: '#DCE9FF',
    marginTop: 4,
  },
  emptyLogs: {
    fontSize: 13,
    color: '#68788F',
    textAlign: 'right',
  },
});
