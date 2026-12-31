import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Animated,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { BottomNav } from '../../components/mycomponent/BottomNav';
import { learningService, Scholarship, ScholarshipFilters } from '../../src/services/learning';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const FUNDING_FILTERS = [
  { label: 'الكل', value: '' },
  { label: 'تمويل كامل', value: 'Fully Funded' },
  { label: 'تمويل جزئي', value: 'Partial' },
  { label: 'تمويل ذاتي', value: 'Self-funded' },
];

const DEGREE_FILTERS = [
  { label: 'كل الدرجات', value: '' },
  { label: 'بكالوريوس', value: 'Bachelor' },
  { label: 'ماجستير', value: 'Master' },
  { label: 'دكتوراه', value: 'PhD' },
  { label: 'دبلوم', value: 'Diploma' },
];

const CARD_PALETTES = [
  { accent: '#006945', bg: '#E6FFF5', badgeText: '#005C3C' },
  { accent: '#0050D4', bg: '#EAF1FF', badgeText: '#003EA9' },
  { accent: '#4D44E3', bg: '#E2DFFF', badgeText: '#0F0069' },
  { accent: '#006780', bg: '#B7EAFF', badgeText: '#001F28' },
  { accent: '#732EE4', bg: '#EADDFF', badgeText: '#25005A' },
  { accent: '#A73A00', bg: '#FFDBCE', badgeText: '#370E00' },
  { accent: '#B90035', bg: '#FFEFEF', badgeText: '#68001A' },
];

export default function LearningScreen() {
  const router = useRouter();
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalCount, setTotalCount] = useState(0);

  // Simple, user-friendly filters (zero modal friction)
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFunding, setSelectedFunding] = useState('');
  const [selectedDegree, setSelectedDegree] = useState('');

  // Interactive Stacked Card Deck state
  const [isDeckExpanded, setIsDeckExpanded] = useState(false);
  const cardAnimsRef = useRef<Animated.Value[]>([]);

  const ensureAnims = (count: number, expanded: boolean) => {
    const target = expanded ? 1 : 0;
    while (cardAnimsRef.current.length < count) {
      cardAnimsRef.current.push(new Animated.Value(target));
    }
    if (cardAnimsRef.current.length > count) {
      cardAnimsRef.current = cardAnimsRef.current.slice(0, count);
    }
  };

  const fetchScholarships = useCallback(
    async (isRefresh = false, nextPage = 1) => {
      try {
        const filters: ScholarshipFilters = {
          page: isRefresh ? 1 : nextPage,
          limit: 20,
          search: searchQuery.trim() || undefined,
          funding: selectedFunding || undefined,
          degree: selectedDegree || undefined,
        };
        const data = await learningService.getScholarships(filters);
        const items = Array.isArray(data?.items) ? data.items : [];
        if (isRefresh) {
          ensureAnims(items.length, isDeckExpanded);
          setScholarships(items);
          setPage(2);
        } else {
          setScholarships((prev) => {
            const combined = [...prev, ...items];
            ensureAnims(combined.length, isDeckExpanded);
            return combined;
          });
          setPage(nextPage + 1);
        }
        setTotalCount(data?.total || items.length);
        setHasMore(items.length === 20);
      } catch (error) {
        console.error('Error fetching scholarships:', error);
      } finally {
        setLoading(false);
        setLoadingMore(false);
        setRefreshing(false);
      }
    },
    [searchQuery, selectedFunding, selectedDegree, isDeckExpanded],
  );

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setPage(1);
      setHasMore(true);
      fetchScholarships(true, 1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedFunding, selectedDegree]);

  const toggleDeck = () => {
    const nextExpanded = !isDeckExpanded;
    ensureAnims(scholarships.length, isDeckExpanded);

    LayoutAnimation.configureNext({
      duration: 300,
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
      Animated.stagger(40, anims).start();
    } else {
      Animated.stagger(25, [...anims].reverse()).start();
    }
  };

  const hasActiveFilter = Boolean(searchQuery.trim() || selectedFunding || selectedDegree);

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedFunding('');
    setSelectedDegree('');
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchScholarships(true, 1);
  };

  const handleLoadMore = () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    fetchScholarships(false, page);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Compact Stitch Vibrant Oasis Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
          <Ionicons name="arrow-forward" size={20} color="#203044" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>المنح الدراسية</Text>
          <Text style={styles.headerSubtitle}>
            {totalCount > 0 ? `${totalCount} منحة متاحة` : 'فرص دراسية عالمية'}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.deckHeaderBtn, isDeckExpanded && styles.deckHeaderBtnActive]}
          onPress={toggleDeck}
        >
          <Ionicons
            name={isDeckExpanded ? 'contract-outline' : 'expand-outline'}
            size={17}
            color={isDeckExpanded ? '#005C3C' : '#FFFFFF'}
          />
        </TouchableOpacity>
      </View>

      {/* Simple, User-Friendly Search & One-Tap Filter Bar */}
      <View style={styles.filterPanel}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color="#006945" />
          <TextInput
            style={styles.searchInput}
            placeholder="ابحث باسم المنحة أو الدولة..."
            placeholderTextColor="#68788F"
            value={searchQuery}
            onChangeText={setSearchQuery}
            textAlign="right"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color="#68788F" />
            </TouchableOpacity>
          )}
        </View>

        {/* Funding Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {FUNDING_FILTERS.map((opt) => {
            const active = selectedFunding === opt.value;
            return (
              <TouchableOpacity
                key={opt.label}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setSelectedFunding(opt.value)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
          <View style={styles.chipDivider} />
          {DEGREE_FILTERS.map((opt) => {
            const active = selectedDegree === opt.value;
            return (
              <TouchableOpacity
                key={opt.label}
                style={[styles.chip, active && styles.chipDegreeActive]}
                onPress={() => setSelectedDegree(opt.value)}
              >
                <Text style={[styles.chipText, active && styles.chipDegreeTextActive]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {hasActiveFilter && (
          <View style={styles.activeFilterBar}>
            <TouchableOpacity style={styles.resetChip} onPress={resetAllFilters}>
              <Ionicons name="refresh" size={13} color="#B90035" />
              <Text style={styles.resetChipText}>إعادة تعيين الفلاتر</Text>
            </TouchableOpacity>
            <Text style={styles.resultCountText}>النتائج: {totalCount}</Text>
          </View>
        )}
      </View>

      {/* Main Content — Interactive Stacked Cards */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#006945']} />
        }
      >
        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color="#006945" />
            <Text style={styles.centerSubText}>جاري تحميل المنح الدراسية...</Text>
          </View>
        ) : scholarships.length === 0 ? (
          <View style={styles.emptyCard}>
            <MaterialCommunityIcons name="school-outline" size={48} color="#68788F" />
            <Text style={styles.emptyTitle}>لا توجد منح مطابقة</Text>
            <Text style={styles.emptySub}>جرّب تغيير كلمات البحث أو إزالة الفلاتر.</Text>
            {hasActiveFilter && (
              <TouchableOpacity style={styles.emptyResetBtn} onPress={resetAllFilters}>
                <Text style={styles.emptyResetText}>عرض جميع المنح</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <>
            {/* Deck Hint & Toggle */}
            <View style={styles.deckBar}>
              <Text style={styles.deckHintText}>
                اضغط على عنوان أي منحة لفتح تفاصيلها الكاملة
              </Text>
              <TouchableOpacity
                style={[styles.deckToggleBtn, isDeckExpanded && styles.deckToggleBtnActive]}
                onPress={toggleDeck}
              >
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

            {/* Stacked Card Deck */}
            <View style={styles.deckContainer}>
              {scholarships.map((item, index) => {
                const palette = CARD_PALETTES[index % CARD_PALETTES.length];
                ensureAnims(scholarships.length, isDeckExpanded);
                const anim =
                  cardAnimsRef.current[index] || new Animated.Value(isDeckExpanded ? 1 : 0);

                const depthFromFront = Math.max(0, scholarships.length - 1 - index);
                const collapsedScale = Math.max(0.95, 1 - depthFromFront * 0.006);
                const scale = anim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [collapsedScale, 1],
                });

                const overlapMargin = index === 0 ? 0 : isDeckExpanded ? 10 : -18;
                const country = item.countryAr || item.countryEn || '';
                const funding = item.fundingAr || item.fundingEn || '';
                const degree = item.degreeAr || item.degreeEn || '';

                return (
                  <Animated.View
                    key={item.id}
                    style={[
                      styles.stackCardWrapper,
                      {
                        marginTop: overlapMargin,
                        zIndex: index + 1,
                        transform: [{ scale }],
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.stackCard,
                        !isDeckExpanded && styles.stackCardCollapsed,
                        {
                          borderColor: isDeckExpanded ? '#C9DEFF' : palette.accent + '45',
                          borderTopColor: palette.accent,
                          borderTopWidth: 3.5,
                        },
                      ]}
                    >
                      {/* Minimal Essential Header: Icon + Clickable Title + Country/Funding */}
                      <View style={styles.cardHeaderRow}>
                        <TouchableOpacity
                          style={[styles.iconBadge, { backgroundColor: palette.bg }]}
                          onPress={toggleDeck}
                          activeOpacity={0.8}
                        >
                          <MaterialCommunityIcons
                            name="school-outline"
                            size={19}
                            color={palette.accent}
                          />
                        </TouchableOpacity>

                        {/* Tapping the title ALWAYS opens scholarship details */}
                        <TouchableOpacity
                          style={styles.cardTitleWrap}
                          activeOpacity={0.7}
                          onPress={() => router.push(`/learning/${item.id}`)}
                        >
                          <Text style={styles.cardTitle} numberOfLines={1}>
                            {item.titleAr || item.titleEn}
                          </Text>
                          <View style={styles.minimalMetaRow}>
                            {!!country && (
                              <Text style={styles.minimalMetaText} numberOfLines={1}>
                                {country}
                              </Text>
                            )}
                            {!!country && !!funding && (
                              <Text style={styles.metaDot}>•</Text>
                            )}
                            {!!funding && (
                              <Text
                                style={[styles.minimalFundingText, { color: palette.accent }]}
                                numberOfLines={1}
                              >
                                {funding}
                              </Text>
                            )}
                          </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[styles.openArrowBtn, { backgroundColor: palette.bg }]}
                          onPress={() => router.push(`/learning/${item.id}`)}
                        >
                          <Ionicons name="chevron-back" size={16} color={palette.badgeText} />
                        </TouchableOpacity>
                      </View>

                      {/* Expanded View when deck is fanned out */}
                      {isDeckExpanded && (
                        <View style={styles.expandedBody}>
                          <View style={styles.expandedPillsRow}>
                            {!!degree && (
                              <View style={styles.infoPill}>
                                <Ionicons name="ribbon-outline" size={13} color="#4D5D73" />
                                <Text style={styles.infoPillText} numberOfLines={1}>
                                  {degree}
                                </Text>
                              </View>
                            )}
                            {!!item.deadline && (
                              <View style={[styles.infoPill, styles.deadlinePill]}>
                                <Ionicons name="calendar-outline" size={13} color="#B90035" />
                                <Text style={styles.deadlinePillText} numberOfLines={1}>
                                  {item.deadline}
                                </Text>
                              </View>
                            )}
                          </View>

                          <TouchableOpacity
                            style={[styles.detailsCtaBtn, { backgroundColor: palette.accent }]}
                            onPress={() => router.push(`/learning/${item.id}`)}
                            activeOpacity={0.85}
                          >
                            <Ionicons name="open-outline" size={15} color="#FFFFFF" />
                            <Text style={styles.detailsCtaText}>عرض تفاصيل المنحة والتقديم</Text>
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  </Animated.View>
                );
              })}
            </View>

            {hasMore && (
              <TouchableOpacity
                style={styles.loadMoreBtn}
                onPress={handleLoadMore}
                disabled={loadingMore}
              >
                {loadingMore ? (
                  <ActivityIndicator size="small" color="#006945" />
                ) : (
                  <Text style={styles.loadMoreText}>تحميل المزيد من المنح</Text>
                )}
              </TouchableOpacity>
            )}
          </>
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
    paddingBottom: 10,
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
  deckHeaderBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#006945',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deckHeaderBtnActive: {
    backgroundColor: '#00FEAD',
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
    color: '#006945',
    fontWeight: '600',
    marginTop: 1,
  },
  filterPanel: {
    backgroundColor: '#F4F6FF',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#DCE9FF',
    gap: 8,
  },
  searchBox: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C9DEFF',
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#203044',
    paddingVertical: 0,
  },
  chipsRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 2,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 9999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#C9DEFF',
  },
  chipActive: {
    backgroundColor: '#006945',
    borderColor: '#006945',
  },
  chipDegreeActive: {
    backgroundColor: '#0050D4',
    borderColor: '#0050D4',
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4D5D73',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  chipDegreeTextActive: {
    color: '#FFFFFF',
  },
  chipDivider: {
    width: 1,
    height: 18,
    backgroundColor: '#C9DEFF',
    marginHorizontal: 2,
  },
  activeFilterBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  resetChip: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFEFEF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  resetChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B90035',
  },
  resultCountText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4D5D73',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 110,
  },
  centerBox: {
    marginTop: 64,
    alignItems: 'center',
    gap: 10,
  },
  centerSubText: {
    fontSize: 13,
    color: '#4D5D73',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#C9DEFF',
    padding: 28,
    alignItems: 'center',
    marginTop: 16,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#203044',
  },
  emptySub: {
    fontSize: 13,
    color: '#4D5D73',
    textAlign: 'center',
  },
  emptyResetBtn: {
    backgroundColor: '#006945',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 9999,
    marginTop: 6,
  },
  emptyResetText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  deckBar: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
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
    paddingTop: 2,
    paddingBottom: 12,
  },
  stackCardWrapper: {
    width: '100%',
  },
  stackCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 10,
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
    fontSize: 14,
    fontWeight: '800',
    color: '#203044',
    textAlign: 'right',
  },
  minimalMetaRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  minimalMetaText: {
    fontSize: 11,
    color: '#4D5D73',
    fontWeight: '600',
  },
  metaDot: {
    fontSize: 11,
    color: '#C9DEFF',
  },
  minimalFundingText: {
    fontSize: 11,
    fontWeight: '700',
  },
  openArrowBtn: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expandedBody: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#EAF1FF',
    gap: 10,
  },
  expandedPillsRow: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
  },
  infoPill: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EAF1FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9999,
  },
  infoPillText: {
    fontSize: 11,
    color: '#203044',
    fontWeight: '600',
  },
  deadlinePill: {
    backgroundColor: '#FFEFEF',
  },
  deadlinePillText: {
    fontSize: 11,
    color: '#B90035',
    fontWeight: '700',
  },
  detailsCtaBtn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  detailsCtaText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  loadMoreBtn: {
    marginTop: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#C9DEFF',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  loadMoreText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#006945',
  },
});
