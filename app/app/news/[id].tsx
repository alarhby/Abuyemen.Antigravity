import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Image, ActivityIndicator, TouchableOpacity, Linking, Platform, Share, useWindowDimensions } from 'react-native';
import RenderHTML from 'react-native-render-html';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { theme } from '../../theme';
import { API_URL, fixImageUrl } from '../../src/services/api';
import { StatusBar } from 'expo-status-bar';
import { BottomNavNews } from '../../components/mycomponent/BottomNavNews';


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
    //textAlign: 'right',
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

  const hasContent = item && (item.content || item.summary);

  if (loading) {
    return (
      <View style={styles.center}>
        <StatusBar style="dark" />

        <View style={styles.loadingMorePill}>
          <ActivityIndicator size="small" color="#10B981" />
          <Text style={styles.loadingMoreText}>جاري تحميل تفاصيل الخبر...</Text>
          <Ionicons name="cloud-download-outline" size={18} color="#10B981" />
        </View>

        {/* Back button to let the user return immediately */}
        <TouchableOpacity onPress={() => router.back()} style={styles.backButtonAbsolute} activeOpacity={0.7}>
          <Ionicons name="arrow-forward-outline" size={20} color="#4B5563" style={{ marginLeft: 6 }} />
          <Text style={styles.backButtonAbsoluteText}>العودة للرئيسية</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!item) {
    return (
      <View style={styles.center}>
        <StatusBar style="dark" />
        <View style={styles.errorCard}>
          <Ionicons name="alert-circle-outline" size={48} color="#EF4444" style={styles.errorIcon} />
          <Text style={styles.errorTitle}>تعذر تحميل تفاصيل الخبر</Text>
          <Text style={styles.errorDesc}>
            لم نتمكن من جلب تفاصيل هذا الخبر حالياً بسبب مشكلة في الاتصال بالخادم.
          </Text>

          <TouchableOpacity onPress={() => router.back()} style={styles.errorBackBtn} activeOpacity={0.8}>
            <Ionicons name="arrow-forward-outline" size={18} color="#fff" style={{ marginLeft: 6 }} />
            <Text style={styles.errorBackBtnText}>العودة للرئيسية</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.mainContainer]}>
      <StatusBar style="dark" />
      <View style={{ height: 40 }} />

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
          {hasContent ? (
            <RenderHTML
              contentWidth={width - 40}
              source={{ html: sanitizeHtml(item.content || item.summary) }}
              tagsStyles={tagsStyles}
            />
          ) : (
            <View style={styles.incompleteDetailsContainer}>
              <Ionicons name="document-text-outline" size={40} color="#9CA3AF" style={{ marginBottom: 12 }} />
              <Text style={styles.incompleteTitle}>عذراً، لم نتمكن من الحصول على نص الخبر كاملاً</Text>
              <Text style={styles.incompleteDesc}>
                هذا الخبر لا يحتوي على نص تفصيلي مباشر في السيرفر حالياً. ولكن، يمكنك متابعة وقراءة كافة التفاصيل والتغطية الشاملة مباشرة من المصدر الرسمي.
              </Text>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.actionButtonsContainer}>
            {/* Read More Button */}
            <TouchableOpacity
              onPress={() => item.url && Linking.openURL(item.url)}
              style={[styles.readMoreButton, !hasContent && styles.readMoreButtonHighlight]}
              activeOpacity={0.8}
            >
              <Ionicons name="open-outline" size={20} color={hasContent ? '#4CAF50' : '#fff'} style={{ marginLeft: 8 }} />
              <Text style={[styles.readMoreText, !hasContent && styles.readMoreTextHighlight]}>
                {hasContent ? 'اقرأ من المصدر' : 'زيارة المصدر الرسمي للخبر'}
              </Text>
            </TouchableOpacity>

            {/* Share Button */}
            {hasContent && (
              <TouchableOpacity
                onPress={handleShare}
                style={styles.shareButton}
                activeOpacity={0.8}
              >
                <Ionicons name="share-social-outline" size={24} color="#fff" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>
      <BottomNavNews />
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
    paddingBottom: 100,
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
    //textAlign: 'right',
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
  // Custom loader and error states
  loadingMorePill: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  loadingMoreText: {
    fontSize: 13,
    color: '#4B5563',
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif',
  },
  backButtonAbsolute: {
    position: 'absolute',
    bottom: 50,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  backButtonAbsoluteText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4B5563',
  },
  errorCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    marginHorizontal: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    maxWidth: 400,
  },
  errorIcon: {
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  errorDesc: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 20,
  },
  errorBackBtn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  errorBackBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  incompleteDetailsContainer: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    alignItems: 'center',
    marginVertical: 16,
  },
  incompleteTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#374151',
    textAlign: 'center',
    marginBottom: 6,
  },
  incompleteDesc: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 18,
    textAlign: 'center',
  },
  readMoreButtonHighlight: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  readMoreTextHighlight: {
    color: '#fff',
  },
});
