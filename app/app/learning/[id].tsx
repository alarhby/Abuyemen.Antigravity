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

const TABS = [
  { key: 'overview', labelAr: 'نظرة عامة', labelEn: 'Overview', icon: 'information-circle-outline' },
  { key: 'benefits', labelAr: 'المزايا', labelEn: 'Benefits', icon: 'gift-outline' },
  { key: 'eligibility', labelAr: 'الشروط', labelEn: 'Eligibility', icon: 'checkmark-circle-outline' },
  { key: 'documents', labelAr: 'المستندات', labelEn: 'Documents', icon: 'document-text-outline' },
  { key: 'howToApply', labelAr: 'كيفية التقديم', labelEn: 'How to Apply', icon: 'rocket-outline' },
  { key: 'faq', labelAr: 'أسئلة شائعة', labelEn: 'FAQ', icon: 'help-circle-outline' },
] as const;

export default function ScholarshipDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [scholarship, setScholarship] = useState<Scholarship | null>(null);
  const [loading, setLoading] = useState(true);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showEnglish, setShowEnglish] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [submitting, setSubmitting] = useState(false);
  const [imgError, setImgError] = useState(false);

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
    const url = scholarship?.applyUrl || scholarship?.sourceUrl;
    if (url) Linking.openURL(url);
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
      setUserName(''); setUserPhone(''); setUserEmail(''); setMessage('');
      Alert.alert('تم الإرسال بنجاح ✅', 'سيتم التواصل معك قريباً لمساعدتك في التقديم على هذه المنحة');
    } catch (error) {
      Alert.alert('خطأ', 'حدث خطأ أثناء إرسال الطلب. يرجى المحاولة لاحقاً');
    } finally {
      setSubmitting(false);
    }
  };

  // Get content for active tab
  const getTabContent = (): string => {
    if (!scholarship) return '';
    const s = scholarship;
    switch (activeTab) {
      case 'overview':
        return showEnglish ? (s.overviewEn || s.descriptionEn || '') : (s.overviewAr || s.descriptionAr || s.overviewEn || s.descriptionEn || '');
      case 'benefits':
        return showEnglish ? (s.benefitsEn || '') : (s.benefitsAr || s.benefitsEn || '');
      case 'eligibility':
        return showEnglish ? (s.eligibilityEn || '') : (s.eligibilityAr || s.eligibilityEn || '');
      case 'documents':
        return showEnglish ? (s.documentsEn || '') : (s.documentsAr || s.documentsEn || '');
      case 'howToApply':
        return showEnglish ? (s.howToApplyEn || '') : (s.howToApplyAr || s.howToApplyEn || '');
      case 'faq':
        return showEnglish ? (s.faqEn || '') : (s.faqAr || s.faqEn || '');
      default:
        return '';
    }
  };

  // Check if a tab has content
  const tabHasContent = (key: string): boolean => {
    if (!scholarship) return false;
    const s = scholarship;
    switch (key) {
      case 'overview': return !!(s.overviewEn || s.descriptionEn);
      case 'benefits': return !!s.benefitsEn;
      case 'eligibility': return !!s.eligibilityEn;
      case 'documents': return !!s.documentsEn;
      case 'howToApply': return !!s.howToApplyEn;
      case 'faq': return !!s.faqEn;
      default: return false;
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
  const tabContent = getTabContent();
  const availableTabs = TABS.filter(t => tabHasContent(t.key));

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

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Hero Image */}
        <View style={styles.heroImageContainer}>
          {scholarship.imageUrl && !imgError ? (
            <Image source={{ uri: scholarship.imageUrl }} style={styles.heroImage} resizeMode="cover" onError={() => setImgError(true)} />
          ) : (
            <View style={styles.heroImagePlaceholder}>
              <MaterialCommunityIcons name="school" size={64} color="#10B981" />
              <Text style={{ color: '#6B7280', marginTop: 8, fontSize: 13 }}>صورة المنحة</Text>
            </View>
          )}
        </View>

        {/* Content */}
        <View style={styles.contentCard}>
          {/* Language Toggle */}
          <View style={styles.langToggleRow}>
            <TouchableOpacity style={[styles.langBtn, !showEnglish && styles.langBtnActive]} onPress={() => setShowEnglish(false)}>
              <Text style={[styles.langBtnText, !showEnglish && styles.langBtnTextActive]}>عربي</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.langBtn, showEnglish && styles.langBtnActive]} onPress={() => setShowEnglish(true)}>
              <Text style={[styles.langBtnText, showEnglish && styles.langBtnTextActive]}>English</Text>
            </TouchableOpacity>
          </View>

          {/* Title */}
          <Text style={[styles.title, showEnglish && { textAlign: 'left' }]}>{title}</Text>

          {/* Quick Info */}
          <View style={[styles.quickInfoGrid, { flexDirection: showEnglish ? 'row' : 'row-reverse' }]}>
            <QuickInfo 
              icon="location-outline" 
              label={showEnglish ? 'Country' : 'الدولة'}
              value={showEnglish ? scholarship.countryEn : (scholarship.countryAr || scholarship.countryEn)} 
              isEnglish={showEnglish}
            />
            <QuickInfo 
              icon="wallet-outline" 
              label={showEnglish ? 'Funding' : 'التمويل'}
              value={showEnglish ? scholarship.fundingEn : (scholarship.fundingAr || scholarship.fundingEn)} 
              isEnglish={showEnglish}
              highlight 
            />
            <QuickInfo 
              icon="school-outline" 
              label={showEnglish ? 'Degree' : 'الدرجة'}
              value={showEnglish ? scholarship.degreeEn : (scholarship.degreeAr || scholarship.degreeEn)} 
              isEnglish={showEnglish}
            />
            <QuickInfo 
              icon="calendar-outline" 
              label={showEnglish ? 'Deadline' : 'آخر موعد'}
              value={scholarship.deadline} 
              isEnglish={showEnglish}
              danger 
            />
          </View>

          {/* Tabs */}
          {availableTabs.length > 0 && (
            <>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false} 
                style={styles.tabsContainer} 
                contentContainerStyle={[styles.tabsContent, { flexDirection: showEnglish ? 'row' : 'row-reverse' }]}
              >
                {availableTabs.map((tab) => (
                  <TouchableOpacity
                    key={tab.key}
                    style={[
                      styles.tab, 
                      activeTab === tab.key && styles.tabActive,
                      { flexDirection: showEnglish ? 'row' : 'row-reverse' }
                    ]}
                    onPress={() => setActiveTab(tab.key)}
                  >
                    <Ionicons name={tab.icon as any} size={16} color={activeTab === tab.key ? '#10B981' : '#9CA3AF'} />
                    <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
                      {showEnglish ? tab.labelEn : tab.labelAr}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {/* Tab Content */}
              <View style={styles.tabContentContainer}>
                {tabContent ? (
                  <Text style={[styles.tabContentText, showEnglish && { textAlign: 'left' }]}>
                    {tabContent}
                  </Text>
                ) : (
                  <View style={styles.noContentContainer}>
                    <Ionicons name="information-circle-outline" size={32} color="#D1D5DB" />
                    <Text style={styles.noContentText}>
                      {showEnglish ? 'No content available for this section' : 'لا يوجد محتوى لهذا القسم'}
                    </Text>
                  </View>
                )}
              </View>
            </>
          )}

          {/* Action Buttons */}
          <View style={styles.actionsContainer}>
            <TouchableOpacity 
              style={[styles.applyButton, { flexDirection: showEnglish ? 'row' : 'row-reverse' }]} 
              onPress={handleApply}
            >
              <Ionicons 
                name="open-outline" 
                size={20} 
                color="#FFF" 
                style={showEnglish ? { marginRight: 8 } : { marginLeft: 8 }} 
              />
              <Text style={styles.applyButtonText}>{showEnglish ? 'Apply Now' : 'تقدم الآن'}</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.requestHelpButton, { flexDirection: showEnglish ? 'row' : 'row-reverse' }]} 
              onPress={() => setShowRequestModal(true)}
            >
              <MaterialCommunityIcons 
                name="hand-heart" 
                size={20} 
                color="#10B981" 
                style={showEnglish ? { marginRight: 8 } : { marginLeft: 8 }} 
              />
              <Text style={styles.requestHelpText}>{showEnglish ? 'Request Help' : 'طلب مساعدة في التقديم'}</Text>
            </TouchableOpacity>
            <Text style={styles.helpHint}>{showEnglish ? 'We can apply on your behalf (paid service)' : 'يمكننا التقديم عنك (خدمة مدفوعة)'}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Request Help Modal */}
      <Modal visible={showRequestModal} animationType="slide" transparent onRequestClose={() => setShowRequestModal(false)}>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>طلب مساعدة في التقديم</Text>
              <TouchableOpacity onPress={() => setShowRequestModal(false)}>
                <Ionicons name="close" size={24} color="#1F2937" />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalSubtitle}>سيقوم فريقنا بمساعدتك في التقديم على هذه المنحة</Text>
              <View style={styles.modalScholarshipInfo}>
                <MaterialCommunityIcons name="school" size={24} color="#10B981" />
                <Text style={styles.modalScholarshipTitle} numberOfLines={2}>{scholarship.titleAr || scholarship.titleEn}</Text>
              </View>
              <FormField label="الاسم الكامل *" placeholder="أدخل اسمك الكامل" value={userName} onChange={setUserName} />
              <FormField label="رقم الهاتف *" placeholder="أدخل رقم هاتفك" value={userPhone} onChange={setUserPhone} keyboardType="phone-pad" />
              <FormField label="البريد الإلكتروني" placeholder="أدخل بريدك الإلكتروني (اختياري)" value={userEmail} onChange={setUserEmail} keyboardType="email-address" />
              <FormField label="رسالة إضافية" placeholder="أضف أي معلومات إضافية (اختياري)" value={message} onChange={setMessage} multiline />
            </ScrollView>
            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.submitButton} onPress={handleSubmitRequest} disabled={submitting}>
                {submitting ? <ActivityIndicator color="#FFF" /> : <Text style={styles.submitButtonText}>إرسال الطلب</Text>}
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setShowRequestModal(false)}>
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

// Quick info chip component
function QuickInfo({ 
  icon, 
  label, 
  value, 
  highlight, 
  danger, 
  isEnglish 
}: { 
  icon: string; 
  label: string; 
  value: string | null | undefined; 
  highlight?: boolean; 
  danger?: boolean;
  isEnglish?: boolean;
}) {
  if (!value) return null;
  const textAlign = isEnglish ? 'left' : 'right';
  const flexDirection = isEnglish ? 'row' : 'row-reverse';

  return (
    <View style={[qStyles.container, highlight && qStyles.highlight, danger && qStyles.danger]}>
      <View style={[qStyles.topRow, { flexDirection }]}>
        <Ionicons 
          name={icon as any} 
          size={16} 
          color={danger ? '#EF4444' : highlight ? '#059669' : '#10B981'} 
        />
        <Text style={[qStyles.label, { textAlign }]}>{label}</Text>
      </View>
      <Text style={[qStyles.value, danger && { color: '#DC2626' }, highlight && { color: '#047857' }, { textAlign }]} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

function FormField({ label, placeholder, value, onChange, keyboardType, multiline }: any) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ fontSize: 14, fontWeight: '600', color: '#374151', textAlign: 'right', marginBottom: 8 }}>{label}</Text>
      <TextInput
        style={[{ borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 15, color: '#1F2937', backgroundColor: '#F9FAFB', textAlign: 'right' }, multiline && { height: 100, textAlignVertical: 'top' }]}
        placeholder={placeholder} placeholderTextColor="#9CA3AF" value={value} onChangeText={onChange}
        keyboardType={keyboardType} multiline={multiline} numberOfLines={multiline ? 4 : 1} textAlign="right"
      />
    </View>
  );
}

const qStyles = StyleSheet.create({
  container: { 
    width: '48%', 
    backgroundColor: '#FFFFFF', 
    borderRadius: 16, 
    padding: 12, 
    borderWidth: 1, 
    borderColor: '#F1F5F9', 
    marginBottom: 12,
    shadowColor: '#64748B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  topRow: { alignItems: 'center', gap: 6, marginBottom: 4 },
  highlight: { backgroundColor: '#F0FDF4', borderColor: '#DCFCE7' },
  danger: { backgroundColor: '#FEF2F2', borderColor: '#FEE2E2' },
  label: { fontSize: 10, color: '#94A3B8', fontWeight: '600', letterSpacing: 0.5, flex: 1 },
  value: { fontSize: 14, color: '#1E293B', fontWeight: '700', lineHeight: 20 },
});

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#F9FAFB' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F9FAFB' },
  errorText: { fontSize: 16, color: '#9CA3AF', textAlign: 'center', marginTop: 16 },
  header: {
    flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F3F4F6',
  },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#111827' },
  shareHeaderBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center' },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: 24 },
  heroImageContainer: { width: '100%', height: 220, backgroundColor: '#ECFDF5', position: 'relative' },
  heroImage: { width: '100%', height: '100%' },
  heroImagePlaceholder: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center', backgroundColor: '#ECFDF5' },
  contentCard: { backgroundColor: '#fff', marginTop: -24, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, minHeight: 400 },
  langToggleRow: { flexDirection: 'row', backgroundColor: '#F3F4F6', borderRadius: 12, padding: 4, marginBottom: 16 },
  langBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  langBtnActive: { backgroundColor: '#FFF', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 },
  langBtnText: { fontSize: 14, color: '#9CA3AF', fontWeight: '600' },
  langBtnTextActive: { color: '#10B981', fontWeight: '700' },
  title: { fontSize: 22, fontWeight: '700', color: '#111827', lineHeight: 34, marginBottom: 16, textAlign: 'right' },
  quickInfoGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 16 },
  // Tabs
  tabsContainer: { marginBottom: 0 },
  tabsContent: { gap: 6, paddingVertical: 4 },
  tab: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12,
    backgroundColor: '#F3F4F6', borderWidth: 1, borderColor: '#E5E7EB',
  },
  tabActive: { backgroundColor: '#ECFDF5', borderColor: '#10B981' },
  tabText: { fontSize: 13, color: '#9CA3AF', fontWeight: '500' },
  tabTextActive: { color: '#10B981', fontWeight: '700' },
  tabContentContainer: {
    marginTop: 16, backgroundColor: '#FAFAFA', borderRadius: 16,
    padding: 18, minHeight: 120, borderWidth: 1, borderColor: '#F3F4F6', marginBottom: 20,
  },
  tabContentText: { fontSize: 15, color: '#374151', lineHeight: 28, textAlign: 'right' },
  noContentContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 30 },
  noContentText: { fontSize: 14, color: '#9CA3AF', marginTop: 8 },
  // Actions
  actionsContainer: { marginTop: 8 },
  applyButton: {
    flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#10B981', paddingVertical: 16, borderRadius: 16, marginBottom: 12,
    shadowColor: '#10B981', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  applyButtonText: { color: '#FFF', fontSize: 17, fontWeight: '700' },
  requestHelpButton: {
    flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#ECFDF5', paddingVertical: 16, borderRadius: 16, borderWidth: 1.5, borderColor: '#10B981', marginBottom: 8,
  },
  requestHelpText: { color: '#10B981', fontSize: 15, fontWeight: '700' },
  helpHint: { textAlign: 'center', fontSize: 12, color: '#9CA3AF', marginBottom: 8 },
  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, height: '85%', padding: 24 },
  modalHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  modalSubtitle: { fontSize: 14, color: '#6B7280', textAlign: 'right', marginBottom: 16, lineHeight: 22 },
  modalScholarshipInfo: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10, backgroundColor: '#ECFDF5', padding: 14, borderRadius: 14, marginBottom: 20 },
  modalScholarshipTitle: { flex: 1, fontSize: 14, fontWeight: '600', color: '#047857', textAlign: 'right' },
  modalFooter: { flexDirection: 'row-reverse', gap: 12, marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  submitButton: { flex: 2, backgroundColor: '#10B981', paddingVertical: 16, borderRadius: 14, alignItems: 'center' },
  submitButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  cancelButton: { flex: 1, backgroundColor: '#F3F4F6', paddingVertical: 16, borderRadius: 14, alignItems: 'center' },
  cancelButtonText: { color: '#6B7280', fontSize: 16, fontWeight: '600' },
});
