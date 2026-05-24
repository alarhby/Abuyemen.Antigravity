import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Image, ActivityIndicator, TextInput, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { API_URL, fixImageUrl } from '../../src/services/api';
import { StatusBar } from 'expo-status-bar';
import { BottomNavNews } from '../../components/mycomponent/BottomNavNews';

interface NewsSource {
  id: string;
  name: string;
  logoUrl?: string;
  category?: string;
  _count: {
    items: number;
  };
}

export default function NewsSourcesScreen() {
  const router = useRouter();
  const [sources, setSources] = useState<NewsSource[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchSources();
  }, []);

  const fetchSources = async () => {
    try {
      const response = await fetch(`${API_URL}/sources`);
      const data = await response.json();
      // Filter only active sources and sort by item count
      const activeSources = data
        .filter((s: NewsSource) => s._count.items > 0)
        .sort((a: NewsSource, b: NewsSource) => b._count.items - a._count.items);
      setSources(activeSources);
    } catch (error) {
      console.error('Error fetching sources:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSourcePress = (sourceId: string) => {
    router.push({
      pathname: '/',
      params: { sourceId }
    });
  };

  const filteredSources = sources.filter(source =>
    source.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (source.category && source.category.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const getArabicCountText = (count: number) => {
    if (count === 0) return 'لا توجد أخبار';
    if (count === 1) return 'خبر واحد';
    if (count === 2) return 'خبران';
    if (count >= 3 && count <= 10) return `${count} أخبار`;
    return `${count} خبر`;
  };

  const renderSource = ({ item }: { item: NewsSource }) => {
    return (
      <TouchableOpacity 
        style={styles.gridCard}
        activeOpacity={0.8}
        onPress={() => handleSourcePress(item.id)}
      >
        <View style={styles.gridCircle}>
          {item.logoUrl ? (
            <Image 
              source={{ uri: fixImageUrl(item.logoUrl) }} 
              style={styles.gridLogo}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.gridFallbackCircle}>
              <Text style={styles.gridInitial}>
                {item.name.charAt(0)}
              </Text>
            </View>
          )}
        </View>

        <Text style={styles.gridName} numberOfLines={1}>{item.name}</Text>

        <View style={styles.gridCountBadge}>
          <Text style={styles.gridCountText}>{getArabicCountText(item._count.items)}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={{ height: Platform.OS === 'ios' ? 44 : 32 }} />

      {/* Premium Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-forward" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>مصادر الأخبار الموثوقة</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Search Input Bar (Simplified: No Toggle Viewmode) */}
      <View style={styles.searchBarContainer}>
        <View style={styles.searchBar}>
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="ابحث عن مصدر أو تصنيف..."
            placeholderTextColor="#9CA3AF"
            textAlign="right"
          />
          <Ionicons name="search" size={18} color="#9CA3AF" style={styles.searchIcon} />
        </View>
      </View>

      {/* Main Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <View style={styles.loadingPill}>
            <ActivityIndicator size="small" color="#10B981" />
            <Text style={styles.loadingText}>جاري تحميل مصادر الأخبار...</Text>
          </View>
        </View>
      ) : (
        <FlatList
          key={Platform.OS === 'web' ? 'web' : 'mobile'}
          data={filteredSources}
          renderItem={renderSource}
          keyExtractor={(item) => item.id}
          numColumns={Platform.OS === 'web' ? 4 : 2}
          columnWrapperStyle={{ justifyContent: 'space-between' }}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.statsHeader}>
              <Ionicons name="shield-checkmark" size={18} color="#10B981" />
              <Text style={styles.statsText}>
                عرض {filteredSources.length} مصدر نشط • {filteredSources.reduce((sum, s) => sum + s._count.items, 0)} خبر مؤرشف
              </Text>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="search-outline" size={48} color="#D1D5DB" />
              <Text style={styles.emptyText}>لا توجد مصادر تطابق بحثك حالياً</Text>
            </View>
          }
        />
      )}

      {/* Bottom Nav Bar */}
      <BottomNavNews />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    direction: 'rtl',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
  },
  placeholder: {
    width: 36,
  },
  searchBarContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
  },
  searchIcon: {
    marginLeft: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#1F2937',
    height: '100%',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingPill: {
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
  loadingText: {
    fontSize: 13,
    color: '#4B5563',
    fontWeight: '600',
  },
  list: {
    padding: 16,
    paddingBottom: 110,
  },
  statsHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    gap: 6,
  },
  statsText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 12,
    color: '#9CA3AF',
    fontSize: 14,
  },
  gridCard: {
    flex: 0.485,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
    marginBottom: 12,
  },
  gridCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    marginBottom: 10,
  },
  gridLogo: {
    width: '100%',
    height: '100%',
  },
  gridFallbackCircle: {
    width: '100%',
    height: '100%',
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gridInitial: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#10B981',
  },
  gridName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 10,
  },
  gridCountBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  gridCountText: {
    fontSize: 11,
    color: '#059669',
    fontWeight: 'bold',
  },
});
