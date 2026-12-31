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
  LayoutAnimation,
  UIManager,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { BottomNav } from '../../components/mycomponent/BottomNav';
import { learningService, Scholarship } from '../../src/services/learning';
import { authService } from '../../src/services/auth';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const SECTION_DEFS = [
  { key: 'overview', labelAr: 'نظرة عامة على المنحة', labelEn: 'Overview', icon: 'information-circle-outline', accent: '#006945', bg: '#E6FFF5', badgeText: '#005C3C' },
  { key: 'benefits', labelAr: 'المزايا والتمويل', labelEn: 'Funding & Benefits', icon: 'gift-outline', accent: '#0050D4', bg: '#EAF1FF', badgeText: '#003EA9' },
  { key: 'eligibility', labelAr: 'شروط الأهلية والقبول', labelEn: 'Eligibility', icon: 'checkmark-circle-outline', accent: '#4D44E3', bg: '#E2DFFF', badgeText: '#0F0069' },
  { key: 'documents', labelAr: 'المستندات المطلوبة', labelEn: 'Required Documents', icon: 'document-text-outline', accent: '#006780', bg: '#B7EAFF', badgeText: '#001F28' },
  { key: 'howToApply', labelAr: 'كيفية التقديم والخطوات', labelEn: 'How to Apply', icon: 'rocket-outline', accent: '#732EE4', bg: '#EADDFF', badgeText: '#25005A' },
  { key: 'faq', labelAr: 'الأسئلة الشائعة', labelEn: 'FAQ', icon: 'help-circle-outline', accent: '#A73A00', bg: '#FFDBCE', badgeText: '#370E00' },
] as const;

export default function ScholarshipDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [scholarship, setScholarship] = useState<Scholarship | null>(null);
  const [loading, setLoading] = useState(true);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showEnglish, setShowEnglish] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Stacked section cards state: track which section keys are expanded
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});

  // Request help form state
  const [userName, setUserName] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    authService
      .getCurrentUser()
      .then((u) => {
        if (u?.name) setUserName(u.name);
        if (u?.phone) setUserPhone(u.phone);
      })
      .catch(() => {});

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
      setMessage('');
      Alert.alert('تم الإرسال بنجاح ✅', 'سيتم التواصل معك قريباً لمساعدتك في التقديم على هذه المنحة');
    } catch {
      Alert.alert('خطأ', 'حدث خطأ أثناء إرسال الطلب. يرجى المحاولة لاحقاً');
    } finally {
      setSubmitting(false);
    }
  };

  const getSectionContent = (key: string): string => {
    if (!scholarship) return '';
    const s = scholarship;
    switch (key) {
      case 'overview':
        return showEnglish
          ? s.overviewEn || s.descriptionEn || ''
          : s.overviewAr || s.descriptionAr || s.overviewEn || s.descriptionEn || '';
      case 'benefits':
        return showEnglish ? s.benefitsEn || '' : s.benefitsAr || s.benefitsEn || '';
      case 'eligibility':
        return showEnglish ? s.eligibilityEn || '' : s.eligibilityAr || s.eligibilityEn || '';
      case 'documents':
        return showEnglish ? s.documentsEn || '' : s.documentsAr || s.documentsEn || '';
      case 'howToApply':
        return showEnglish ? s.howToApplyEn || '' : s.howToApplyAr || s.howToApplyEn || '';
      case 'faq':
        return showEnglish ? s.faqEn || '' : s.faqAr || s.faqEn || '';
      default:
        return '';
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#006945" />
      </View>
    );
  }

  if (!scholarship) {
    return (
      <View style={styles.center}>
        <MaterialCommunityIcons name="school-outline" size={64} color="#C9DEFF" />
        <Text style={styles.errorText}>لم يتم العثور على المنحة</Text>
      </View>
    );
  }

  const title = showEnglish ? scholarship.titleEn : scholarship.titleAr || scholarship.titleEn;
  const country = showEnglish
    ? scholarship.countryEn
    : scholarship.countryAr || scholarship.countryEn;
  const funding = showEnglish
    ? scholarship.fundingEn
    : scholarship.fundingAr || scholarship.fundingEn;
  const degree = showEnglish
    ? scholarship.degreeEn
    : scholarship.degreeAr || scholarship.degreeEn;
  const nationality = showEnglish
    ? scholarship.nationalityEn
    : scholarship.nationalityAr || scholarship.nationalityEn;

  const availableSections = SECTION_DEFS.map((sec) => ({
    ...sec,
    content: getSectionContent(sec.key).trim(),
  })).filter((sec) => sec.content.length > 0);

  const allExpanded =
    availableSections.length > 0 &&
    availableSections.every((sec) => expandedKeys[sec.key]);

  const toggleSection = (key: string) => {
    LayoutAnimation.configureNext({
      duration: 280,
      create: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
      update: { type: LayoutAnimation.Types.spring, springDamping: 0.8 },
      delete: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
    });
    setExpandedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleAllSections = () => {
    LayoutAnimation.configureNext({
      duration: 300,
      create: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
      update: { type: LayoutAnimation.Types.spring, springDamping: 0.8 },
      delete: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
    });
    const next: Record<string, boolean> = {};
    availableSections.forEach((sec) => {
      next[sec.key] = !allExpanded;
    });
    setExpandedKeys(next);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Compact Vibrant Oasis Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
          <Ionicons name="arrow-forward" size={20} color="#203044" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          تفاصيل المنحة
        </Text>
        <TouchableOpacity onPress={handleShare} style={styles.headerBtn}>
          <Ionicons name="share-social-outline" size={20} color="#006945" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Compact Hero Summary Card */}
        <View style={styles.heroCard}>
          {scholarship.imageUrl && !imgError && (
            <Image
              source={{ uri: scholarship.imageUrl }}
              style={styles.heroImage}
              resizeMode="cover"
              onError={() => setImgError(true)}
            />
          )}

          <View style={styles.heroBody}>
            {/* Language Switcher */}
            <View style={styles.langRow}>
              <TouchableOpacity
                style={[styles.langBtn, !showEnglish && styles.langBtnActive]}
                onPress={() => setShowEnglish(false)}
              >
                <Text style={[styles.langText, !showEnglish && styles.langTextActive]}>عربي</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.langBtn, showEnglish && styles.langBtnActive]}
                onPress={() => setShowEnglish(true)}
              >
                <Text style={[styles.langText, showEnglish && styles.langTextActive]}>English</Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.heroTitle, showEnglish && { textAlign: 'left' }]}>{title}</Text>

            {/* Key Info Pills */}
            <View style={styles.metaGrid}>
              {!!country && (
                <View style={styles.metaChip}>
                  <Ionicons name="location-outline" size={14} color="#006945" />
                  <Text style={styles.metaChipText}>{country}</Text>
                </View>
              )}
              {!!funding && (
                <View style={[styles.metaChip, { backgroundColor: '#E6FFF5' }]}>
                  <Ionicons name="wallet-outline" size={14} color="#005C3C" />
                  <Text style={[styles.metaChipText, { color: '#005C3C' }]}>{funding}</Text>
                </View>
              )}
              {!!degree && (
                <View style={styles.metaChip}>
                  <Ionicons name="ribbon-outline" size={14} color="#0050D4" />
                  <Text style={styles.metaChipText}>{degree}</Text>
                </View>
              )}
              {!!nationality && (
                <View style={styles.metaChip}>
                  <Ionicons name="globe-outline" size={14} color="#4D44E3" />
                  <Text style={styles.metaChipText}>{nationality}</Text>
                </View>
              )}
              {!!scholarship.deadline && (
                <View style={[styles.metaChip, { backgroundColor: '#FFEFEF' }]}>
                  <Ionicons name="calendar-outline" size={14} color="#B90035" />
                  <Text style={[styles.metaChipText, { color: '#B90035' }]}>
                    {scholarship.deadline}
                  </Text>
                </View>
              )}
            </View>

            {/* Quick Action Buttons */}
            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={styles.helpBtn}
                onPress={() => setShowRequestModal(true)}
                activeOpacity={0.85}
              >
                <Ionicons name="hand-left-outline" size={17} color="#FFFFFF" />
                <Text style={styles.actionBtnText}>مساعدة في التقديم</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.applyBtn}
                onPress={handleApply}
                activeOpacity={0.85}
              >
                <Ionicons name="open-outline" size={17} color="#FFFFFF" />
                <Text style={styles.actionBtnText}>التقديم الرسمي</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Interactive Stacked Section Cards */}
        {availableSections.length > 0 && (
          <>
            <View style={styles.deckBar}>
              <Text style={styles.deckHintText}>
                اضغط على أي بطاقة لعرض تفاصيلها الشاملة أو طيّها
              </Text>
              <TouchableOpacity
                style={[styles.deckToggleBtn, allExpanded && styles.deckToggleBtnActive]}
                onPress={toggleAllSections}
              >
                <Text
                  style={[
                    styles.deckToggleText,
                    allExpanded && styles.deckToggleTextActive,
                  ]}
                >
                  {allExpanded ? 'طي الكل' : 'فتح الكل'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.deckContainer}>
              {availableSections.map((sec, index) => {
                const isOpen = !!expandedKeys[sec.key];
                const prevOpen = index > 0 && !!expandedKeys[availableSections[index - 1].key];
                const overlapMargin = index === 0 ? 0 : isOpen || prevOpen ? 10 : -18;

                return (
                  <View
                    key={sec.key}
                    style={[
                      styles.stackCardWrapper,
                      { marginTop: overlapMargin, zIndex: index + 1 },
                    ]}
                  >
                    <TouchableOpacity
                      activeOpacity={0.92}
                      onPress={() => toggleSection(sec.key)}
                      style={[
                        styles.stackCard,
                        !isOpen && styles.stackCardCollapsed,
                        {
                          borderColor: isOpen ? '#C9DEFF' : sec.accent + '45',
                          borderTopColor: sec.accent,
                          borderTopWidth: 3.5,
                        },
                      ]}
                    >
                      <View style={styles.cardHeaderRow}>
                        <View style={[styles.iconBadge, { backgroundColor: sec.bg }]}>
                          <Ionicons name={sec.icon as any} size={19} color={sec.accent} />
                        </View>
                        <View style={styles.cardTitleWrap}>
                          <Text style={styles.cardTitle}>
                            {showEnglish ? sec.labelEn : sec.labelAr}
                          </Text>
                        </View>
                        <View style={[styles.chevronPill, { backgroundColor: sec.bg }]}>
                          <Ionicons
                            name={isOpen ? 'chevron-up' : 'chevron-down'}
                            size={16}
                            color={sec.badgeText}
                          />
                        </View>
                      </View>

                      {isOpen && (
                        <View style={styles.expandedContentBox}>
                          <Text
                            style={[
                              styles.fullDetailText,
                              showEnglish && { textAlign: 'left' },
                            ]}
                          >
                            {sec.content}
                          </Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>

      {/* Request Help Modal */}
      <Modal
        visible={showRequestModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowRequestModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => setShowRequestModal(false)}
              >
                <Ionicons name="close" size={20} color="#203044" />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>طلب المساعدة في التقديم</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
              <Text style={styles.modalSub}>
                أدخل بيانات التواصل وسيتواصل معك فريقنا لمساعدتك في التقديم على منحة {title}.
              </Text>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>الاسم الكامل *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="أدخل اسمك الكامل"
                  placeholderTextColor="#68788F"
                  value={userName}
                  onChangeText={setUserName}
                  textAlign="right"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>رقم الجوال / واتساب *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="05xxxxxxxx"
                  placeholderTextColor="#68788F"
                  value={userPhone}
                  onChangeText={setUserPhone}
                  keyboardType="phone-pad"
                  textAlign="right"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>البريد الإلكتروني (اختياري)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="example@email.com"
                  placeholderTextColor="#68788F"
                  value={userEmail}
                  onChangeText={setUserEmail}
                  keyboardType="email-address"
                  textAlign="right"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>ملاحظات أو استفسار (اختياري)</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="اكتب التخصص المطلوب أو أي تفاصيل إضافية..."
                  placeholderTextColor="#68788F"
                  value={message}
                  onChangeText={setMessage}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  textAlign="right"
                />
              </View>

              <TouchableOpacity
                style={[styles.submitBtn, submitting && { opacity: 0.65 }]}
                onPress={handleSubmitRequest}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.submitBtnText}>إرسال الطلب</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6FF',
  },
  center: {
    flex: 1,
    backgroundColor: '#F4F6FF',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  errorText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#4D5D73',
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
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#203044',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 110,
    gap: 14,
  },
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#C9DEFF',
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: 165,
    backgroundColor: '#EAF1FF',
  },
  heroBody: {
    padding: 16,
    gap: 12,
  },
  langRow: {
    flexDirection: 'row-reverse',
    alignSelf: 'flex-end',
    backgroundColor: '#EAF1FF',
    borderRadius: 9999,
    padding: 3,
    borderWidth: 1,
    borderColor: '#C9DEFF',
  },
  langBtn: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 9999,
  },
  langBtnActive: {
    backgroundColor: '#006945',
  },
  langText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4D5D73',
  },
  langTextActive: {
    color: '#FFFFFF',
  },
  heroTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#203044',
    textAlign: 'right',
    lineHeight: 26,
  },
  metaGrid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 7,
  },
  metaChip: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EAF1FF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9999,
  },
  metaChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#203044',
  },
  actionsRow: {
    flexDirection: 'row-reverse',
    gap: 10,
    marginTop: 2,
  },
  helpBtn: {
    flex: 1,
    backgroundColor: '#006945',
    paddingVertical: 12,
    borderRadius: 11,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  applyBtn: {
    flex: 1,
    backgroundColor: '#0050D4',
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
  deckBar: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  deckHintText: {
    flex: 1,
    fontSize: 12,
    color: '#4D5D73',
    fontWeight: '600',
    textAlign: 'right',
  },
  deckToggleBtn: {
    backgroundColor: '#006945',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
  },
  deckToggleBtnActive: {
    backgroundColor: '#00FEAD',
  },
  deckToggleText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  deckToggleTextActive: {
    color: '#005C3C',
  },
  deckContainer: {
    paddingBottom: 10,
  },
  stackCardWrapper: {
    width: '100%',
  },
  stackCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    shadowColor: '#203044',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  stackCardCollapsed: {
    paddingTop: 10,
    paddingBottom: 24,
  },
  cardHeaderRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitleWrap: {
    flex: 1,
    alignItems: 'flex-end',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#203044',
    textAlign: 'right',
  },
  chevronPill: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expandedContentBox: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#EAF1FF',
  },
  fullDetailText: {
    fontSize: 14,
    color: '#203044',
    textAlign: 'right',
    lineHeight: 24,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 15, 33, 0.58)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#F4F6FF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: '#C9DEFF',
    padding: 20,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#C9DEFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#203044',
  },
  modalSub: {
    fontSize: 13,
    color: '#4D5D73',
    textAlign: 'right',
    lineHeight: 20,
  },
  fieldGroup: {
    gap: 5,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#203044',
    textAlign: 'right',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#C9DEFF',
    borderRadius: 11,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: '#203044',
  },
  textArea: {
    minHeight: 96,
    paddingTop: 11,
  },
  submitBtn: {
    backgroundColor: '#006945',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 8,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});
