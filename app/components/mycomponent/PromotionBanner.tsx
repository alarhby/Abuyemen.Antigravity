import React, { useEffect, useState, useRef } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Dimensions, FlatList, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { useRouter } from 'expo-router';
import { promotionService, Promotion } from '../../src/services/promotions';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');
const BANNER_WIDTH = width - 40; // Full width minus horizontal margins

export const PromotionBanner = () => {
  const router = useRouter();
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    const fetchPromotions = async () => {
      try {
        const data = await promotionService.getActivePromotions();
        setPromotions(data || []);
      } catch (error) {
        console.error('Fetch Promotions Error:', error);
        setPromotions([]);
      } finally {
        setLoading(false);
      }
    };
    fetchPromotions();
  }, []);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const scrollOffset = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollOffset / BANNER_WIDTH);
    setActiveIndex(index);
  };

  if (loading || promotions.length === 0) {
    return null;
  }

  const renderBannerItem = ({ item }: { item: Promotion }) => {
    const handlePress = () => {
      if (item.link) {
        try {
          // Check if the link is a post slug (starts with 'post:')
          if (item.link.startsWith('post:')) {
            const slug = item.link.replace('post:', '');
            router.push(`/posts/${slug}` as any);
          } 
          // Heuristic: If it has no slashes and is not a known main route, it might be a raw slug (fallback)
          else if (!item.link.includes('/') && !['shein', 'account', 'settings', 'promotions', 'mueaqib', 'ads', 'news', 'register', 'signin', 'embassy'].includes(item.link)) {
             router.push(`/posts/${item.link}` as any);
          }
          else {
            // Regular deep link
            router.push(item.link as any);
          }
        } catch (error) {
          console.error('Deep link navigation failed:', error);
        }
      }
    };

    return (
      <TouchableOpacity 
        style={styles.bannerContainer} 
        activeOpacity={0.9}
        onPress={handlePress}
      >
        <Image 
          source={{ uri: item.imageUrl }} 
          style={styles.bannerImage} 
          resizeMode="cover"
        />
        <View style={styles.overlay}>
          <View style={styles.content}>
            <Text style={styles.title}>{item.title}</Text>
            {item.description && (
              <Text style={styles.description} numberOfLines={3}>{item.description}</Text>
            )}
          </View>
          <TouchableOpacity style={styles.actionBtn} onPress={handlePress}>
             <Text style={styles.actionText}>اكتشف الآن</Text>
             <Ionicons name="arrow-back" size={16} color="#fff" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.wrapper}>
      <FlatList
        ref={flatListRef}
        data={promotions}
        renderItem={renderBannerItem}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        snapToAlignment="center"
        decelerationRate="fast"
        snapToInterval={width}
      />
      {promotions.length > 1 && (
        <View style={styles.pagination}>
          {promotions.map((_, index) => (
            <View 
              key={index} 
              style={[
                styles.dot, 
                activeIndex === index ? styles.activeDot : styles.inactiveDot
              ]} 
            />
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 24,
    width: width,
  },
  bannerContainer: {
    width: BANNER_WIDTH,
    height: 180,
    marginHorizontal: 20,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#eee',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    direction: 'rtl',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
    padding: 16,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  content: {
    width: '100%',
  },
  title: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    //textAlign: 'right',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
  description: {
    color: '#fff',
    fontSize: 14,
    marginTop: 4,
    //textAlign: 'right',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
  actionBtn: {
    flexDirection: 'row',
    backgroundColor: '#10B981',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    alignItems: 'center',
    alignSelf: 'flex-end',
  },
  actionText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginRight: 6,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  activeDot: {
    width: 20,
    backgroundColor: '#10B981',
  },
  inactiveDot: {
    width: 8,
    backgroundColor: '#D1D5DB',
  },
});
