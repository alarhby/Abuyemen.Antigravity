import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/services/api';
import { authService } from '../../src/services/auth';

export default function LmsMyCourses() {
  const router = useRouter();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchMyCourses = useCallback(async () => {
    try {
      const user = await authService.getCurrentUser();
      const userId = user?.id || 'dummy-user-id';
      const response = await api.get(`/v1/my-courses?userId=${userId}`);
      setRegistrations(response.data);
    } catch (error) {
      console.error('Failed to fetch my courses:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchMyCourses();
  }, [fetchMyCourses]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchMyCourses();
  };

  const renderStatusBadge = (status: string) => {
    let bgColor = '#C9DEFF';
    let textColor = '#203044';

    if (status === 'Pending') {
      bgColor = '#FFDCC3';
      textColor = '#904D00';
    } else if (status === 'Under_Review') {
      bgColor = '#C4D0FF';
      textColor = '#003EA9';
    } else if (status === 'Paid') {
      bgColor = '#C9FFDF';
      textColor = '#006945';
    } else if (status === 'Rejected') {
      bgColor = '#FFEFEF';
      textColor = '#BA0012';
    }

    return (
      <View style={[styles.badge, { backgroundColor: bgColor }]}>
        <Text style={[styles.badgeText, { color: textColor }]}>{status.replace('_', ' ')}</Text>
      </View>
    );
  };

  const renderItem = ({ item }: { item: any }) => {
    const { course } = item;
    
    return (
      <TouchableOpacity 
        style={styles.card}
        onPress={() => router.push(`/lms/course-room/${course.id}?paymentStatus=${item.paymentStatus}`)}
      >
        <Image 
          source={{ uri: course.institute?.logoUrl || 'https://via.placeholder.com/150' }} 
          style={styles.image} 
        />
        <View style={styles.cardContent}>
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={2}>{course.title}</Text>
          </View>
          <Text style={styles.institute}>{course.institute?.name}</Text>
          <View style={styles.footerRow}>
            {renderStatusBadge(item.paymentStatus)}
            {item.paymentStatus === 'Paid' ? (
              <View style={styles.actionRow}>
                <Text style={styles.enterText}>Enter Room</Text>
                <Ionicons name="arrow-forward" size={16} color="#0050D4" />
              </View>
            ) : item.paymentStatus === 'Pending' || item.paymentStatus === 'Rejected' ? (
              <TouchableOpacity 
                style={[styles.actionRow, { backgroundColor: '#EAF1FF', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }]}
                onPress={() => router.push(`/lms/upload-receipt?registrationId=${item.id}`)}
              >
                <Ionicons name="cloud-upload-outline" size={16} color="#0050D4" />
                <Text style={[styles.enterText, { fontSize: 13, marginLeft: 4 }]}>Upload Receipt</Text>
              </TouchableOpacity>
            ) : item.paymentStatus === 'Under_Review' ? (
              <View style={styles.actionRow}>
                <Ionicons name="time-outline" size={16} color="#4D5D73" />
                <Text style={[styles.enterText, { color: '#4D5D73', fontSize: 13, marginLeft: 4 }]}>Verifying</Text>
              </View>
            ) : (
              <View style={styles.actionRow}>
                <Ionicons name="lock-closed" size={16} color="#68788F" />
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#203044" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Courses</Text>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        data={registrations}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          !loading ? <Text style={styles.emptyText}>You haven't registered for any courses yet.</Text> : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6FF' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#C9DEFF',
  },
  backButton: { padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#203044' },
  listContainer: { padding: 16 },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: '#C9DEFF',
  },
  cardContent: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#203044',
  },
  institute: {
    fontSize: 13,
    color: '#4D5D73',
    marginTop: 4,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  enterText: {
    color: '#0050D4',
    fontWeight: 'bold',
    fontSize: 14,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 60,
    color: '#4D5D73',
    fontSize: 16,
  },
});
