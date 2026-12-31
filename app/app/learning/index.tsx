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

  const [searchQuery, setSearchQuery] = useState('');
  const [showFilter, setShowFilter] = useState(false);
  const [selectedFunding, setSelectedFunding] = useState('الكل');
  const [selectedDegree, setSelectedDegree] = useState('الكل');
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

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setPage(1);
      setHasMore(true);
      fetchScholarships(true);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleApplyFilters = () => {
    setSelectedFunding(tempFunding);
    setSelectedDegree(tempDegree);
    setShowFilter(false);
    setPage(1);
    setHasMore(true);
    setLoading(true);
    setTimeout(() => fetchScholarships(true), 50);
  };

  const handleResetFilters = () => {
    setTempFunding('الكل');
    setTempDegree('الكل');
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
          <Image source={{ uri: item.imageUrl }} style={styles.cardImage} resizeMode="cover" />
        ) : (
          <View style={styles.cardImagePlaceholder}>
            <MaterialCommunityIcons name="school" size={36} color="#006945" />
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

        {/* Info row */}
        <View style={styles.infoRow}>
          {(item.countryAr || item.countryEn) ? (
            <View style={styles.infoItem}>
              <Ionicons name="location-outline" size={14} color="#006945" />
              <Text style={styles.infoText} numberOfLines={1}>{item.countryAr || item.countryEn}</Text>
            </View>
          ) : null}
          {(item.fundingAr || item.fundingEn) ? (
            <View style={[styles.infoItem, styles.fundingItem]}>
              <Ionicons name="wallet-outline" size={14} color="#006945" />
              <Text style={[styles.infoText, { color: '#006945', fontWeight: '600' }]} numberOfLines={1}>
                {item.fundingAr || item.fundingEn}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.infoRow}>
          {(item.degreeAr || item.degreeEn) ? (
            <View style={styles.infoItem}>
              <MaterialCommunityIcons name="certificate" size={14} color="#4D5D73" />
              <Text style={styles.infoText} numberOfLines={1}>{item.degreeAr || item.degreeEn}</Text>
            </View>
          ) : null}
          {item.deadline ? (
            <View style={[styles.infoItem, styles.deadlineItem]}>
              <Ionicons name="calendar-outline" size={14} color="#B90035" />
              <Text style={[styles.infoText, { color: '#B90035' }]} numberOfLines={1}>{item.deadline}</Text>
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
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#203044" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>المنح الدراسية</Text>
        <View style={{ width: 40 }} />
      </View>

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
        <View style={styles.filterSection}>
          <View style={styles.filterLabelRow}>
            <Ionicons name="wallet-outline" size={18} color="#006945" />
            <Text style={styles.filterLabel}>نوع التمويل</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScrollList}>
            {FUNDING_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option}
                style={[styles.filterChip, tempFunding === option && styles.filterChipActive]}
                onPress={() => setTempFunding(option)}
              >
                {tempFunding === option && <Ionicons name="checkmark-circle" size={14} color="#006945" style={{ marginLeft: 4 }} />}
                <Text style={[styles.filterChipText, tempFunding === option && styles.filterChipTextActive]}>
                  {option === 'الكل' ? option : option}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        <View style={styles.filterDivider} />
        <View style={styles.filterSection}>
          <View style={styles.filterLabelRow}>
            <MaterialCommunityIcons name="certificate" size={18} color="#006945" />
            <Text style={styles.filterLabel}>الدرجة العلمية</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScrollList}>
            {DEGREE_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option}
                style={[styles.filterChip, tempDegree === option && styles.filterChipActive]}
                onPress={() => setTempDegree(option)}
              >
                {tempDegree === option && <Ionicons name="checkmark-circle" size={14} color="#006945" style={{ marginLeft: 4 }} />}
                <Text style={[styles.filterChipText, tempDegree === option && styles.filterChipTextActive]}>
                  {option}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </SearchAndFilter>

      {!loading && (
        <View style={styles.resultsBar}>
          <Text style={styles.resultsText}>{totalCount} منحة متوفرة</Text>
        </View>
      )}

      {loading && page === 1 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#006945" />
          <Text style={styles.loadingText}>جاري تحميل المنح الدراسية...</Text>
        </View>
      ) : (
        <FlatList
          data={scholarships}
          renderItem={renderScholarshipCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#006945']} />}
          onEndReached={() => { if (!loading && hasMore) fetchScholarships(false); }}
          onEndReachedThreshold={0.5}
          ListFooterComponent={loading && page > 1 ? <ActivityIndicator color="#006945" style={{ margin: 20 }} /> : null}
          ListEmptyComponent={
            !loading ? (
              <View style={styles.emptyContainer}>
                <MaterialCommunityIcons name="school-outline" size={64} color="#C9DEFF" />
                <Text style={styles.emptyText}>{searchQuery ? 'لا توجد نتائج بحث' : 'لا توجد منح دراسية حالياً'}</Text>
                <Text style={styles.emptySubText}>سيتم إضافة منح دراسية جديدة قريباً</Text>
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
  container: { flex: 1, backgroundColor: '#F4F6FF' },
  header: {
    flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#fff',
    borderBottomWidth: 1, borderBottomColor: '#EAF1FF',
  },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#EAF1FF', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#203044', textAlign: 'right' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, fontSize: 14, color: '#68788F' },
  resultsBar: { paddingHorizontal: 20, paddingVertical: 8, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#EAF1FF' },
  resultsText: { fontSize: 13, color: '#4D5D73', textAlign: 'right', fontWeight: '500' },
  list: { paddingVertical: 12 },
  card: {
    backgroundColor: '#fff', borderRadius: 20, marginHorizontal: 16, marginBottom: 14,
    overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06, shadowRadius: 12, elevation: 3, borderWidth: 1, borderColor: '#EAF1FF',
  },
  cardImageContainer: { width: '100%', height: 160, backgroundColor: '#EAF1FF', position: 'relative' },
  cardImage: { width: '100%', height: '100%' },
  cardImagePlaceholder: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center', backgroundColor: '#E6FFF5' },
  featuredBadge: {
    position: 'absolute', top: 12, left: 12, flexDirection: 'row', alignItems: 'center',
    gap: 4, backgroundColor: '#904D00', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12,
  },
  featuredBadgeText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  cardContent: { padding: 16, alignItems: 'flex-end' },
  cardTitle: { fontSize: 17, fontWeight: '700', color: '#203044', lineHeight: 26, textAlign: 'right', marginBottom: 12, width: '100%' },
  infoRow: { flexDirection: 'row-reverse', gap: 10, marginBottom: 8, width: '100%' },
  infoItem: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 6,
    backgroundColor: '#F4F6FF', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12, flex: 1,
    borderWidth: 1, borderColor: '#EAF1FF',
  },
  fundingItem: { backgroundColor: '#E6FFF5', borderColor: '#C9FFDF' },
  deadlineItem: { backgroundColor: '#FFEFEF', borderColor: '#FFEFEF' },
  infoText: { fontSize: 12, color: '#4D5D73', fontWeight: '600', flex: 1, textAlign: 'right' },
  filterSection: { marginBottom: 8 },
  filterLabelRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, marginBottom: 12 },
  filterLabel: { fontSize: 16, fontWeight: 'bold', color: '#203044' },
  filterDivider: { height: 1, backgroundColor: '#EAF1FF', marginVertical: 16 },
  filterScrollList: { gap: 8, paddingBottom: 8, paddingHorizontal: 2 },
  filterChip: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 9,
    borderRadius: 24, backgroundColor: '#F4F6FF', borderWidth: 1.5, borderColor: '#C9DEFF', gap: 4,
  },
  filterChipActive: { backgroundColor: '#E6FFF5', borderColor: '#006945' },
  filterChipText: { fontSize: 14, color: '#4D5D73', fontWeight: '500' },
  filterChipTextActive: { color: '#006945', fontWeight: '700' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingTop: 80, paddingHorizontal: 40 },
  emptyText: { textAlign: 'center', marginTop: 16, color: '#4D5D73', fontSize: 16, fontWeight: '600' },
  emptySubText: { textAlign: 'center', marginTop: 6, color: '#68788F', fontSize: 13 },
});
