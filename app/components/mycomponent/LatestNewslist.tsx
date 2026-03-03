import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Image, 
  TouchableOpacity, 
  ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import { API_URL, fixImageUrl } from '../../src/services/api';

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
}

export function LatestNewslist() {
  const router = useRouter();
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLatestNews();
  }, []);

  const fetchLatestNews = async () => {
    try {
      const response = await fetch(`${API_URL}/news?limit=5&sortBy=latest`);
      if (!response.ok) {
        setNews([]);
        return;
      }
      const data = await response.json();
      if (data && Array.isArray(data.items)) {
        setNews(data.items.slice(0, 5));
      } else {
        setNews([]);
      }
    } catch (error) {
      console.error('Error fetching latest news:', error);
      setNews([]);
    } finally {
      setLoading(false);
    }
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
      {news.map((item) => (
        <TouchableOpacity 
          key={item.id}
          style={styles.card} 
          activeOpacity={0.8}
          onPress={() => router.push(`/news/${item.id}`)}
        >
          <View style={styles.content}>
            <Text style={styles.title} numberOfLines={3}>
              {item.title}
            </Text>
            
            <View style={styles.footer}>
              <Text style={styles.sourceText}>{item.source.name}</Text>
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
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    gap: 12,
    marginVertical: 10,
  },
  loadingContainer: {
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    flexDirection: 'row-reverse',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  imageContainer: {
    width: 90,
    height: 90,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
    marginRight: 12,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    height: 90,
    paddingVertical: 4,
    alignItems: 'stretch',
  },
  title: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1F2937',
    lineHeight: 22,
  },
  footer: {
    flexDirection: 'row',
    // writingDirection removed
    alignItems: 'center',
    gap: 8,
  },
  sourceText: {
    fontSize: 13,
    color: '#10B981',
    fontWeight: '600',
  },
  timeText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D5DB',
  },
});
