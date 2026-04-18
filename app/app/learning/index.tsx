import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Image,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { BottomNav } from '../../components/mycomponent/BottomNav';
import { SearchAndFilter } from '../../components/mycomponent/SearchAndFilter';
import { learningService, Scholarship, ScholarshipFilters } from '../../src/services/learning';

const FUNDING_OPTIONS = ['الكل', 'Fully Funded', 'Partial', 'Self-funded'];
const DEGREE_OPTIONS = ['الكل', 'BSc', 'MSc', 'PhD', 'Diploma', 'Fellowship'];

export default function LearningScreen() {
  const router = useRouter();
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalCount, setTotalCount] = useState(0);

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilter, setShowFilter] = useState(false);

  // Active filters
  const [selectedFunding, setSelectedFunding] = useState('الكل');
  const [selectedDegree, setSelectedDegree] = useState('الكل');

  // Temp filters (for modal)
  const [tempFunding, setTempFunding] = useState('الكل');
  const [tempDegree, setTempDegree] = useState('الكل');

  const fetchScholarships = useCallback(
    async (isRefresh = false) => {
      if (!isRefresh && !hasMore) return;

      try {
        const filters: ScholarshipFilters = {
          page: isRefresh ? 1 : page,
          limit: 20,
          search: searchQuery || undefined,
          funding: selectedFunding !== 'الكل' ? selectedFunding : undefined,
          degree: selectedDegree !== 'الكل' ? selectedDegree : undefined,
        };

        const data = await learningService.getScholarships(filters);

        if (isRefresh) {
          setScholarships(data.items);
          setPage(2);
        } else {
          setScholarships((prev) => [...prev, ...data.items]);
          setPage((p) => p + 1);
        }

        setTotalCount(data.total);
        setHasMore(data.items.length === 20);
      } catch (error) {
        console.error('Error fetching scholarships:', error);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, hasMore, searchQuery, selectedFunding, selectedDegree],
  );

  // Search debounce
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setPage(1);
      setHasMore(true);
      fetchScholarships(true);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Apply filters
  const handleApplyFilters = () => {
    setSelectedFunding(tempFunding);
    setSelectedDegree(tempDegree);
    setShowFilter(false);
    setPage(1);
    setHasMore(true);
    setLoading(true);
    // Trigger re-fetch via effect
    setTimeout(() => fetchScholarships(true), 50);
  };

  const handleResetFilters = () => {
    setTempFunding('الكل');
    setTempDegree('الكل');
  };

  const openFilterModal = () => {
    setTempFunding(selectedFunding);
    setTempDegree(selectedDegree);
    setShowFilter(true);
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchScholarships(true);
  };

  const renderScholarshipCard = ({ item }: { item: Scholarship }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={() => router.push(`/learning/${item.id}`)}
    >
      {/* Image */}
      <View style={styles.cardImageContainer}>
        {item.imageUrl ? (
          <Image source={{ uri: item.imageUrl }} style={styles.cardImage} />
        ) : (
          <View style={styles.cardImagePlaceholder}>
            <MaterialCommunityIcons name="school" size={36} color="#10B981" />
          </View>
        )}
        {item.isFeatured && (
          <View style={styles.featuredBadge}>
            <Ionicons name="star" size={12} color="#FFF" />
            <Text style={styles.featuredBadgeText}>مميز</Text>
          </View>
        )}
      </View>

      {/* Content */}
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {item.titleAr || item.titleEn}
        </Text>

        {/* Info chips */}
        <View style={styles.chipRow}>
          {item.countryAr || item.countryEn ? (
            <View style={styles.chip}>
              <Ionicons name="location-outline" size={12} color="#10B981" />
              <Text style={styles.chipText} numberOfLines={1}>
                {item.countryAr || item.countryEn}
              </Text>
            </View>
          ) : null}
          {item.fundingAr || item.fundingEn ? (
            <View style={[styles.chip, styles.fundingChip]}>
              <Ionicons name="wallet-outline" size={12} color="#059669" />
              <Text style={[styles.chipText, styles.fundingChipText]} numberOfLines={1}>
                {item.fundingAr || item.fundingEn}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Bottom row */}
        <View style={styles.cardFooter}>
          {item.degreeAr || item.degreeEn ? (
            <View style={styles.degreeTag}>
              <MaterialCommunityIcons name="certificate" size={13} color="#6B7280" />
              <Text style={styles.degreeText} numberOfLines={1}>
                {item.degreeAr || item.degreeEn}
              </Text>
            </View>
          ) : null}
          {item.deadline ? (
            <View style={styles.deadlineTag}>
              <Ionicons name="calendar-outline" size={13} color="#EF4444" />
              <Text style={styles.deadlineText} numberOfLines={1}>{item.deadline}</Text>
            </View>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={{ height: 40 }} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>المنح الدراسية</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Search & Filter */}
      <SearchAndFilter
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={() => {}}
        placeholder="ابحث عن منحة دراسية..."
        filterVisible={showFilter}
        setFilterVisible={setShowFilter}
        onReset={handleResetFilters}
        onApply={handleApplyFilters}
      >
        {/* Funding Filter */}
        <View style={styles.filterSection}>
          <View style={styles.filterLabelRow}>
            <Ionicons name="wallet-outline" size={18} color="#10B981" />
            <Text style={styles.filterLabel}>نوع التمويل</Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScrollList}
          >
            {FUNDING_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option}
                style={[styles.filterChip, tempFunding === option && styles.filterChipActive]}
                onPress={() => setTempFunding(option)}
              >
                {tempFunding === option && (
                  <Ionicons name="checkmark-circle" size={14} color="#10B981" style={{ marginLeft: 4 }} />
                )}
                <Text
                  style={[styles.filterChipText, tempFunding === option && styles.filterChipTextActive]}
                >
                  {option === 'الكل' ? option : option === 'Fully Funded' ? 'ممولة بالكامل' : option === 'Partial' ? 'تمويل جزئي' : 'تمويل ذاتي'}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.filterDivider} />

        {/* Degree Filter */}
        <View style={styles.filterSection}>
          <View style={styles.filterLabelRow}>
            <MaterialCommunityIcons name="certificate" size={18} color="#10B981" />
            <Text style={styles.filterLabel}>الدرجة العلمية</Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScrollList}
          >
            {DEGREE_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option}
                style={[styles.filterChip, tempDegree === option && styles.filterChipActive]}
                onPress={() => setTempDegree(option)}
              >
                {tempDegree === option && (
                  <Ionicons name="checkmark-circle" size={14} color="#10B981" style={{ marginLeft: 4 }} />
                )}
                <Text
                  style={[styles.filterChipText, tempDegree === option && styles.filterChipTextActive]}
                >
                  {option === 'الكل' ? option : option}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </SearchAndFilter>

      {/* Results count */}
      {!loading && (
        <View style={styles.resultsBar}>
          <Text style={styles.resultsText}>
            {totalCount} منحة متوفرة
          </Text>
        </View>
      )}

      {/* Scholarship List */}
      {loading && page === 1 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#10B981" />
          <Text style={styles.loadingText}>جاري تحميل المنح الدراسية...</Text>
        </View>
      ) : (
        <FlatList
          data={scholarships}
          renderItem={renderScholarshipCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#10B981']} />
          }
          onEndReached={() => {
            if (!loading && hasMore) fetchScholarships(false);
          }}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            loading && page > 1 ? (
              <ActivityIndicator color="#10B981" style={{ margin: 20 }} />
            ) : null
          }
          ListEmptyComponent={
            !loading ? (
              <View style={styles.emptyContainer}>
                <MaterialCommunityIcons name="school-outline" size={64} color="#D1D5DB" />
                <Text style={styles.emptyText}>
                  {searchQuery ? 'لا توجد نتائج بحث' : 'لا توجد منح دراسية حالياً'}
                </Text>
                <Text style={styles.emptySubText}>
                  سيتم إضافة منح دراسية جديدة قريباً
                </Text>
              </View>
            ) : null
          }
        />
      )}

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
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
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'right',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#9CA3AF',
  },
  resultsBar: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  resultsText: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'right',
    fontWeight: '500',
  },
  list: {
    paddingVertical: 12,
  },
  // Card styles
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    marginHorizontal: 16,
    marginBottom: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  cardImageContainer: {
    width: '100%',
    height: 160,
    backgroundColor: '#F3F4F6',
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  cardImagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
  },
  featuredBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F59E0B',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  featuredBadgeText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
  },
  cardContent: {
    padding: 16,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    lineHeight: 26,
    textAlign: 'right',
    marginBottom: 10,
  },
  chipRow: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  chip: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  chipText: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
  },
  fundingChip: {
    backgroundColor: '#ECFDF5',
  },
  fundingChipText: {
    color: '#059669',
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  degreeTag: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
  },
  degreeText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  deadlineTag: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  deadlineText: {
    fontSize: 12,
    color: '#EF4444',
    fontWeight: '600',
  },
  // Filter styles
  filterSection: {
    marginBottom: 8,
  },
  filterLabelRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
  },
  filterDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 16,
  },
  filterScrollList: {
    gap: 8,
    paddingBottom: 8,
    paddingHorizontal: 2,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 24,
    backgroundColor: '#F9FAFB',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    gap: 4,
  },
  filterChipActive: {
    backgroundColor: '#ECFDF5',
    borderColor: '#10B981',
  },
  filterChipText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: '#059669',
    fontWeight: '700',
  },
  // Empty state
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    paddingHorizontal: 40,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 16,
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '600',
  },
  emptySubText: {
    textAlign: 'center',
    marginTop: 6,
    color: '#9CA3AF',
    fontSize: 13,
  },
});
