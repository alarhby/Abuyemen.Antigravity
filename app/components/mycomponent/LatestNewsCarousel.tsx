import React, { useEffect, useState, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  Image, 
  TouchableOpacity, 
  Dimensions, 
  ActivityIndicator,
  NativeSyntheticEvent,
  NativeScrollEvent
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { API_URL, fixImageUrl } from '../../src/services/api';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 40;

interface NewsSource {
  name: string;
  logoUrl?: string;
}

interface NewsItem {
  id: string;
  title: string;
  imageUrl: string | null;
  source: NewsSource;
  publishedAt: string;
  isBreaking: boolean;
}

export function LatestNewsCarousel() {
  const router = useRouter();
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    fetchLatestNews();
  }, []);

  const fetchLatestNews = async () => {
    try {
      const response = await fetch(`${API_URL}/news?limit=5&sortBy=latest`);
      if (!response.ok) {
        console.error('Failed to fetch latest news:', response.status);
        setNews([]);
        return;
      }
      const data = await response.json();
      if (data && Array.isArray(data.items)) {
        setNews(data.items);
      } else {
        console.error('Invalid data format for latest news');
        setNews([]);
      }
    } catch (error) {
      console.error('Error fetching latest news:', error);
      setNews([]);
    } finally {
      setLoading(false);
    }
  };

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offset = event.nativeEvent.contentOffset.x;
    const index = Math.round(offset / width);
    setActiveIndex(index);
  };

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

  const renderItem = ({ item }: { item: NewsItem }) => (
    <TouchableOpacity 
      style={styles.card} 
      activeOpacity={0.9}
      onPress={() => router.push(`/news/${item.id}`)}
    >
      <View style={styles.imageContainer}>
        {item.imageUrl ? (
          <Image source={{ uri: fixImageUrl(item.imageUrl) }} style={styles.image} />
        ) : (
          <View style={styles.placeholderImage}>
            <Text style={styles.placeholderText}>أبو يمن للأخبار</Text>
          </View>
        )}
        

        {/* Breaking Badge if breaking */}
        {item.isBreaking && (
          <View style={styles.breakingBadge}>
            <Ionicons name="flash" size={14} color="#fbfb00e4" />
            <Text style={styles.breakingBadgeText}>عاجل</Text>
          </View>
        )}
      </View>

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>
        
        <View style={styles.footer}>
          <View style={styles.footerItem}>
            <Text style={styles.footerTextSource}>{item.source.name}</Text>
            <MaterialCommunityIcons name="rss" size={16} color="#6B7280" />
          </View>

          <View style={styles.footerItem}>
            <Text style={styles.footerText}>{getTimeAgo(item.publishedAt)}</Text>
            <Ionicons name="time-outline" size={16} color="#6B7280" />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="small" color="#10B981" />
      </View>
    );
  }

  if (news.length === 0) return null;

  return (
    <View style={styles.container}>
      <FlatList
        data={news}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        snapToInterval={width}
        decelerationRate="fast"
        scrollEventThrottle={16}
        inverted // Because we are RTL
      />
      
      {/* Dots Indicator */}
      <View style={styles.dotsContainer}>
        {news.map((_, index) => (
          <View 
            key={index} 
            style={[
              styles.dot, 
              activeIndex === index && styles.activeDot
            ]} 
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
  },
  loadingContainer: {
    height: 250,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: width,
    paddingHorizontal: 20,
  },
  imageContainer: {
    height: 180,
    backgroundColor: '#E5E7EB',
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#d1d8cb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
    opacity: 0.8,
  },

  breakingBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#DC2626',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  breakingBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  content: {
    backgroundColor: '#fff',
    marginTop: -20,
    marginHorizontal: 10,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'right',
    lineHeight: 24,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 12,
  },
  footerItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
  },
  footerText: {
    fontSize: 12,
    color: '#6B7280',
  },
  footerTextSource: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 15,
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E5E7EB',
  },
  activeDot: {
    backgroundColor: '#10B981',
    width: 16,
  },
});
