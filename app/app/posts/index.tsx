import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  useColorScheme,
  RefreshControl,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { Ionicons } from '@expo/vector-icons';
import { postsService, Post } from '../../src/services/posts';

export default function PostsIndex() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(
    undefined,
  );
  const [searchQuery, setSearchQuery] = useState('');

  const categories = ['الكل', 'مقالات', 'أخبار', 'فعاليات'];

  useEffect(() => {
    const handler = setTimeout(() => {
      loadPosts();
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [selectedCategory, searchQuery]);

  const loadPosts = async () => {
    setLoading(true);
    const category = selectedCategory === 'الكل' ? undefined : selectedCategory;
    const data = await postsService.getPosts(category, undefined, searchQuery);
    setPosts(data);
    setLoading(false);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadPosts();
    setRefreshing(false);
  };

  const handlePostPress = (post: Post) => {
    router.push(`/posts/${post.internal_slug}`);
  };

  const renderCategoryFilter = () => (
    <View style={styles.filterContainer}>
      <FlatList
        horizontal
        data={categories}
        keyExtractor={(item) => item}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.filterButton,
              (selectedCategory === item ||
                (item === 'الكل' && !selectedCategory)) &&
                styles.filterButtonActive,
            ]}
            onPress={() =>
              setSelectedCategory(item === 'الكل' ? undefined : item)
            }
          >
            <Text
              style={[
                styles.filterButtonText,
                (selectedCategory === item ||
                  (item === 'الكل' && !selectedCategory)) &&
                  styles.filterButtonTextActive,
              ]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );

  const renderPost = ({ item }: { item: Post }) => (
    <TouchableOpacity
      style={styles.postCard}
      onPress={() => handlePostPress(item)}
    >
      {item.thumbnail_url && (
        <Image
          source={{ uri: item.thumbnail_url }}
          style={styles.postThumbnail}
          resizeMode="cover"
        />
      )}
      <View style={styles.postContent}>
        <View style={styles.postHeader}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{item.category}</Text>
          </View>
          {item.is_featured && (
            <View style={styles.featuredBadge}>
              <Ionicons name="star" size={12} color="#ffc107" />
            </View>
          )}
        </View>

        <Text style={styles.postTitle} numberOfLines={2}>
          {item.title}
        </Text>

        <Text style={styles.postExcerpt} numberOfLines={3}>
          {item.content.replace(/[#*_`]/g, '').substring(0, 150)}...
        </Text>

        {item.event_date && (
          <View style={styles.eventDateContainer}>
            <Ionicons
              name="calendar-outline"
              size={14}
              color={isDark ? '#aaa' : '#4D5D73'}
            />
            <Text style={styles.eventDateText}>
              {new Date(item.event_date).toLocaleDateString('ar-SA', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
          </View>
        )}

        <Text style={styles.postDate}>
          {new Date(item.created_at).toLocaleDateString('ar-SA', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDark ? '#000' : '#F4F6FF',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      backgroundColor: isDark ? '#111' : '#fff',
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#203044' : '#DCE9FF',
    },
    backButton: {
      marginRight: 16,
    },
    headerTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: isDark ? '#fff' : '#000',
      flex: 1,
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isDark ? '#222' : '#DCE9FF',
      borderRadius: 12,
      margin: 16,
      marginBottom: 0,
      paddingHorizontal: 12,
      height: 48,
    },
    searchIcon: {
      marginLeft: 8,
    },
    searchInput: {
      flex: 1,
      height: '100%',
      color: isDark ? '#fff' : '#000',
      textAlign: 'right',
      fontSize: 14,
    },
    filterContainer: {
      backgroundColor: isDark ? '#111' : '#fff',
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#203044' : '#DCE9FF',
    },
    filterButton: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: isDark ? '#222' : '#DCE9FF',
      marginRight: 8,
    },
    filterButtonActive: {
      backgroundColor: isDark ? '#1a472a' : '#006945',
    },
    filterButtonText: {
      fontSize: 14,
      color: isDark ? '#aaa' : '#4D5D73',
      fontWeight: '600',
    },
    filterButtonTextActive: {
      color: '#fff',
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    postCard: {
      backgroundColor: isDark ? '#111' : '#fff',
      marginHorizontal: 16,
      marginVertical: 8,
      borderRadius: 12,
      overflow: 'hidden',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    postThumbnail: {
      width: '100%',
      height: 200,
      backgroundColor: isDark ? '#222' : '#F4F6FF',
    },
    postContent: {
      padding: 16,
    },
    postHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    categoryBadge: {
      backgroundColor: isDark ? '#1a472a' : '#e8f5e9',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
    },
    categoryText: {
      color: isDark ? '#006945' : '#2e7d32',
      fontSize: 11,
      fontWeight: '600',
    },
    featuredBadge: {
      backgroundColor: isDark ? '#3a2f1a' : '#fff8e1',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
    },
    postTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: isDark ? '#fff' : '#000',
      marginBottom: 8,
      textAlign: 'right',
    },
    postExcerpt: {
      fontSize: 14,
      color: isDark ? '#aaa' : '#4D5D73',
      lineHeight: 20,
      marginBottom: 12,
      textAlign: 'right',
    },
    eventDateContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 8,
    },
    eventDateText: {
      fontSize: 13,
      color: isDark ? '#aaa' : '#4D5D73',
      fontWeight: '500',
    },
    postDate: {
      fontSize: 12,
      color: isDark ? '#4D5D73' : '#68788F',
      textAlign: 'right',
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 32,
    },
    emptyText: {
      fontSize: 16,
      color: isDark ? '#4D5D73' : '#68788F',
      textAlign: 'center',
    },
  });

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
        <Text style={styles.headerTitle}>المحتوى</Text>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons
          name="search"
          size={20}
          color={isDark ? '#aaa' : '#4D5D73'}
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="بحث في المحتوى..."
          placeholderTextColor={isDark ? '#555' : '#68788F'}
          value={searchQuery}
          onChangeText={setSearchQuery}
          returnKeyType="search"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons
              name="close-circle"
              size={20}
              color={isDark ? '#aaa' : '#4D5D73'}
            />
          </TouchableOpacity>
        )}
      </View>

      {renderCategoryFilter()}

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#006945" />
        </View>
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(item) => item.id}
          renderItem={renderPost}
          contentContainerStyle={{ paddingVertical: 8 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#006945"
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>لا توجد منشورات</Text>
            </View>
          }
        />
      )}
    </View>
  );
}
