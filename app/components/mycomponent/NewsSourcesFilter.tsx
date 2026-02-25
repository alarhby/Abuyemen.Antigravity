import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, TextInput, Image, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { API_URL } from '../../src/services/api';

interface NewsSourcesFilterProps {
  searchQuery: string;
  onSearchChange: (text: string) => void;
  selectedSource: string;
  onSourceChange: (sourceId: string) => void;
  hideSearch?: boolean;
  hideSources?: boolean;
}

interface NewsSource {
  id: string;
  name: string;
  logoUrl?: string;
  _count: {
    items: number;
  };
}

export const NewsSourcesFilter: React.FC<NewsSourcesFilterProps> = ({
  searchQuery,
  onSearchChange,
  selectedSource,
  onSourceChange,
  hideSearch = false,
  hideSources = false,
}) => {
  const router = useRouter();
  const [sources, setSources] = useState<NewsSource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSources();
  }, []);

  const fetchSources = async () => {
    try {
      const response = await fetch(`${API_URL}/sources`);
      if (!response.ok) {
        console.error('Failed to fetch sources:', response.status);
        setSources([]);
        return;
      }
      const data = await response.json();
      // Validate data is an array
      if (!Array.isArray(data)) {
        console.error('Invalid data format for sources:', data);
        setSources([]);
        return;
      }
      // Filter only active sources and sort by item count
      const activeSources = data
        .filter((s: NewsSource) => s._count?.items > 0)
        .sort((a: NewsSource, b: NewsSource) => b._count.items - a._count.items);
      setSources(activeSources);
    } catch (error) {
      console.error('Error fetching sources:', error);
      setSources([]);
    } finally {
      setLoading(false);
    }
  };

  // Get top 5 sources
  const topSources = sources.slice(0, 5);

  return (
    <View style={[styles.container, (hideSearch || hideSources) && { gap: 0 }]}>
      {/* Search Bar */}
      {!hideSearch && (
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#4CAF50" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="ابحث عن الأخبار ..."
            value={searchQuery}
            onChangeText={onSearchChange}
            placeholderTextColor="#999"
            textAlign="right"
          />
        </View>
      )}

      {/* Sources Tabs */}
      {!hideSources && (
        loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color="#4CAF50" />
          </View>
        ) : (
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.sourcesScroll}
            contentContainerStyle={styles.sourcesContent}
          >
            <TouchableOpacity
              style={[
                styles.sourceTab,
                selectedSource === 'all' && styles.sourceTabActive
              ]}
              onPress={() => onSourceChange('all')}
            >
              <View style={[styles.sourceCircle, selectedSource === 'all' && styles.sourceCircleActive]}>
                <Ionicons 
                  name="apps-outline" 
                  size={24} 
                  color={selectedSource === 'all' ? "#fff" : "#4CAF50"} 
                />
              </View>
              <Text 
                style={[styles.sourceName, selectedSource === 'all' && styles.sourceNameActive]}
                numberOfLines={1}
              >
                الكل
              </Text>
            </TouchableOpacity>

            {topSources.map((source) => (
              <TouchableOpacity
                key={source.id}
                style={[
                  styles.sourceTab,
                  selectedSource === source.id && styles.sourceTabActive
                ]}
                onPress={() => onSourceChange(source.id)}
              >
                <View style={[styles.sourceCircle, selectedSource === source.id && styles.sourceCircleActive]}>
                  {source.logoUrl ? (
                    <Image 
                      source={{ uri: source.logoUrl }} 
                      style={styles.sourceLogo}
                      resizeMode="contain"
                    />
                  ) : (
                    <Text style={[styles.sourceInitial, selectedSource === source.id && styles.sourceInitialActive]}>
                      {source.name.charAt(0)}
                    </Text>
                  )}
                </View>
                <Text 
                  style={[styles.sourceName, selectedSource === source.id && styles.sourceNameActive]}
                  numberOfLines={1}
                >
                  {source.name}
                </Text>
              </TouchableOpacity>
            ))}

            {/* View All Sources Button */}
            {sources.length > 5 && (
              <TouchableOpacity
                style={styles.viewAllTab}
                onPress={() => router.push('/news/sources')}
              >
                <View style={styles.viewAllCircle}>
                  <Ionicons name="chevron-back" size={24} color="#4CAF50" />
                </View>
                <Text style={styles.viewAllText}>
                  المزيد
                </Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        )
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 12,
  },
  searchContainer: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 44,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    paddingVertical: 0,
  },
  loadingContainer: {
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sourcesScroll: {
    marginHorizontal: -16,
  },
  sourcesContent: {
    paddingHorizontal: 16,
    gap: 12,
    flexDirection: 'row-reverse',
  },
  sourceTab: {
    alignItems: 'center',
    gap: 6,
    minWidth: 80,
  },
  sourceTabActive: {
    // Active state handled by circle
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
  sourceCircleActive: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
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
  sourceInitialActive: {
    color: '#fff',
  },
  sourceName: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    maxWidth: 80,
  },
  sourceNameActive: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  countBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 24,
    alignItems: 'center',
  },
  countText: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '600',
  },
  viewAllTab: {
    alignItems: 'center',
    gap: 6,
    minWidth: 80,
  },
  viewAllCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#f5f5f5',
    borderWidth: 2,
    borderColor: '#4CAF50',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewAllText: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '600',
  },
});
