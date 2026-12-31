import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Image, 
  TouchableOpacity, 
  ActivityIndicator, 
  Linking,
  Platform,
  Dimensions,
  FlatList
} from 'react-native';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { placesService, Place } from '../../src/services/places';
import { StatusBar } from 'expo-status-bar';

const { width } = Dimensions.get('window');

export default function PlaceDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [place, setPlace] = useState<Place | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) loadPlace();
  }, [id]);

  const loadPlace = async () => {
    setLoading(true);
    try {
      const data = await placesService.getOne(id as string);
      setPlace(data);
    } catch (error) {
      console.error('Load place error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#006945" />
      </View>
    );
  }

  if (!place) {
    return (
      <View style={styles.center}>
        <Text>المكان غير موجود</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.retryButton}>
          <Text style={styles.retryText}>العودة</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Handle Photo Logic (5 photos: Owner first, then users)
  const allPhotos = place.metadata?.photos || [];
  // For this demo, we'll just take the top 5
  // Note: Owner filtering would depend on matching owner name with author attributions
  const displayPhotos = allPhotos.slice(0, 5);

  const openInMaps = () => {
    const scheme = Platform.OS === 'ios' ? 'maps:' : 'geo:';
    const latLng = JSON.parse(place.location || '{}');
    const label = place.name;
    const url = Platform.OS === 'ios' 
      ? `maps:?q=${label}&ll=${latLng.latitude},${latLng.longitude}` 
      : `${scheme}${latLng.latitude},${latLng.longitude}?q=${encodeURIComponent(label)}`;

    Linking.openURL(url);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Stack.Screen 
        options={{ 
          headerShown: true,
          headerTransparent: true,
          headerTitle: '',
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()} style={styles.roundHeaderBtn}>
              <Ionicons name="arrow-forward" size={24} color="#fff" />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <View style={{ flexDirection: 'row-reverse', gap: 10 }}>
              <TouchableOpacity onPress={() => {}} style={styles.roundHeaderBtn}>
                <Ionicons name="share-outline" size={24} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => {}} style={styles.roundHeaderBtn}>
                <Ionicons name="heart-outline" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
          ),
        }} 
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Main Photo Gallery */}
        <ScrollView 
          horizontal 
          pagingEnabled 
          showsHorizontalScrollIndicator={false}
          style={styles.gallery}
        >
          {displayPhotos.length > 0 ? (
            displayPhotos.map((photo: any, index: number) => (
              <Image 
                key={index}
                source={{ uri: placesService.getPhotoUrl(photo.name, 1200) }} 
                style={styles.galleryImage}
              />
            ))
          ) : (
            <View style={[styles.galleryImage, styles.noImage]}>
              <Ionicons name="image-outline" size={64} color="#C9DEFF" />
            </View>
          )}
        </ScrollView>

        <View style={styles.infoContent}>
          {/* Title & Stats */}
          <View style={styles.mainInfo}>
            <Text style={styles.name}>{place.name}</Text>
            <View style={styles.statsRow}>
              <View style={styles.ratingBox}>
                <Ionicons name="star" size={20} color="#FBBF24" />
                <Text style={styles.ratingText}>{place.rating}</Text>
              </View>
              <Text style={styles.reviewCount}>{place.userRatingCount} تقييم</Text>
              <View style={styles.dot} />
              <Text style={styles.categoryText}>{place.category || 'نشاط تجاري'}</Text>
            </View>
          </View>

          {/* Action Row */}
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.mainActionBtn} onPress={openInMaps}>
              <Ionicons name="navigate-outline" size={20} color="#fff" />
              <Text style={styles.mainActionBtnText}>الاتجاهات</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryActionBtn}>
              <Ionicons name="call-outline" size={20} color="#006945" />
              <Text style={styles.secondaryActionBtnText}>اتصال</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryActionBtn}>
              <Ionicons name="globe-outline" size={20} color="#006945" />
              <Text style={styles.secondaryActionBtnText}>الموقع</Text>
            </TouchableOpacity>
          </View>

          {/* AI Summary */}
          {place.metadata?.aiSummary ? (
            <View style={styles.section}>
              <View style={styles.summaryCard}>
                <View style={styles.summaryHeader}>
                  <Ionicons name="sparkles" size={18} color="#732EE4" />
                  <Text style={styles.summaryLabel}>ملخص ذكي</Text>
                </View>
                <Text style={styles.summaryText}>{place.metadata.aiSummary}</Text>
              </View>
            </View>
          ) : null}

          {/* Location Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>الموقع</Text>
            <View style={styles.locationCard}>
              <Ionicons name="location-outline" size={20} color="#006945" style={{ marginLeft: 10 }} />
              <Text style={styles.addressText}>{place.address}</Text>
            </View>
          </View>

          {/* Business Hours */}
          {place.metadata?.openingHours && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>ساعات العمل</Text>
              <View style={styles.hoursCard}>
                {place.metadata.openingHours.weekdayDescriptions?.map((desc: string, i: number) => (
                  <View key={i} style={styles.hourRow}>
                    <Text style={styles.hourText}>{desc}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Reviews */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>أبرز التقييمات</Text>
            {place.metadata?.reviews?.map((rev: any, i: number) => (
              <View key={i} style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <View style={styles.starRow}>
                    {[1, 2, 3, 4, 5].map(s => (
                      <Ionicons 
                        key={s} 
                        name="star" 
                        size={12} 
                        color={s <= (rev.rating || 0) ? "#FBBF24" : "#C9DEFF"} 
                      />
                    ))}
                  </View>
                  <Text style={styles.reviewerName}>{rev.authorAttribution?.displayName}</Text>
                </View>
                <Text style={styles.reviewBody}>{rev.text?.text}</Text>
                <Text style={styles.reviewDate}>{rev.relativePublishTimeDescription}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  roundHeaderBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gallery: {
    width: '100%',
    height: 350,
  },
  galleryImage: {
    width: width,
    height: 350,
    resizeMode: 'cover',
  },
  noImage: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#EAF1FF',
  },
  infoContent: {
    marginTop: -30,
    backgroundColor: '#fff',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 24,
  },
  mainInfo: {
    alignItems: 'flex-end',
    marginBottom: 24,
  },
  name: {
    fontSize: 26,
    fontWeight: '800',
    color: '#203044',
    marginBottom: 10,
    textAlign: 'right',
  },
  statsRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  ratingBox: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#FFF3E8',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FFDCC3',
  },
  ratingText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#904D00',
    marginRight: 4,
  },
  reviewCount: {
    fontSize: 14,
    color: '#4D5D73',
    marginRight: 10,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#006945',
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#C9DEFF',
    marginHorizontal: 10,
  },
  actionRow: {
    flexDirection: 'row-reverse',
    marginBottom: 32,
    gap: 12,
  },
  mainActionBtn: {
    flex: 1.5,
    height: 50,
    backgroundColor: '#006945',
    borderRadius: 12,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  mainActionBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryActionBtn: {
    flex: 1,
    height: 50,
    backgroundColor: '#E6FFF5',
    borderRadius: 12,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: '#C9FFDF',
  },
  secondaryActionBtnText: {
    color: '#006945',
    fontSize: 14,
    fontWeight: '700',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#203044',
    marginBottom: 16,
    textAlign: 'right',
  },
  locationCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#F4F6FF',
    padding: 16,
    borderRadius: 12,
  },
  addressText: {
    flex: 1,
    fontSize: 14,
    color: '#203044',
    lineHeight: 20,
    textAlign: 'right',
  },
  hoursCard: {
    backgroundColor: '#F4F6FF',
    padding: 16,
    borderRadius: 12,
  },
  hourRow: {
    marginBottom: 6,
  },
  hourText: {
    fontSize: 13,
    color: '#4D5D73',
    textAlign: 'right',
  },
  reviewCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EAF1FF',
    marginBottom: 16,
  },
  reviewHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  reviewerName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#203044',
  },
  starRow: {
    flexDirection: 'row',
  },
  reviewBody: {
    fontSize: 13,
    color: '#4D5D73',
    lineHeight: 20,
    textAlign: 'right',
    marginBottom: 8,
  },
  reviewDate: {
    fontSize: 11,
    color: '#68788F',
    textAlign: 'right',
  },
  retryButton: {
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#006945',
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontWeight: '700',
  },
  summaryCard: {
    backgroundColor: '#EADDFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#EDE9FE',
  },
  summaryHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: '#732EE4',
  },
  summaryText: {
    fontSize: 14,
    color: '#4C1D95',
    lineHeight: 22,
    textAlign: 'right',
  },
});
