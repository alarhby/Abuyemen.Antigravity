import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../../src/services/api';
import { StatusBar } from 'expo-status-bar';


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
      pathname: '/news',
      params: { sourceId }
    });
  };

  const renderSource = ({ item }: { item: NewsSource }) => (
    <TouchableOpacity 
      style={styles.sourceCard}
      onPress={() => handleSourcePress(item.id)}
    >
      <View style={styles.sourceCircle}>
        {item.logoUrl ? (
          <Image 
            source={{ uri: item.logoUrl }} 
            style={styles.sourceLogo}
            resizeMode="contain"
          />
        ) : (
          <Text style={styles.sourceInitial}>
            {item.name.charAt(0)}
          </Text>
        )}
      </View>
      
      <View style={styles.sourceInfo}>
        <Text style={styles.sourceName}>{item.name}</Text>
        {item.category && (
          <Text style={styles.sourceCategory}>{item.category}</Text>
        )}
      </View>

      <View style={styles.sourceStats}>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{item._count.items}</Text>
        </View>
        <Text style={styles.newsLabel}>خبر</Text>
      </View>

      <Ionicons name="chevron-back" size={20} color="#ccc" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={{ height: 40 }} />
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-forward" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>مصادر الأخبار</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Sources List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
        </View>
      ) : (
        <FlatList
          data={sources}
          renderItem={renderSource}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View style={styles.statsHeader}>
              <Text style={styles.statsText}>
                {sources.length} مصدر • {sources.reduce((sum, s) => sum + s._count.items, 0)} خبر
              </Text>
            </View>
          }
          ListEmptyComponent={
            <Text style={styles.emptyText}>لا توجد مصادر أخبار حالياً</Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  placeholder: {
    width: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    padding: 16,
    gap: 12,
  },
  statsHeader: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  statsText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  sourceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sourceCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#f5f5f5',
    borderWidth: 2,
    borderColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  sourceLogo: {
    width: 40,
    height: 40,
  },
  sourceInitial: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  sourceInfo: {
    flex: 1,
    gap: 4,
  },
  sourceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  sourceCategory: {
    fontSize: 12,
    color: '#999',
  },
  sourceStats: {
    alignItems: 'center',
    gap: 4,
  },
  countBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 40,
    alignItems: 'center',
  },
  countText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: 'bold',
  },
  newsLabel: {
    fontSize: 11,
    color: '#999',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    color: '#999',
    fontSize: 16,
  },
});
