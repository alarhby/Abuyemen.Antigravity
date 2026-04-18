import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  ActivityIndicator,
  TouchableOpacity,
  Linking,
  Share,
  Modal,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { BottomNav } from '../../components/mycomponent/BottomNav';
import { learningService, Scholarship } from '../../src/services/learning';

export default function ScholarshipDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [scholarship, setScholarship] = useState<Scholarship | null>(null);
  const [loading, setLoading] = useState(true);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showEnglish, setShowEnglish] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Request form state
  const [userName, setUserName] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const data = await learningService.getScholarshipById(id as string);
        setScholarship(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchDetail();
  }, [id]);

  const handleShare = async () => {
    if (!scholarship) return;
    try {
      await Share.share({
        message: `${scholarship.titleAr || scholarship.titleEn}\n\n${scholarship.sourceUrl}`,
        title: scholarship.titleAr || scholarship.titleEn,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleApply = () => {
    if (!scholarship?.applyUrl) return;
    Linking.openURL(scholarship.applyUrl);
  };

  const handleSubmitRequest = async () => {
    if (!userName.trim() || !userPhone.trim()) {
      Alert.alert('تنبيه', 'يرجى إدخال الاسم ورقم الهاتف');
      return;
    }

    setSubmitting(true);
    try {
      await learningService.submitRequest(id as string, {
        userName: userName.trim(),
        userPhone: userPhone.trim(),
        userEmail: userEmail.trim() || undefined,
        message: message.trim() || undefined,
      });
      setShowRequestModal(false);
      setUserName('');
      setUserPhone('');
      setUserEmail('');
      setMessage('');
      Alert.alert(
        'تم الإرسال بنجاح ✅',
        'سيتم التواصل معك قريباً لمساعدتك في التقديم على هذه المنحة',
      );
    } catch (error) {
      Alert.alert('خطأ', 'حدث خطأ أثناء إرسال الطلب. يرجى المحاولة لاحقاً');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#10B981" />
      </View>
    );
  }

  if (!scholarship) {
    return (
      <View style={styles.center}>
        <MaterialCommunityIcons name="school-outline" size={64} color="#D1D5DB" />
        <Text style={styles.errorText}>لم يتم العثور على المنحة</Text>
      </View>
    );
  }

  const title = showEnglish ? scholarship.titleEn : (scholarship.titleAr || scholarship.titleEn);
  const description = showEnglish
    ? scholarship.descriptionEn
    : (scholarship.descriptionAr || scholarship.descriptionEn);

  return (
    <View style={styles.mainContainer}>
      <StatusBar style="dark" />
      <View style={{ height: 40 }} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>تفاصيل المنحة</Text>
        <TouchableOpacity onPress={handleShare} style={styles.shareHeaderBtn}>
          <Ionicons name="share-social-outline" size={22} color="#1F2937" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Image */}
        <View style={styles.heroImageContainer}>
          {scholarship.imageUrl ? (
            <Image source={{ uri: scholarship.imageUrl }} style={styles.heroImage} />
          ) : (
            <View style={styles.heroImagePlaceholder}>
              <MaterialCommunityIcons name="school" size={64} color="#10B981" />
            </View>
          )}
          {/* Gradient overlay */}
          <View style={styles.heroOverlay} />
        </View>

        {/* Content */}
        <View style={styles.contentCard}>
          {/* Language Toggle */}
          <View style={styles.langToggleRow}>
            <TouchableOpacity
              style={[styles.langBtn, !showEnglish && styles.langBtnActive]}
              onPress={() => setShowEnglish(false)}
            >
              <Text style={[styles.langBtnText, !showEnglish && styles.langBtnTextActive]}>
                عربي
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.langBtn, showEnglish && styles.langBtnActive]}
              onPress={() => setShowEnglish(true)}
            >
              <Text style={[styles.langBtnText, showEnglish && styles.langBtnTextActive]}>
                English
              </Text>
            </TouchableOpacity>
          </View>

          {/* Title */}
          <Text style={[styles.title, showEnglish && { textAlign: 'left' }]}>{title}</Text>

          {/* Info Grid */}
          <View style={styles.infoGrid}>
            {(scholarship.countryAr || scholarship.countryEn) && (
              <InfoChip
                icon="location-outline"
                label={showEnglish ? 'Country' : 'الدولة'}
                value={showEnglish ? scholarship.countryEn : (scholarship.countryAr || scholarship.countryEn)}
              />
            )}
            {(scholarship.fundingAr || scholarship.fundingEn) && (
              <InfoChip
                icon="wallet-outline"
                label={showEnglish ? 'Funding' : 'التمويل'}
                value={showEnglish ? scholarship.fundingEn : (scholarship.fundingAr || scholarship.fundingEn)}
                highlight
              />
            )}
            {(scholarship.degreeAr || scholarship.degreeEn) && (
              <InfoChip
                icon="school-outline"
                label={showEnglish ? 'Degree' : 'الدرجة'}
                value={showEnglish ? scholarship.degreeEn : (scholarship.degreeAr || scholarship.degreeEn)}
              />
            )}
            {scholarship.deadline && (
              <InfoChip
                icon="calendar-outline"
                label={showEnglish ? 'Deadline' : 'آخر موعد'}
                value={scholarship.deadline}
                danger
              />
            )}
            {(scholarship.nationalityAr || scholarship.nationalityEn) && (
              <InfoChip
                icon="globe-outline"
                label={showEnglish ? 'Nationality' : 'الجنسية'}
                value={showEnglish ? scholarship.nationalityEn : (scholarship.nationalityAr || scholarship.nationalityEn)}
              />
            )}
          </View>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Description */}
          <Text style={styles.sectionLabel}>
            {showEnglish ? 'Description' : 'تفاصيل المنحة'}
          </Text>
          <Text style={[styles.description, showEnglish && { textAlign: 'left' }]}>
            {description || (showEnglish ? 'No description available' : 'لا يوجد وصف متاح')}
          </Text>

          {/* Action Buttons */}
          <View style={styles.actionsContainer}>
            {/* Apply Now */}
            <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
              <Ionicons name="open-outline" size={20} color="#FFF" style={{ marginLeft: 8 }} />
              <Text style={styles.applyButtonText}>
                {showEnglish ? 'Apply Now' : 'تقدم الآن'}
              </Text>
            </TouchableOpacity>

            {/* Request Help */}
            <TouchableOpacity
              style={styles.requestHelpButton}
              onPress={() => setShowRequestModal(true)}
            >
              <MaterialCommunityIcons name="hand-heart" size={20} color="#10B981" style={{ marginLeft: 8 }} />
              <Text style={styles.requestHelpText}>
                {showEnglish ? 'Request Help' : 'طلب مساعدة في التقديم'}
              </Text>
            </TouchableOpacity>

            <Text style={styles.helpHint}>
              {showEnglish
                ? 'We can apply on your behalf (paid service)'
                : 'يمكننا التقديم عنك (خدمة مدفوعة)'}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Request Help Modal */}
      <Modal
        visible={showRequestModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowRequestModal(false)}
      >
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalContent}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>طلب مساعدة في التقديم</Text>
              <TouchableOpacity onPress={() => setShowRequestModal(false)}>
                <Ionicons name="close" size={24} color="#1F2937" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalSubtitle}>
                سيقوم فريقنا بمساعدتك في التقديم على هذه المنحة
              </Text>

              {/* Scholarship Info */}
              <View style={styles.modalScholarshipInfo}>
                <MaterialCommunityIcons name="school" size={24} color="#10B981" />
                <Text style={styles.modalScholarshipTitle} numberOfLines={2}>
                  {scholarship.titleAr || scholarship.titleEn}
                </Text>
              </View>

              {/* Form */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>الاسم الكامل *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="أدخل اسمك الكامل"
                  placeholderTextColor="#9CA3AF"
                  value={userName}
                  onChangeText={setUserName}
                  textAlign="right"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>رقم الهاتف *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="أدخل رقم هاتفك"
                  placeholderTextColor="#9CA3AF"
                  value={userPhone}
                  onChangeText={setUserPhone}
                  keyboardType="phone-pad"
                  textAlign="right"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>البريد الإلكتروني</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="أدخل بريدك الإلكتروني (اختياري)"
                  placeholderTextColor="#9CA3AF"
                  value={userEmail}
                  onChangeText={setUserEmail}
                  keyboardType="email-address"
                  textAlign="right"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>رسالة إضافية</Text>
                <TextInput
                  style={[styles.formInput, styles.formTextArea]}
                  placeholder="أضف أي معلومات إضافية (اختياري)"
                  placeholderTextColor="#9CA3AF"
                  value={message}
                  onChangeText={setMessage}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  textAlign="right"
                />
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleSubmitRequest}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.submitButtonText}>إرسال الطلب</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowRequestModal(false)}
              >
                <Text style={styles.cancelButtonText}>إلغاء</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      <BottomNav />
    </View>
  );
}

// Info chip component
function InfoChip({
  icon,
  label,
  value,
  highlight,
  danger,
}: {
  icon: string;
  label: string;
  value: string | null | undefined;
  highlight?: boolean;
  danger?: boolean;
}) {
  if (!value) return null;
  return (
    <View
      style={[
        chipStyles.container,
        highlight && chipStyles.highlight,
        danger && chipStyles.danger,
      ]}
    >
      <View style={chipStyles.iconRow}>
        <Ionicons
          name={icon as any}
          size={16}
          color={danger ? '#EF4444' : highlight ? '#059669' : '#6B7280'}
        />
        <Text style={[chipStyles.label, danger && { color: '#EF4444' }, highlight && { color: '#059669' }]}>
          {label}
        </Text>
      </View>
      <Text style={[chipStyles.value, danger && { color: '#DC2626' }, highlight && { color: '#047857' }]} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

const chipStyles = StyleSheet.create({
  container: {
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    width: '48%',
    marginBottom: 10,
  },
  highlight: {
    backgroundColor: '#ECFDF5',
    borderColor: '#D1FAE5',
  },
  danger: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  iconRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  label: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  value: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '600',
    textAlign: 'right',
  },
});

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  errorText: {
    fontSize: 16,
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 16,
  },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  shareHeaderBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  heroImageContainer: {
    width: '100%',
    height: 220,
    backgroundColor: '#ECFDF5',
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  heroImagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
  },
  heroOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  contentCard: {
    backgroundColor: '#fff',
    marginTop: -24,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    minHeight: 400,
  },
  langToggleRow: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  langBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  langBtnActive: {
    backgroundColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  langBtnText: {
    fontSize: 14,
    color: '#9CA3AF',
    fontWeight: '600',
  },
  langBtnTextActive: {
    color: '#10B981',
    fontWeight: '700',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    lineHeight: 34,
    marginBottom: 16,
    textAlign: 'right',
  },
  infoGrid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 16,
  },
  sectionLabel: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'right',
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: '#4B5563',
    lineHeight: 26,
    textAlign: 'right',
    marginBottom: 24,
  },
  actionsContainer: {
    marginTop: 8,
  },
  applyButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  applyButtonText: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: '700',
  },
  requestHelpButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ECFDF5',
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#10B981',
    marginBottom: 8,
  },
  requestHelpText: {
    color: '#10B981',
    fontSize: 15,
    fontWeight: '700',
  },
  helpHint: {
    textAlign: 'center',
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 8,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '85%',
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'right',
    marginBottom: 16,
    lineHeight: 22,
  },
  modalScholarshipInfo: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#ECFDF5',
    padding: 14,
    borderRadius: 14,
    marginBottom: 20,
  },
  modalScholarshipTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#047857',
    textAlign: 'right',
  },
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    textAlign: 'right',
    marginBottom: 8,
  },
  formInput: {
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#1F2937',
    backgroundColor: '#F9FAFB',
    textAlign: 'right',
  },
  formTextArea: {
    height: 100,
  },
  modalFooter: {
    flexDirection: 'row-reverse',
    gap: 12,
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  submitButton: {
    flex: 2,
    backgroundColor: '#10B981',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '600',
  },
});
