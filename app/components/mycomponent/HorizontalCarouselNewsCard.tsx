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
    height: 210,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#E5E7EB',
    position: 'relative',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  carouselImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  carouselPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#b0bbc4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  carouselPlaceholderText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  carouselOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    top: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.42)', // overlay background
    justifyContent: 'space-between',
    padding: 16,
  },
  carouselTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  breakingBadgeSmall: {
    backgroundColor: '#EF4444',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 3,
  },
  breakingBadgeTextSmall: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  carouselSourceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 14,
    gap: 6,
  },
  carouselSourceName: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  carouselSourceLogo: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#fff',
  },
  carouselSourceLogoFallback: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#fff',
  },
  carouselSourceInitial: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  carouselBottomContent: {
    alignItems: 'flex-end',
    gap: 6,
  },
  carouselTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'right',
    lineHeight: 22,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  carouselTimeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  carouselTimeText: {
    color: '#E5E7EB',
    fontSize: 11,
  },
});
