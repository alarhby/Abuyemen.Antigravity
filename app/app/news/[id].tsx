import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Image, ActivityIndicator, TouchableOpacity, Linking, Platform, Share, useWindowDimensions } from 'react-native';
import RenderHTML from 'react-native-render-html';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { theme } from '../../theme';
import { API_URL, fixImageUrl } from '../../src/services/api';
import { StatusBar } from 'expo-status-bar';
import { BottomNav } from '../../components/mycomponent/BottomNav';


import { Ionicons } from '@expo/vector-icons';

const sanitizeHtml = (html: string) => {
  if (!html) return '';
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '');
};

const tagsStyles: any = {
  body: {
    color: '#333',
    fontSize: 16,
    lineHeight: 28,
    textAlign: 'right',
    direction: 'rtl',
  },
  p: {
    marginBottom: 10,
  },
  b: {
    fontWeight: '700',
  },
  strong: {
    fontWeight: '700',
  },
  a: {
    color: '#4CAF50',
    textDecorationLine: 'none',
  },
};

export default function NewsDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await fetch(`${API_URL}/news/${id}`);
        const data = await res.json();
        setItem(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchDetail();
  }, [id]);

  // Format time ago in Arabic
  const getTimeAgo = (dateString: string) => {
    const now = new Date();
    const published = new Date(dateString);
    const diffInMinutes = Math.floor((now.getTime() - published.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `منذ ${diffInMinutes} دقيقة`;
    } else if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60);
      return `منذ ${hours} ساعة${hours > 1 ? 'ات' : ''}`;
    } else {
      const days = Math.floor(diffInMinutes / 1440);
      return `منذ ${days} يوم${days > 1 ? ' واحد' : ''}`;
    }
  };

  const handleShare = async () => {
    if (!item) return;
    try {
      await Share.share({
        message: `${item.title}\n\n${item.url}`,
        title: item.title,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4CAF50" />
      </View>
    );
  }

  if (!item) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>لم يتم العثور على الخبر</Text>
      </View>
    );
  }

  return (
    <View style={[styles.mainContainer]}>
      <StatusBar style="dark" />
      <View style={{ height: 40 }} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>تفاصيل الخبر</Text>
        <View style={{ width: 40 }} />
      </View>
           <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Image */}
        {item.imageUrl && (
          <View style={styles.heroImageContainer}>
            <Image source={{ uri: fixImageUrl(item.imageUrl) }} style={styles.heroImage} />
          </View>
        )}

        {/* Content Card */}
        <View style={styles.contentCard}>
          {/* Title */}
          <Text style={styles.title}>{item.title}</Text>

          {/* Meta Info */}
          <View style={styles.metaRow}>
            <Text style={styles.sourceText}>{item.source?.name}</Text>
            <Text style={styles.separator}>•</Text>
            <Text style={styles.timeText}>{getTimeAgo(item.publishedAt)}</Text>
          </View>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Body Content */}
          <RenderHTML
            contentWidth={width - 40}
            source={{ html: sanitizeHtml(item.content || item.summary) }}
            tagsStyles={tagsStyles}
          />

          {/* Action Buttons */}
          <View style={styles.actionButtonsContainer}>
            {/* Read More Button */}
            <TouchableOpacity 
              onPress={() => Linking.openURL(item.url)} 
              style={styles.readMoreButton}
            >
              <Ionicons name="open-outline" size={20} color="#4CAF50" style={{ marginLeft: 8 }} />
              <Text style={styles.readMoreText}>اقرأ من المصدر</Text>
            </TouchableOpacity>

            {/* Share Button */}
            <TouchableOpacity 
              onPress={handleShare} 
              style={styles.shareButton}
            >
              <Ionicons name="share-social-outline" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  errorText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    textAlign: 'right',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 18,
  },
  backIcon: {
    fontSize: 20,
    color: '#1a1a1a',
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  heroImageContainer: {
    width: '100%',
    height: 250,
    backgroundColor: '#e0e0e0',
  },
  heroImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  contentCard: {
    backgroundColor: '#fff',
    marginTop: -20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    minHeight: 400,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a1a1a',
    lineHeight: 34,
    marginBottom: 12,
    textAlign: 'right',
  },
  metaRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginBottom: 16,
    gap: 0,
  },
  sourceText: {
    fontSize: 13,
    color: '#4CAF50',
    fontWeight: '600',
  },
  separator: {
    fontSize: 12,
    color: '#999',
    marginHorizontal: 8,
  },
  timeText: {
    fontSize: 12,
    color: '#999',
  },
  divider: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginBottom: 20,
  },
  bodyText: {
    fontSize: 16,
    color: '#333',
    lineHeight: 28,
    marginBottom: 24,
  },
  actionButtonsContainer: {
    flexDirection: 'row-reverse',
    gap: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  readMoreButton: {
    flex: 1,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f9fa',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  readMoreText: {
    fontSize: 15,
    color: '#4CAF50',
    fontWeight: '600',
  },
  arrowIcon: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '600',
  },
  shareButton: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  shareIcon: {
    fontSize: 20,
    color: '#fff',
    fontWeight: '600',
  },
});
