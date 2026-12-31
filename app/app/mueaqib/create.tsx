import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { mueaqibService } from '../../src/services/mueaqib';
import { authService } from '../../src/services/auth';

export default function CreateMueaqibRequestScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    serviceId?: string;
    serviceName?: string;
    serviceDescription?: string;
    serviceIcon?: string;
  }>();

  const serviceId = String(params.serviceId || '');
  const [serviceName, setServiceName] = useState(String(params.serviceName || 'خدمة تعقيب'));
  const [serviceDescription, setServiceDescription] = useState(
    String(params.serviceDescription || ''),
  );
  const [serviceIcon, setServiceIcon] = useState(
    String(params.serviceIcon || 'document-text-outline'),
  );

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactCity, setContactCity] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState<any | null>(null);

  useEffect(() => {
    // Load logged-in user info if available (guest users can submit freely)
    authService
      .getCurrentUser()
      .then((user) => {
        if (user) {
          setIsLoggedIn(true);
          if (user.name) setContactName(user.name);
          if (user.phone) setContactPhone(user.phone);
        }
      })
      .catch(() => {});

    // If description wasn't passed via params, fetch service details from API
    if (serviceId && !params.serviceDescription) {
      mueaqibService
        .getServices()
        .then((list: any[]) => {
          const found = list.find((s) => s.id === serviceId);
          if (found) {
            setServiceName(found.name || serviceName);
            setServiceDescription(found.description || '');
            if (found.icon) setServiceIcon(found.icon);
          }
        })
        .catch(() => {});
    }
  }, [serviceId]);

  const handleSubmit = async () => {
    if (!serviceId) {
      Alert.alert('تنبيه', 'لم يتم تحديد الخدمة المطلوبة، يرجى العودة واختيار الخدمة.');
      return;
    }
    if (!contactName.trim()) {
      Alert.alert('بيانات التواصل مطلوبة', 'يرجى إدخال اسمك الكامل للتواصل معك.');
      return;
    }
    if (!contactPhone.trim() || contactPhone.trim().length < 8) {
      Alert.alert('رقم الجوال مطلوب', 'يرجى إدخال رقم جوال أو واتساب صحيح للتواصل معك.');
      return;
    }
    if (!description.trim() || description.trim().length < 5) {
      Alert.alert('تفاصيل الطلب مطلوبة', 'يرجى كتابة تفاصيل المعاملة المطلوبة بشكل واضح.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await mueaqibService.createRequest({
        serviceId,
        description: description.trim(),
        contactName: contactName.trim(),
        contactPhone: contactPhone.trim(),
        contactCity: contactCity.trim() || undefined,
      });
      setSubmittedRequest(created);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'تعذّر إرسال الطلب حالياً، يرجى المحاولة مرة أخرى.';
      Alert.alert('خطأ', Array.isArray(msg) ? msg.join('\n') : String(msg));
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRequest) {
    return (
      <View style={styles.container}>
        <StatusBar style="dark" />
        <View style={styles.successWrapper}>
          <View style={styles.successCard}>
            <View style={styles.successIconCircle}>
              <Ionicons name="checkmark-circle" size={56} color="#006945" />
            </View>
            <Text style={styles.successTitle}>تم إرسال طلبك بنجاح!</Text>
            <Text style={styles.successText}>
              تم استلام طلبك لخدمة <Text style={styles.boldText}>{serviceName}</Text> وسيتواصل معك أحد المعقّبين المعتمدين قريباً على الرقم{' '}
              <Text style={styles.boldText}>{contactPhone}</Text>.
            </Text>

            <View style={styles.successSummaryBox}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryValue}>{serviceName}</Text>
                <Text style={styles.summaryLabel}>الخدمة</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryValue}>{contactName}</Text>
                <Text style={styles.summaryLabel}>الاسم</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryValue}>{contactPhone}</Text>
                <Text style={styles.summaryLabel}>رقم التواصل</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => router.replace('/mueaqib')}
            >
              <Text style={styles.primaryBtnText}>العودة إلى خدمات التعقيب</Text>
            </TouchableOpacity>

            {isLoggedIn && (
              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={() =>
                  router.replace({ pathname: '/mueaqib', params: { tab: 'requests' } })
                }
              >
                <Text style={styles.secondaryBtnText}>عرض طلباتي</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="dark" />

      {/* Compact Vibrant Oasis Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-forward" size={20} color="#203044" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            تفاصيل وطلب الخدمة
          </Text>
          <Text style={styles.headerSub} numberOfLines={1}>
            {serviceName}
          </Text>
        </View>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Service Details Card */}
        <View style={styles.serviceDetailCard}>
          <View style={styles.serviceDetailHeader}>
            <View style={styles.serviceIconCircle}>
              <Ionicons name={serviceIcon as any} size={24} color="#006945" />
            </View>
            <View style={{ flex: 1, alignItems: 'flex-end' }}>
              <Text style={styles.serviceDetailTitle}>{serviceName}</Text>
              <View style={styles.verifiedTag}>
                <Ionicons name="shield-checkmark" size={13} color="#005C3C" />
                <Text style={styles.verifiedTagText}>خدمة معتمدة وسريعة</Text>
              </View>
            </View>
          </View>
          {!!serviceDescription && (
            <View style={styles.serviceDescBox}>
              <Text style={styles.serviceDescHeading}>الخدمات والمعاملات المشمولة:</Text>
              <Text style={styles.serviceDescText}>{serviceDescription}</Text>
            </View>
          )}
        </View>

        {/* Guest / Logged-in Info Banner */}
        <View style={[styles.infoBanner, isLoggedIn ? styles.infoBannerGreen : styles.infoBannerBlue]}>
          <Ionicons
            name={isLoggedIn ? 'checkmark-circle-outline' : 'information-circle-outline'}
            size={20}
            color={isLoggedIn ? '#006945' : '#0050D4'}
          />
          <Text
            style={[
              styles.infoBannerText,
              { color: isLoggedIn ? '#005C3C' : '#003EA9' },
            ]}
          >
            {isLoggedIn
              ? 'تمت تعبئة بيانات التواصل من حسابك تلقائياً، ويمكنك تعديلها قبل الإرسال.'
              : 'يمكنك طلب الخدمة مباشرة بدون الحاجة لتسجيل حساب — أدخل بياناتك وسيتواصل معك المعقّب فوراً.'}
          </Text>
        </View>

        {/* Contact Information Form Card */}
        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>بيانات التواصل</Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>الاسم الكامل *</Text>
            <TextInput
              style={styles.input}
              placeholder="أدخل اسمك الكامل"
              placeholderTextColor="#68788F"
              value={contactName}
              onChangeText={setContactName}
              textAlign="right"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>رقم الجوال أو الواتساب *</Text>
            <TextInput
              style={styles.input}
              placeholder="مثال: 05xxxxxxxx"
              placeholderTextColor="#68788F"
              value={contactPhone}
              onChangeText={setContactPhone}
              keyboardType="phone-pad"
              textAlign="right"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>المدينة (اختياري)</Text>
            <TextInput
              style={styles.input}
              placeholder="مثال: الرياض، جدة، الدمام..."
              placeholderTextColor="#68788F"
              value={contactCity}
              onChangeText={setContactCity}
              textAlign="right"
            />
          </View>
        </View>

        {/* Request Details Form Card */}
        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>تفاصيل المعاملة المطلوبة</Text>
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>اشرح طلبك بالتفصيل *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="اكتب نوع المعاملة المطلوبة وأي تفاصيل أو ملاحظات تساعد المعقّب على خدمتك بسرعة..."
              placeholderTextColor="#68788F"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
              textAlign="right"
            />
          </View>
        </View>

        {/* Submit CTA */}
        <TouchableOpacity
          style={[styles.primaryBtn, submitting && styles.primaryBtnDisabled]}
          onPress={handleSubmit}
          disabled={submitting}
          activeOpacity={0.85}
        >
          {submitting ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="paper-plane" size={18} color="#FFFFFF" />
              <Text style={styles.primaryBtnText}>إرسال طلب الخدمة</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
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
  backBtn: {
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 14,
  },
  serviceDetailCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#C9DEFF',
    padding: 16,
  },
  serviceDetailHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
  },
  serviceIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#E6FFF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceDetailTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#203044',
    textAlign: 'right',
  },
  verifiedTag: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#C9FFDF',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 9999,
    marginTop: 4,
  },
  verifiedTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#005C3C',
  },
  serviceDescBox: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#EAF1FF',
  },
  serviceDescHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: '#203044',
    textAlign: 'right',
    marginBottom: 6,
  },
  serviceDescText: {
    fontSize: 13,
    color: '#4D5D73',
    textAlign: 'right',
    lineHeight: 22,
  },
  infoBanner: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  infoBannerGreen: {
    backgroundColor: '#E6FFF5',
    borderColor: '#C9FFDF',
  },
  infoBannerBlue: {
    backgroundColor: '#EAF1FF',
    borderColor: '#C9DEFF',
  },
  infoBannerText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'right',
    lineHeight: 19,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#C9DEFF',
    padding: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#203044',
    textAlign: 'right',
    marginBottom: 2,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#203044',
    textAlign: 'right',
  },
  input: {
    backgroundColor: '#F4F6FF',
    borderWidth: 1,
    borderColor: '#C9DEFF',
    borderRadius: 11,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: '#203044',
  },
  textArea: {
    minHeight: 110,
    paddingTop: 12,
  },
  primaryBtn: {
    backgroundColor: '#006945',
    borderRadius: 12,
    paddingVertical: 15,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  primaryBtnDisabled: {
    opacity: 0.65,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryBtn: {
    backgroundColor: '#EAF1FF',
    borderWidth: 1,
    borderColor: '#C9DEFF',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    width: '100%',
  },
  secondaryBtnText: {
    color: '#203044',
    fontSize: 14,
    fontWeight: '700',
  },
  successWrapper: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  successCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#C9DEFF',
    padding: 24,
    alignItems: 'center',
  },
  successIconCircle: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: '#E6FFF5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  successTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#203044',
    marginBottom: 8,
  },
  successText: {
    fontSize: 14,
    color: '#4D5D73',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 18,
  },
  boldText: {
    fontWeight: '800',
    color: '#203044',
  },
  successSummaryBox: {
    width: '100%',
    backgroundColor: '#F4F6FF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C9DEFF',
    padding: 14,
    gap: 8,
    marginBottom: 18,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#4D5D73',
    fontWeight: '600',
  },
  summaryValue: {
    fontSize: 13,
    color: '#203044',
    fontWeight: '700',
  },
});
