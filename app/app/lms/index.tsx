import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/services/api';

export default function LmsIndex() {
  const router = useRouter();
  const [courses, setCourses] = useState<any[]>([]);
  const [myRegistrations, setMyRegistrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // grid, list, calendar

  const getUserId = async () => {
    try {
      const userStr = await AsyncStorage.getItem('user');
      if (userStr) return JSON.parse(userStr).id;
    } catch (e) {}
    return 'dummy-user-id';
  };

  const fetchCourses = useCallback(async () => {
    try {
      const response = await api.get('/v1/courses');
      setCourses(response.data);
      
      const userId = await getUserId();
      const myCoursesRes = await api.get(`/v1/my-courses?userId=${userId}`);
      setMyRegistrations(myCoursesRes.data || []);
    } catch (error) {
      console.error('Failed to fetch courses:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchCourses();
  };

  const renderCourseBadge = (status: string, booked: number, max: number) => {
    let text = status;
    let bgColor = '#E5E7EB';
    let textColor = '#374151';

    if (max && max - booked <= 5 && max - booked > 0) {
      text = 'Limited Seats';
      bgColor = '#FEF3C7';
      textColor = '#D97706';
    } else if (status === 'Started') {
      bgColor = '#DCFCE7';
      textColor = '#15803D';
    } else if (status === 'Finished') {
      bgColor = '#F3F4F6';
      textColor = '#6B7280';
    }

    return (
      <View style={[styles.badge, { backgroundColor: bgColor }]}>
        <Text style={[styles.badgeText, { color: textColor }]}>{text}</Text>
      </View>
    );
  };

  const renderGridItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.gridCard}
      onPress={() => router.push(`/lms/${item.id}`)}
    >
      <View style={styles.imageContainer}>
        <Image 
          source={{ uri: item.institute?.logoUrl || 'https://via.placeholder.com/150' }} 
          style={styles.courseImage} 
        />
        <View style={styles.badgeContainer}>
          {myRegistrations.some(r => r.courseId === item.id) && (
            <View style={[styles.badge, { backgroundColor: '#DBEAFE', marginBottom: 4 }]}>
              <Text style={[styles.badgeText, { color: '#1E40AF' }]}>Booked</Text>
            </View>
          )}
          {renderCourseBadge(item.status, item.bookedSeats, item.maxSeats)}
        </View>
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.courseTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.instituteName}>{item.institute?.name}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{item.price === 0 ? 'Free' : `${item.price} ${item.currency}`}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Abu Yemen Academy</Text>
        <TouchableOpacity onPress={() => router.push('/lms/my-courses')} style={styles.myCoursesBtn}>
          <Ionicons name="book-outline" size={24} color="#111827" />
        </TouchableOpacity>
      </View>

      <View style={styles.viewToggles}>
        <TouchableOpacity 
          style={[styles.toggleBtn, viewMode === 'grid' && styles.toggleBtnActive]}
          onPress={() => setViewMode('grid')}
        >
          <Ionicons name="grid" size={20} color={viewMode === 'grid' ? '#FFF' : '#6B7280'} />
          <Text style={[styles.toggleText, viewMode === 'grid' && styles.toggleTextActive]}>Grid</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.toggleBtn, viewMode === 'list' && styles.toggleBtnActive]}
          onPress={() => setViewMode('list')}
        >
          <Ionicons name="list" size={20} color={viewMode === 'list' ? '#FFF' : '#6B7280'} />
          <Text style={[styles.toggleText, viewMode === 'list' && styles.toggleTextActive]}>List</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={courses}
        keyExtractor={(item) => item.id}
        renderItem={renderGridItem}
        numColumns={viewMode === 'grid' ? 2 : 1}
        key={viewMode}
        contentContainerStyle={styles.listContainer}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          !loading ? <Text style={styles.emptyText}>No courses available right now.</Text> : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: { padding: 8 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  myCoursesBtn: { padding: 8 },
  viewToggles: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  toggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#E5E7EB',
    gap: 6,
  },
  toggleBtnActive: {
    backgroundColor: '#3B82F6',
  },
  toggleText: {
    color: '#6B7280',
    fontWeight: '600',
  },
  toggleTextActive: {
    color: '#FFF',
  },
  listContainer: {
    padding: 8,
  },
  gridCard: {
    flex: 1,
    margin: 8,
    backgroundColor: '#FFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  imageContainer: {
    width: '100%',
    height: 120,
    position: 'relative',
  },
  courseImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#E5E7EB',
  },
  badgeContainer: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  cardContent: {
    padding: 12,
  },
  courseTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  instituteName: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 14,
    fontWeight: '700',
    color: '#3B82F6',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    color: '#6B7280',
  },
});
