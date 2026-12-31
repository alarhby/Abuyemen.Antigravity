import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { fixImageUrl } from '../../src/services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface NewsSource {
  id: string;
  name: string;
  logoUrl?: string;
  _count?: { items: number };
}

interface NewsItem {
  id: string;
  title: string;
  summary: string;
  imageUrl: string | null;
  source: NewsSource;
  publishedAt: string;
  url: string;
  isBreaking: boolean;
}

interface HorizontalCarouselNewsCardProps {
  item: NewsItem;
}

export const HorizontalCarouselNewsCard: React.FC<HorizontalCarouselNewsCardProps> = ({ item }) => {
  const router = useRouter();

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / 60000);

    if (diffInMinutes < 1) return 'الآن';
    if (diffInMinutes < 60) return `منذ ${diffInMinutes} دقيقة`;
    const hours = Math.floor(diffInMinutes / 60);
    if (hours < 24) return `منذ ${hours} ساعة`;
    const days = Math.floor(hours / 24);
    return `منذ ${days} يوم`;
  };

  return (
    <TouchableOpacity
      style={styles.carouselCard}
      activeOpacity={0.9}
      onPress={() => router.push(`/news/${item.id}`)}
    >
      <View style={styles.carouselImageContainer}>
        {item.imageUrl ? (
          <Image source={{ uri: fixImageUrl(item.imageUrl) }} style={styles.carouselImage} />
        ) : (
          <View style={styles.carouselPlaceholder}>
            <Text style={styles.carouselPlaceholderText}>أبو يمن للأخبار</Text>
          </View>
        )}

        {/* Dark Gradient / Bottom Overlay */}
        <View style={styles.carouselOverlay}>
          {/* Top Row: Floating Badges */}
          <View style={styles.carouselTopRow}>
            {item.isBreaking && (
              <View style={styles.breakingBadgeSmall}>
                <Ionicons name="flash" size={12} color="#fff" />
                <Text style={styles.breakingBadgeTextSmall}>عاجل</Text>
              </View>
            )}

            {/* Source logo image + Name */}
            <View style={styles.carouselSourceContainer}>
              <Text style={styles.carouselSourceName}>{item.source.name}</Text>
              {item.source.logoUrl ? (
                <Image
                  source={{ uri: fixImageUrl(item.source.logoUrl) }}
                  style={styles.carouselSourceLogo}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.carouselSourceLogoFallback}>
                  <Text style={styles.carouselSourceInitial}>{item.source.name.charAt(0)}</Text>
                </View>
              )}
            </View>
          </View>

          {/* Title & Time Ago */}
          <View style={styles.carouselBottomContent}>
            <Text style={styles.carouselTitle} numberOfLines={2}>
              {item.title}
            </Text>

            <View style={styles.carouselTimeContainer}>
              <Text style={styles.carouselTimeText}>{getTimeAgo(item.publishedAt)}</Text>
              <Ionicons name="time-outline" size={13} color="#E5E7EB" />
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  carouselCard: {
    width: SCREEN_WIDTH,
    paddingHorizontal: 16,
  },
  carouselImageContainer: {
    height: 204,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#EAF1FF',
    borderWidth: 1,
    borderColor: '#C9DEFF',
    position: 'relative',
  },
  carouselImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  carouselPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#006945',
    justifyContent: 'center',
    alignItems: 'center',
  },
  carouselPlaceholderText: {
    color: '#C9FFDF',
    fontSize: 18,
    fontWeight: '700',
  },
  carouselOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    top: 0,
    backgroundColor: 'rgba(0, 15, 33, 0.45)',
    justifyContent: 'space-between',
    padding: 14,
  },
  carouselTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  breakingBadgeSmall: {
    backgroundColor: '#B90035',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 9999,
    gap: 3,
  },
  breakingBadgeTextSmall: {
    color: '#FFEFEF',
    fontSize: 10,
    fontWeight: '700',
  },
  carouselSourceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 15, 33, 0.6)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 9999,
    gap: 6,
  },
  carouselSourceName: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  carouselSourceLogo: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  carouselSourceLogoFallback: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#006945',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#00FEAD',
  },
  carouselSourceInitial: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  carouselBottomContent: {
    alignItems: 'flex-end',
    gap: 6,
  },
  carouselTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'right',
    lineHeight: 22,
  },
  carouselTimeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  carouselTimeText: {
    color: '#D7E6FF',
    fontSize: 11,
  },
});
