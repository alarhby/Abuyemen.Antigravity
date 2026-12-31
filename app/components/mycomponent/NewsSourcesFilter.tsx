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
          <Ionicons name="search" size={18} color="#006945" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="ابحث عن الأخبار ..."
            value={searchQuery}
            onChangeText={onSearchChange}
            placeholderTextColor="#68788F"
            textAlign="right"
          />
        </View>
      )}

      {/* Sources Tabs */}
      {!hideSources && (
        loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color="#006945" />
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
                  size={22} 
                  color={selectedSource === 'all' ? "#005C3C" : "#006945"} 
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
                  <Ionicons name="chevron-back" size={22} color="#006945" />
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
    backgroundColor: '#F4F6FF',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
    gap: 10,
  },
  searchContainer: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C9DEFF',
    paddingHorizontal: 12,
    height: 44,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#203044',
    paddingVertical: 0,
  },
  loadingContainer: {
    height: 92,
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
    minWidth: 74,
  },
  sourceTabActive: {},
  sourceCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#C9DEFF',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  sourceCircleActive: {
    backgroundColor: '#00FEAD',
    borderColor: '#006945',
  },
  sourceLogo: {
    width: 38,
    height: 38,
  },
  sourceInitial: {
    fontSize: 18,
    fontWeight: '700',
    color: '#006945',
  },
  sourceInitialActive: {
    color: '#005C3C',
  },
  sourceName: {
    fontSize: 12,
    color: '#4D5D73',
    textAlign: 'center',
    maxWidth: 76,
    fontWeight: '500',
  },
  sourceNameActive: {
    color: '#006945',
    fontWeight: '700',
  },
  countBadge: {
    backgroundColor: '#006945',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 9999,
    minWidth: 24,
    alignItems: 'center',
  },
  countText: {
    fontSize: 11,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  viewAllTab: {
    alignItems: 'center',
    gap: 6,
    minWidth: 74,
  },
  viewAllCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#EAF1FF',
    borderWidth: 1.5,
    borderColor: '#006945',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewAllText: {
    fontSize: 12,
    color: '#006945',
    fontWeight: '700',
  },
});
