import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  ActivityIndicator,
  Share,
  TouchableOpacity,
  Alert,
  useColorScheme,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import Markdown from 'react-native-markdown-display';
import { Ionicons } from '@expo/vector-icons';
import * as Calendar from 'expo-calendar';
import { postsService, Post } from '../../src/services/posts';

export default function PostDetails() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPost();
  }, [slug]);

  const loadPost = async () => {
    if (!slug) return;
    
    setLoading(true);
    const data = await postsService.getPostBySlug(slug);
    setPost(data);
    setLoading(false);
  };

  const handleShare = async () => {
    if (!post) return;

    try {
      await Share.share({
        message: `${post.title}\n\nاقرأ المزيد في تطبيق أبو يمن`,
        title: post.title,
      });
    } catch (error) {
      console.error('Share Error:', error);
    }
  };

  const handleAddToCalendar = async () => {
    if (!post || !post.event_date) return;

    try {
      const { status } = await Calendar.requestCalendarPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('تنبيه', 'يرجى السماح بالوصول إلى التقويم');
        return;
      }

      const calendars = await Calendar.getCalendarsAsync(
        Calendar.EntityTypes.EVENT,
      );
      
      const defaultCalendar = calendars.find(
        (cal) => cal.allowsModifications,
      );

      if (!defaultCalendar) {
        Alert.alert('خطأ', 'لم يتم العثور على تقويم متاح');
        return;
      }

      const eventDate = new Date(post.event_date);
      const endDate = new Date(eventDate.getTime() + 2 * 60 * 60 * 1000); // 2 hours

      await Calendar.createEventAsync(defaultCalendar.id, {
        title: post.title,
        startDate: eventDate,
        endDate: endDate,
        notes: post.content.substring(0, 200),
        timeZone: 'Asia/Riyadh',
      });

      Alert.alert('نجح', 'تمت إضافة الفعالية إلى التقويم');
    } catch (error) {
      console.error('Calendar Error:', error);
      Alert.alert('خطأ', 'فشل في إضافة الفعالية إلى التقويم');
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDark ? '#000' : '#fff',
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#203044' : '#DCE9FF',
    },
    backButton: {
      marginRight: 16,
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: isDark ? '#fff' : '#000',
      flex: 1,
    },
    scrollContent: {
      paddingBottom: 32,
    },
    thumbnail: {
      width: '100%',
      height: 250,
      backgroundColor: isDark ? '#222' : '#F4F6FF',
    },
    contentContainer: {
      padding: 16,
    },
    categoryBadge: {
      alignSelf: 'flex-start',
      backgroundColor: isDark ? '#1a472a' : '#e8f5e9',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      marginBottom: 12,
    },
    categoryText: {
      color: isDark ? '#006945' : '#2e7d32',
      fontSize: 12,
      fontWeight: '600',
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: isDark ? '#fff' : '#000',
      marginBottom: 8,
      textAlign: 'right',
    },
    eventDate: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16,
      gap: 8,
    },
    eventDateText: {
      fontSize: 14,
      color: isDark ? '#aaa' : '#4D5D73',
    },
    dateText: {
      fontSize: 14,
      color: isDark ? '#bbb' : '#888',
      marginBottom: 16,
      textAlign: 'right',
    },
    markdownContainer: {
      marginTop: 8,
    },
    actionsContainer: {
      flexDirection: 'row',
      gap: 12,
      padding: 16,
      borderTopWidth: 1,
      borderTopColor: isDark ? '#203044' : '#DCE9FF',
    },
    actionButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: isDark ? '#1a472a' : '#006945',
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 8,
      gap: 8,
    },
    actionButtonSecondary: {
      backgroundColor: isDark ? '#1a3a5c' : '#2196f3',
    },
    actionButtonText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: '600',
    },
    errorContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 32,
    },
    errorText: {
      fontSize: 16,
      color: isDark ? '#aaa' : '#4D5D73',
      textAlign: 'center',
    },
  });

  const markdownStyles = {
    body: {
      color: isDark ? '#fff' : '#000',
      fontSize: 16,
      lineHeight: 24,
      textAlign: 'right' as const,
      fontFamily: 'System',
    },
    heading1: {
      color: isDark ? '#fff' : '#000',
      fontSize: 24,
      fontWeight: 'bold' as const,
      marginTop: 16,
      marginBottom: 8,
      textAlign: 'right' as const,
    },
    heading2: {
      color: isDark ? '#fff' : '#000',
      fontSize: 20,
      fontWeight: 'bold' as const,
      marginTop: 12,
      marginBottom: 6,
      textAlign: 'right' as const,
    },
    paragraph: {
      color: isDark ? '#ddd' : '#203044',
      fontSize: 16,
      lineHeight: 24,
      marginBottom: 12,
      textAlign: 'right' as const,
    },
    link: {
      color: isDark ? '#006945' : '#2e7d32',
    },
    strong: {
      fontWeight: 'bold' as const,
      color: isDark ? '#fff' : '#000',
    },
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <StatusBar style={isDark ? "light" : "dark"} />
        <View style={{ height: 40 }} />
        <View style={styles.header}>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons
              name="arrow-forward"
              size={24}
              color={isDark ? '#fff' : '#000'}
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>جاري التحميل...</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#006945" />
        </View>
      </View>
    );
  }

  if (!post) {
    return (
      <View style={styles.container}>
        <StatusBar style={isDark ? "light" : "dark"} />
        <View style={{ height: 40 }} />
        <View style={styles.header}>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons
              name="arrow-forward"
              size={24}
              color={isDark ? '#fff' : '#000'}
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>خطأ</Text>
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>لم يتم العثور على المحتوى</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <View style={{ height: 40 }} />
      <View style={styles.header}>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons
            name="arrow-forward"
            size={24}
            color={isDark ? '#fff' : '#000'}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {post.category}
        </Text>
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        {post.thumbnail_url && (
          <Image
            source={{ uri: post.thumbnail_url }}
            style={styles.thumbnail}
            resizeMode="cover"
          />
        )}

        <View style={styles.contentContainer}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{post.category}</Text>
          </View>

          <Text style={styles.title}>{post.title}</Text>

          {post.event_date && (
            <View style={styles.eventDate}>
              <Ionicons
                name="calendar-outline"
                size={16}
                color={isDark ? '#aaa' : '#4D5D73'}
              />
              <Text style={styles.eventDateText}>
                {new Date(post.event_date).toLocaleDateString('ar-SA', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </View>
          )}

          <Text style={styles.dateText}>
            {new Date(post.created_at).toLocaleDateString('ar-SA', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </Text>

          <View style={styles.markdownContainer}>
            <Markdown style={markdownStyles}>{post.content}</Markdown>
          </View>
        </View>
      </ScrollView>

      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleShare}
        >
          <Ionicons name="share-social-outline" size={20} color="#fff" />
          <Text style={styles.actionButtonText}>مشاركة</Text>
        </TouchableOpacity>

        {post.category === 'فعاليات' && post.event_date && (
          <TouchableOpacity
            style={[styles.actionButton, styles.actionButtonSecondary]}
            onPress={handleAddToCalendar}
          >
            <Ionicons name="calendar-outline" size={20} color="#fff" />
            <Text style={styles.actionButtonText}>إضافة للتقويم</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
