import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../../src/services/api';

interface NewsSource {
  name: string;
  logoUrl?: string;
}

interface BreakingNewsItem {
  id: string;
  title: string;
  source: NewsSource;
  publishedAt: string;
}

export function BreakingNewsBanner() {
  const router = useRouter();
  const [breakingNews, setBreakingNews] = useState<BreakingNewsItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    fetchBreakingNews();
    const interval = setInterval(fetchBreakingNews, 120000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Pulsing animation for the badge
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    if (breakingNews.length > 1) {
      const interval = setInterval(() => {
        // Fade out
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }).start(() => {
          // Switch news
          setCurrentIndex((prev) => (prev + 1) % breakingNews.length);
          // Fade in
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }).start();
        });
      }, 5000); // Rotate every 5 seconds

      return () => clearInterval(interval);
    }
  }, [breakingNews.length]);

  const fetchBreakingNews = async () => {
    try {
      const response = await fetch(`${API_URL}/news/breaking/list`);
      if (!response.ok) {
        console.error('Failed to fetch breaking news:', response.status);
        return;
      }
      const data = await response.json();
      if (Array.isArray(data)) {
        setBreakingNews(data);
      } else {
        console.error('Invalid data format for breaking news');
        setBreakingNews([]);
      }
    } catch (error) {
      console.error('Error fetching breaking news:', error);
      setBreakingNews([]);
    }
  };

  if (breakingNews.length === 0) {
    return null;
  }

  const currentNews = breakingNews[currentIndex];

  // Safety check: ensure currentNews exists and has required properties
  if (!currentNews || !currentNews.title || !currentNews.id) {
    return null;
  }

  const handlePress = () => {
    router.push(`/news/${currentNews.id}`);
  };

  return (
    <TouchableOpacity 
      style={styles.container} 
      onPress={handlePress}
      activeOpacity={0.9}
    >
      {/* Animated Background Pattern */}
      <View style={styles.backgroundPattern} />

      <View style={styles.contentWrapper}>
        {/* Top Row: Badge and News Text */}
        <View style={styles.topRow}>
          {/* Breaking Badge */}
          <Animated.View 
            style={[
              styles.badge,
              {
                transform: [{ scale: pulseAnim }],
              },
            ]}
          >
            <Ionicons name="flash" size={16} color="#fbfb00e4" style={styles.badgeIcon} />
            <Text style={styles.badgeText}>عاجل</Text>
            </Animated.View>

          {/* Static (Faded) News Text */}
          <View style={styles.textContainer}>
            <Animated.View style={{ opacity: fadeAnim }}>
              <Text style={styles.newsText} numberOfLines={2}>
                {currentNews.title}
              </Text>
            </Animated.View>
          </View>
        </View>

        {/* Bottom Row: Progress Dots */}
        {breakingNews.length > 1 && (
          <View style={styles.dotsContainer}>
            {breakingNews.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  index === currentIndex && styles.activeDot,
                ]}
              />
            ))}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#DC2626',
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
    borderBottomWidth: 3,
    borderBottomColor: '#991B1B',
  },
  backgroundPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  contentWrapper: {
    paddingTop: 12,
    paddingBottom: 8,
  },
  topRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  badge: {
    backgroundColor: '#991B1B',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    marginLeft: 16,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
    borderLeftWidth: 3,
    borderLeftColor: '#DC2626',
  },
  badgeIcon: {
    marginLeft: 2,
  },
  badgeText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#4ADE80',
    marginRight: -2,
  },
  textContainer: {
    flex: 1,
    overflow: 'hidden',
    paddingLeft: 16,
  },
  newsText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'right',
    lineHeight: 24,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
    paddingTop: 8,
    paddingBottom: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  activeDot: {
    backgroundColor: '#fff',
    width: 18,
    height: 6,
    borderRadius: 3,
  },
});
