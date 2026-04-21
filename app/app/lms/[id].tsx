import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Linking, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/services/api';

export default function LmsCourseDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await api.get(`/v1/courses/${id}`);
        setCourse(res.data);
      } catch (err) {
        console.error('Failed to load course details', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </SafeAreaView>
    );
  }

  if (!course) {
    return (
      <SafeAreaView style={styles.center}>
        <Text>Course not found</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.btn}>
          <Text style={styles.btnText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const handleRegister = () => {
    router.push(`/lms/register?courseId=${course.id}&title=${encodeURIComponent(course.title)}&price=${course.price}&currency=${course.currency}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <View style={styles.headerImageContainer}>
          <Image 
            source={{ uri: course.institute?.logoUrl || 'https://via.placeholder.com/400x200' }} 
            style={styles.headerImage} 
          />
          <TouchableOpacity onPress={() => router.back()} style={styles.backButtonAbsolute}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{course.title}</Text>
            <View style={styles.priceTag}>
              <Text style={styles.priceText}>
                {course.price === 0 ? 'Free' : `${course.price} ${course.currency}`}
              </Text>
            </View>
          </View>

          <View style={styles.instituteRow}>
            <Ionicons name="school" size={20} color="#6B7280" />
            <Text style={styles.instituteName}>{course.institute?.name}</Text>
          </View>
          
          <View style={styles.infoCards}>
            <View style={styles.infoCard}>
              <Ionicons name="calendar-outline" size={24} color="#3B82F6" />
              <Text style={styles.infoLabel}>Starts</Text>
              <Text style={styles.infoValue}>
                {course.startDate ? new Date(course.startDate).toLocaleDateString() : 'TBA'}
              </Text>
            </View>
            <View style={styles.infoCard}>
              <Ionicons name="people-outline" size={24} color="#3B82F6" />
              <Text style={styles.infoLabel}>Seats</Text>
              <Text style={styles.infoValue}>
                {course.maxSeats ? `${course.bookedSeats}/${course.maxSeats}` : 'Unlimited'}
              </Text>
            </View>
            <View style={styles.infoCard}>
              <Ionicons name="information-circle-outline" size={24} color="#3B82F6" />
              <Text style={styles.infoLabel}>Status</Text>
              <Text style={styles.infoValue}>{course.status}</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>{course.description || 'No description provided.'}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Requirements</Text>
            <Text style={styles.description}>{course.requirements || 'No special requirements.'}</Text>
          </View>

        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.registerBtn} onPress={handleRegister}>
          <Text style={styles.registerBtnText}>Book a Seat</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerImageContainer: {
    width: '100%',
    height: 220,
    position: 'relative',
  },
  headerImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#E5E7EB',
  },
  backButtonAbsolute: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 8,
    borderRadius: 20,
  },
  content: {
    padding: 20,
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  title: {
    flex: 1,
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginRight: 16,
  },
  priceTag: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  priceText: {
    color: '#2563EB',
    fontWeight: 'bold',
    fontSize: 16,
  },
  instituteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    gap: 8,
  },
  instituteName: {
    fontSize: 16,
    color: '#4B5563',
  },
  infoCards: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  infoCard: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  infoLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    color: '#4B5563',
    lineHeight: 24,
  },
  footer: {
    padding: 16,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  registerBtn: {
    backgroundColor: '#3B82F6',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  registerBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  btn: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#3B82F6',
    borderRadius: 8,
  },
  btnText: { color: '#FFF' },
});
