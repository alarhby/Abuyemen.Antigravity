import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { fixImageUrl } from '../../src/services/api';

interface NewsSource {
  name: string;
  logoUrl?: string;
}

interface NewsItem {
  id: string;
  title: string;
  summary: string;
  imageUrl: string | null;
  source: NewsSource;
  publishedAt: string;
  url: string;
}

interface NewsCardProps {
  item: NewsItem;
}

export const NewsCard: React.FC<NewsCardProps> = ({ item }) => {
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
      style={styles.card} 
      activeOpacity={0.8}
      onPress={() => router.push(`/news/${item.id}`)}
    >
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={3}>
          {item.title}
        </Text>
        
        <View style={styles.footer}>
          <Text style={styles.sourceText}>{item.source?.name}</Text>
          <View style={styles.dot} />
          <Text style={styles.timeText}>{getTimeAgo(item.publishedAt)}</Text>
        </View>
      </View>

      <View style={styles.imageContainer}>
        {item.imageUrl ? (
          <Image source={{ uri: fixImageUrl(item.imageUrl) }} style={styles.image} />
        ) : (
          <View style={styles.placeholderImage}>
            <Text style={styles.placeholderText}>أبو يمن</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row-reverse',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#C9DEFF',
    marginBottom: 10,
  },
  imageContainer: {
    width: 88,
    height: 88,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#EAF1FF',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#DCE9FF',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#EAF1FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 12,
    color: '#4D5D73',
    fontWeight: '700',
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    height: 88,
    paddingVertical: 2,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: '#203044',
    textAlign: 'right',
    lineHeight: 21,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sourceText: {
    fontSize: 12,
    color: '#006945',
    fontWeight: '700',
  },
  timeText: {
    fontSize: 11,
    color: '#68788F',
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#C9DEFF',
  },
});
