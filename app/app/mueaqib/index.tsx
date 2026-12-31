import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  Animated,
  Platform,
  UIManager,
  LayoutAnimation,
  RefreshControl,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { mueaqibService } from '../../src/services/mueaqib';
import { authService } from '../../src/services/auth';
import { oasisColors } from '../../theme';
import { Ionicons } from '@expo/vector-icons';
import { BottomNav } from '../../components/mycomponent/BottomNav';
import { StatusBar } from 'expo-status-bar';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// Vibrant Oasis tonal palette per stacked card layer
const CARD_PALETTES = [
  { accent: '#006945', bg: '#E6FFF5', border: '#006945', badgeText: '#005C3C' },
  { accent: '#0050D4', bg: '#EAF1FF', border: '#0050D4', badgeText: '#003EA9' },
  { accent: '#4D44E3', bg: '#E2DFFF', border: '#4D44E3', badgeText: '#0F0069' },
  { accent: '#006780', bg: '#B7EAFF', border: '#006780', badgeText: '#001F28' },
  { accent: '#732EE4', bg: '#EADDFF', border: '#732EE4', badgeText: '#25005A' },
  { accent: '#A73A00', bg: '#FFDBCE', border: '#A73A00', badgeText: '#370E00' },
  { accent: '#B90035', bg: '#FFEFEF', border: '#B90035', badgeText: '#68001A' },
  { accent: '#006C4A', bg: '#C9FFDF', border: '#006C4A', badgeText: '#002114' },
];

export default function MueaqibHome() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [activeTab, setActiveTab] = useState<'services' | 'requests'>(
    (params.tab as 'services' | 'requests') || 'services',
  );
  const [services, setServices] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Stacked Card Deck state: false = stacked/overlapping, true = fanned out sequentially
  const [isDeckExpanded, setIsDeckExpanded] = useState(false);
  const cardAnimsRef = useRef<Animated.Value[]>([]);

  useEffect(() => {
    if (params.tab === 'requests' || params.tab === 'services') {
      setActiveTab(params.tab as 'services' | 'requests');
    }
  }, [params.tab]);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const ensureAnims = (count: number, expanded: boolean) => {
    const target = expanded ? 1 : 0;
    while (cardAnimsRef.current.length < count) {
      cardAnimsRef.current.push(new Animated.Value(target));
    }
    if (cardAnimsRef.current.length > count) {
      cardAnimsRef.current = cardAnimsRef.current.slice(0, count);
    }
  };

  const fetchData = async (isPull = false) => {
    const user = await authService.getCurrentUser();
    setIsLoggedIn(!!user);

    if (isPull) setRefreshing(true);
    else setLoading(true);

    try {
      if (activeTab === 'services') {
        const data = await mueaqibService.getServices();
        const list =
          Array.isArray(data) && data.length > 0
            ? data
            : [
                { id: '1', name: 'خدمات الجوازات', icon: 'airplane-outline', description: 'تجديد إقامات، تأشيرات، استقدام' },
                { id: '2', name: 'خدمات الموارد البشرية', icon: 'people-outline', description: 'مكتب العمل، قوى، نقل كفالة' },
                { id: '3', name: 'خدمات المرور', icon: 'car-outline', description: 'رخص قيادة، استمارة، مخالفات' },
                { id: '4', name: 'خدمات وزارة التجارة', icon: 'business-outline', description: 'سجلات تجارية وتأسيس شركات' },
              ];
        ensureAnims(list.length, isDeckExpanded);
        setServices(list);
      } else {
        const data = await mueaqibService.getRequests();
        setRequests(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('❌ FetchData error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Toggle stacked deck: tap once -> fan out sequentially; tap again -> neatly fold back
  const toggleDeck = () => {
    const nextExpanded = !isDeckExpanded;
    ensureAnims(services.length, isDeckExpanded);

    LayoutAnimation.configureNext({
      duration: 320,
      create: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
      update: { type: LayoutAnimation.Types.spring, springDamping: 0.78 },
      delete: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
    });

    setIsDeckExpanded(nextExpanded);

    const anims = cardAnimsRef.current.map((val) =>
      Animated.spring(val, {
        toValue: nextExpanded ? 1 : 0,
        tension: 65,
        friction: 9,
        useNativeDriver: true,
      }),
    );

    if (nextExpanded) {
      Animated.stagger(45, anims).start();
    } else {
      Animated.stagger(30, [...anims].reverse()).start();
    }
  };

  const openServiceRequest = (service: any) => {
    router.push({
      pathname: '/mueaqib/create',
      params: {
        serviceId: String(service.id),
        serviceName: String(service.name || ''),
        serviceDescription: String(service.description || ''),
        serviceIcon: String(service.icon || 'document-text-outline'),
      },
    });
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'PENDING':
        return { bg: '#FFDCC3', text: '#904D00', label: 'قيد الانتظار' };
      case 'ACCEPTED':
        return { bg: '#C4D0FF', text: '#003EA9', label: 'تم القبول' };
      case 'IN_PROGRESS':
        return { bg: '#EADDFF', text: '#25005A', label: 'جاري التنفيذ' };
      case 'COMPLETED':
        return { bg: '#C9FFDF', text: '#005C3C', label: 'مكتمل' };
      case 'CANCELLED':
        return { bg: '#FFEFEF', text: '#B90035', label: 'ملغي' };
      default:
        return { bg: '#EAF1FF', text: '#203044', label: status };
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Compact Stitch Vibrant Oasis Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-forward" size={20} color="#203044" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>خدمات التعقيب</Text>
          <Text style={styles.headerSubtitle}>معاملاتك الحكومية بسهولة وموثوقية</Text>
        </View>
        <TouchableOpacity
          style={styles.headerBtn}
          onPress={() => router.push('/mueaqib/marketplace')}
        >
          <Ionicons name="briefcase-outline" size={20} color="#006945" />
        </TouchableOpacity>
      </View>

      {/* Segmented Tabs */}
      <View style={styles.tabsWrapper}>
        <View style={styles.tabsPill}>
          <TouchableOpacity
            style={[styles.tabItem, activeTab === 'services' && styles.activeTabItem]}
            onPress={() => setActiveTab('services')}
          >
            <Ionicons
              name="layers-outline"
              size={16}
              color={activeTab === 'services' ? '#FFFFFF' : '#4D5D73'}
            />
            <Text style={[styles.tabText, activeTab === 'services' && styles.activeTabText]}>
              الخدمات ({services.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabItem, activeTab === 'requests' && styles.activeTabItem]}
            onPress={() => setActiveTab('requests')}
          >
            <Ionicons
              name="clipboard-outline"
              size={16}
              color={activeTab === 'requests' ? '#FFFFFF' : '#4D5D73'}
            />
            <Text style={[styles.tabText, activeTab === 'requests' && styles.activeTabText]}>
              طلباتي
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchData(true)}
            colors={['#006945']}
          />
        }
      >
        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={oasisColors.primary} />
            <Text style={styles.loadingText}>جاري تحميل خدمات التعقيب...</Text>
          </View>
        ) : activeTab === 'services' ? (
          <>
            {/* Deck Control Bar */}
            <View style={styles.deckBar}>
              <View style={styles.deckHintRow}>
                <Ionicons
                  name={isDeckExpanded ? 'albums' : 'layers'}
                  size={18}
                  color="#006945"
                />
                <Text style={styles.deckHintText}>
                  {isDeckExpanded
                    ? 'اضغط على أي بطاقة لطيّها مجدداً أو اطلب الخدمة'
                    : 'اضغط على البطاقات المكدسة لفتحها واستعراض الخدمات'}
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.deckToggleBtn, isDeckExpanded && styles.deckToggleBtnActive]}
                onPress={toggleDeck}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={isDeckExpanded ? 'contract-outline' : 'expand-outline'}
                  size={15}
                  color={isDeckExpanded ? '#005C3C' : '#FFFFFF'}
                />
                <Text
                  style={[
                    styles.deckToggleText,
                    isDeckExpanded && styles.deckToggleTextActive,
                  ]}
                >
                  {isDeckExpanded ? 'طي البطاقات' : 'فرد البطاقات'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Interactive Stacked Card Deck */}
            <View style={styles.deckContainer}>
              {services.map((service, index) => {
                const palette = CARD_PALETTES[index % CARD_PALETTES.length];
                ensureAnims(services.length, isDeckExpanded);
                const anim = cardAnimsRef.current[index] || new Animated.Value(isDeckExpanded ? 1 : 0);

                // Subtle stacked scale depth when collapsed, full 1.0 when expanded
                const depthFromFront = Math.max(0, services.length - 1 - index);
                const collapsedScale = Math.max(0.95, 1 - depthFromFront * 0.007);
                const scale = anim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [collapsedScale, 1],
                });

                const isTopOfStack = index === services.length - 1;
                // Overlap only the lower decorative skirt (-18px) so every card's icon & title remain 100% visible
                const overlapMargin = index === 0 ? 0 : isDeckExpanded ? 10 : -18;

                return (
                  <Animated.View
                    key={service.id}
                    style={[
                      styles.stackCardWrapper,
                      {
                        marginTop: overlapMargin,
                        zIndex: index + 1,
                        transform: [{ scale }],
                      },
                    ]}
                  >
                    <TouchableOpacity
                      activeOpacity={0.92}
                      onPress={toggleDeck}
                      style={[
                        styles.stackCard,
                        !isDeckExpanded && styles.stackCardCollapsed,
                        {
                          borderColor: isDeckExpanded ? '#C9DEFF' : palette.border + '55',
                          borderTopColor: palette.accent,
                          borderTopWidth: 3.5,
                        },
                      ]}
                    >
                      {/* Compact Always-Visible Header Strip (Icon + Service Name + Order) */}
                      <View style={styles.cardHeaderRow}>
                        <View style={[styles.iconBadge, { backgroundColor: palette.bg }]}>
                          <Ionicons
                            name={(service.icon || 'document-text-outline') as any}
                            size={18}
                            color={palette.accent}
                          />
                        </View>

                        <View style={styles.cardTitleWrap}>
                          <Text style={styles.cardTitle} numberOfLines={1}>
                            {service.name}
                          </Text>
                          {!isDeckExpanded && isTopOfStack && (
                            <Text style={styles.tapPrompt}>
                              اضغط لفرد البطاقات وطلب الخدمة
                            </Text>
                          )}
                        </View>

                        <View style={[styles.orderChip, { backgroundColor: palette.bg }]}>
                          <Text style={[styles.orderChipText, { color: palette.badgeText }]}>
                            {String(index + 1).padStart(2, '0')}
                          </Text>
                        </View>
                      </View>

                      {/* Expanded Content: Full Description + Request CTA */}
                      {isDeckExpanded && (
                        <View style={styles.expandedBody}>
                          <Text style={styles.cardDescription} numberOfLines={4}>
                            {service.description || 'معاملات وخدمات تعقيب متكاملة وسريعة.'}
                          </Text>
                          <View style={styles.cardFooterRow}>
                            <TouchableOpacity
                              style={[styles.requestCtaBtn, { backgroundColor: palette.accent }]}
                              onPress={() => openServiceRequest(service)}
                              activeOpacity={0.85}
                            >
                              <Ionicons name="paper-plane-outline" size={16} color="#FFFFFF" />
                              <Text style={styles.requestCtaText}>تفاصيل وطلب الخدمة</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={styles.foldHintBtn}
                              onPress={toggleDeck}
                            >
                              <Ionicons name="chevron-up" size={18} color="#4D5D73" />
                            </TouchableOpacity>
                          </View>
                        </View>
                      )}
                    </TouchableOpacity>
                  </Animated.View>
                );
              })}
            </View>

            {/* Compact Info Strip */}
            <View style={styles.featuresCard}>
              <View style={styles.featureItem}>
                <View style={[styles.featureIcon, { backgroundColor: '#E6FFF5' }]}>
                  <Ionicons name="flash-outline" size={16} color="#006945" />
                </View>
                <Text style={styles.featureLabel}>سرعة الإنجاز</Text>
              </View>
              <View style={styles.featureItem}>
                <View style={[styles.featureIcon, { backgroundColor: '#EAF1FF' }]}>
                  <Ionicons name="shield-checkmark-outline" size={16} color="#0050D4" />
                </View>
                <Text style={styles.featureLabel}>أمان وموثوقية</Text>
              </View>
              <View style={styles.featureItem}>
                <View style={[styles.featureIcon, { backgroundColor: '#E2DFFF' }]}>
                  <Ionicons name="person-add-outline" size={16} color="#4D44E3" />
                </View>
                <Text style={styles.featureLabel}>بدون تسجيل إلزامي</Text>
              </View>
            </View>
          </>
        ) : (
          /* MY REQUESTS TAB */
          <View style={styles.requestsContainer}>
            {!isLoggedIn ? (
              <View style={styles.emptyCard}>
                <Ionicons name="person-circle-outline" size={44} color="#006945" />
                <Text style={styles.emptyTitle}>متابعة طلباتك المسجلة</Text>
                <Text style={styles.emptySub}>
                  يمكنك طلب أي خدمة تعقيب مباشرة بدون حساب، أو تسجيل الدخول لمتابعة حالة طلباتك هنا.
                </Text>
                <TouchableOpacity
                  style={styles.primaryPillBtn}
                  onPress={() => router.push('/signin')}
                >
                  <Text style={styles.primaryPillText}>تسجيل الدخول</Text>
                </TouchableOpacity>
              </View>
            ) : requests.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons name="clipboard-outline" size={42} color="#68788F" />
                <Text style={styles.emptyTitle}>لا توجد طلبات حالياً</Text>
                <Text style={styles.emptySub}>اختر خدمة من قائمة الخدمات لتقديم طلبك الأول.</Text>
                <TouchableOpacity
                  style={styles.primaryPillBtn}
                  onPress={() => setActiveTab('services')}
                >
                  <Text style={styles.primaryPillText}>استعراض الخدمات</Text>
                </TouchableOpacity>
              </View>
            ) : (
              requests.map((item) => {
                const st = getStatusStyle(item.status);
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.requestCard}
                    onPress={() => router.push(`/mueaqib/${item.id}`)}
                  >
                    <View style={styles.requestTopRow}>
                      <View style={[styles.statusBadge, { backgroundColor: st.bg }]}>
                        <Text style={[styles.statusText, { color: st.text }]}>{st.label}</Text>
                      </View>
                      <Text style={styles.requestTitle}>{item.service?.name || 'خدمة تعقيب'}</Text>
                    </View>
                    <Text style={styles.requestDesc} numberOfLines={2}>
                      {item.description}
                    </Text>
                    <Text style={styles.requestDate}>
                      {new Date(item.createdAt).toLocaleDateString('ar-SA')}
                    </Text>
                  </TouchableOpacity>
                );
              })
            )}
          </View>
        )}
      </ScrollView>

      <BottomNav />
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
    fontSize: 18,
    fontWeight: '800',
    color: '#203044',
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#4D5D73',
    marginTop: 1,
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
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 9,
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 110,
  },
  loadingBox: {
    marginTop: 60,
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    fontSize: 13,
    color: '#4D5D73',
  },
  deckBar: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    gap: 8,
  },
  deckHintRow: {
    flex: 1,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
  },
  deckHintText: {
    flex: 1,
    fontSize: 12,
    color: '#4D5D73',
    textAlign: 'right',
    fontWeight: '600',
  },
  deckToggleBtn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#006945',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9999,
  },
  deckToggleBtnActive: {
    backgroundColor: '#00FEAD',
  },
  deckToggleText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  deckToggleTextActive: {
    color: '#005C3C',
  },
  deckContainer: {
    paddingTop: 4,
    paddingBottom: 16,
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
    paddingTop: 9,
    paddingBottom: 24,
  },
  cardHeaderRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
  },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitleWrap: {
    flex: 1,
    alignItems: 'flex-end',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#203044',
    textAlign: 'right',
  },
  tapPrompt: {
    fontSize: 11,
    color: '#006945',
    fontWeight: '600',
    marginTop: 2,
  },
  orderChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 9999,
  },
  orderChipText: {
    fontSize: 10,
    fontWeight: '800',
  },
  expandedBody: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#EAF1FF',
  },
  cardDescription: {
    fontSize: 13,
    color: '#4D5D73',
    textAlign: 'right',
    lineHeight: 21,
    marginBottom: 14,
  },
  cardFooterRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  requestCtaBtn: {
    flex: 1,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    borderRadius: 11,
  },
  requestCtaText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  foldHintBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#EAF1FF',
    borderWidth: 1,
    borderColor: '#C9DEFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featuresCard: {
    flexDirection: 'row-reverse',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#C9DEFF',
    padding: 14,
    marginTop: 4,
    justifyContent: 'space-between',
  },
  featureItem: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  featureIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#203044',
    textAlign: 'center',
  },
  requestsContainer: {
    gap: 10,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#C9DEFF',
    padding: 28,
    alignItems: 'center',
    marginTop: 12,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#203044',
    marginTop: 10,
  },
  emptySub: {
    fontSize: 13,
    color: '#4D5D73',
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 16,
  },
  primaryPillBtn: {
    backgroundColor: '#006945',
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 9999,
  },
  primaryPillText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  requestCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#C9DEFF',
    padding: 14,
  },
  requestTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  requestTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#203044',
  },
  requestDesc: {
    fontSize: 13,
    color: '#4D5D73',
    textAlign: 'right',
    lineHeight: 20,
  },
  requestDate: {
    fontSize: 11,
    color: '#68788F',
    textAlign: 'right',
    marginTop: 8,
  },
});
