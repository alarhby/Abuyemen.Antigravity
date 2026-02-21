import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Image,
  ScrollView,
  Platform,
} from 'react-native';
import { BottomNav } from '../../../components/mycomponent/BottomNav';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { classifiedAdsService, ClassifiedAd } from '../../../src/services/classified-ads';
import { authService } from '../../../src/services/auth';

type AdStatus = 'ALL' | 'ACTIVE' | 'PENDING' | 'SOLD' | 'EXPIRED';

const TABS: { id: AdStatus; label: string }[] = [
  { id: 'ALL', label: 'الكل' },
  { id: 'ACTIVE', label: 'النشطة' },
  { id: 'PENDING', label: 'بانتظار الموافقة' },
  { id: 'SOLD', label: 'تم البيع' },
  { id: 'EXPIRED', label: 'منتهية' },
];

const STATUS_COLORS: { [key: string]: string } = {
  ACTIVE: '#10B981',
  PENDING: '#F59E0B',
  SOLD: '#6B7280',
  EXPIRED: '#9CA3AF',
  REJECTED: '#EF4444',
  HIDDEN: '#6B7280',
};

const STATUS_LABELS: { [key: string]: string } = {
  ACTIVE: 'نشط',
  PENDING: 'بانتظار الموافقة',
  SOLD: 'تم البيع',
  EXPIRED: 'منتهي',
  REJECTED: 'مرفوض',
  HIDDEN: 'مخفي',
};

export default function MyAdsPage() {
  const router = useRouter();
  const [ads, setAds] = useState<ClassifiedAd[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<AdStatus>('ALL');
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    pending: 0,
    sold: 0,
  });

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (user) {
      loadMyAds();
    }
  }, [user, activeTab]);

  const checkAuth = async () => {
    const currentUser = await authService.getCurrentUser();
    if (!currentUser) {
      Alert.alert('تسجيل الدخول مطلوب', 'يجب تسجيل الدخول لعرض إعلاناتك', [
        { text: 'إلغاء', onPress: () => router.back() },
        { text: 'تسجيل الدخول', onPress: () => router.push('/signin') }
      ]);
      return;
    }
    setUser(currentUser);
  };

  const loadMyAds = async () => {
    try {
      setLoading(true);
      const status = activeTab === 'ALL' ? undefined : activeTab;
      const response = await classifiedAdsService.getMyAds(user.id, status);
      setAds(response.ads);
      
      // Calculate stats
      const allAds = activeTab === 'ALL' ? response.ads : await classifiedAdsService.getMyAds(user.id).then(r => r.ads);
      setStats({
        total: allAds.length,
        active: allAds.filter(a => a.status === 'ACTIVE').length,
        pending: allAds.filter(a => a.status === 'PENDING').length,
        sold: allAds.filter(a => a.status === 'SOLD').length,
      });
    } catch (error) {
      console.error('Failed to load my ads:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadMyAds();
    setRefreshing(false);
  }, [user, activeTab]);

  const performDelete = async (adId: string) => {
    try {
      await classifiedAdsService.deleteAd(adId, user.id);
      if (Platform.OS === 'web') {
        window.alert('تم حذف الإعلان بنجاح');
      } else {
        Alert.alert('تم', 'تم حذف الإعلان بنجاح');
      }
      loadMyAds();
    } catch (error) {
      console.error('Failed to delete ad:', error);
      if (Platform.OS === 'web') {
        window.alert('فشل حذف الإعلان');
      } else {
        Alert.alert('خطأ', 'فشل حذف الإعلان');
      }
    }
  };

  const handleDeleteAd = (adId: string) => {
    if (Platform.OS === 'web') {
      if (window.confirm('هل أنت متأكد من حذف هذا الإعلان؟ لا يمكن التراجع عن هذا الإجراء.')) {
        performDelete(adId);
      }
    } else {
      Alert.alert(
        'حذف الإعلان',
        'هل أنت متأكد من حذف هذا الإعلان؟ لا يمكن التراجع عن هذا الإجراء.',
        [
          { text: 'إلغاء', style: 'cancel' },
          { 
            text: 'حذف', 
            style: 'destructive',
            onPress: () => performDelete(adId)
          }
        ]
      );
    }
  };

  const performMarkAsSold = async (adId: string) => {
    try {
      await classifiedAdsService.markAsSold(adId, user.id);
      if (Platform.OS === 'web') {
        window.alert('تم تحديث حالة الإعلان');
      } else {
        Alert.alert('تم', 'تم تحديث حالة الإعلان');
      }
      loadMyAds();
    } catch (error) {
      console.error('Failed to mark as sold:', error);
      if (Platform.OS === 'web') {
        window.alert('فشل تحديث حالة الإعلان');
      } else {
        Alert.alert('خطأ', 'فشل تحديث حالة الإعلان');
      }
    }
  };

  const handleMarkAsSold = (adId: string) => {
    if (Platform.OS === 'web') {
      if (window.confirm('هل تم بيع هذه السلعة؟')) {
        performMarkAsSold(adId);
      }
    } else {
      Alert.alert(
        'تم البيع',
        'هل تم بيع هذه السلعة؟',
        [
          { text: 'إلغاء', style: 'cancel' },
          { 
            text: 'نعم، تم البيع', 
            onPress: () => performMarkAsSold(adId)
          }
        ]
      );
    }
  };

  const handleEditAd = (adId: string) => {
    router.push(`/ads/edit/${adId}`);
  };

  const getCategoryIcon = (iconName: string | null) => {
    const iconMap: { [key: string]: string } = {
      'home': 'home',
      'car': 'car',
      'laptop': 'laptop',
      'sofa': 'sofa',
      'tshirt': 'tshirt',
      'briefcase': 'briefcase',
      'tools': 'tools',
      'paw': 'paw',
      'utensils': 'food',
      'box': 'cube',
    };
    return iconMap[iconName || ''] || 'tag';
  };

  const renderAdCard = ({ item }: { item: ClassifiedAd }) => (
    <View style={styles.adCard}>
      <TouchableOpacity 
        style={styles.cardContent}
        onPress={() => router.push(`/ads/details/${item.id}`)}
      >
        {/* Image */}
        <View style={styles.imageContainer}>
          {item.images && item.images.length > 0 ? (
            <Image source={{ uri: item.images[0].url }} style={styles.adImage} />
          ) : (
            <View style={[styles.imagePlaceholder, { backgroundColor: item.category?.color + '20' || '#E5E7EB' }]}>
              <MaterialCommunityIcons 
                name={getCategoryIcon(item.category?.icon) as any} 
                size={32} 
                color={item.category?.color || '#9CA3AF'} 
              />
            </View>
          )}
          
          {/* Status Badge */}
          <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[item.status] + '20' }]}>
            <Text style={[styles.statusText, { color: STATUS_COLORS[item.status] }]}>
              {STATUS_LABELS[item.status] || item.status}
            </Text>
          </View>
        </View>

        {/* Info */}
        <View style={styles.adInfo}>
          <Text style={styles.adTitle} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.adPrice}>
            {item.price ? `${item.price.toLocaleString()} ${item.currency}` : 'السعر غير محدد'}
          </Text>
          <View style={styles.adStats}>
            <View style={styles.statItem}>
              <Ionicons name="eye-outline" size={14} color="#6B7280" />
              <Text style={styles.statText}>{item.viewCount} مشاهدة</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="heart-outline" size={14} color="#6B7280" />
              <Text style={styles.statText}>{item._count?.favorites || 0} مفضلة</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>

      {/* Actions */}
      <View style={styles.actionsRow}>
        {item.status === 'ACTIVE' && (
          <TouchableOpacity 
            style={[styles.actionButton, styles.soldButton]}
            onPress={() => handleMarkAsSold(item.id)}
          >
            <Ionicons name="checkmark-circle" size={16} color="#10B981" />
            <Text style={styles.soldButtonText}>تم البيع</Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => handleEditAd(item.id)}
        >
          <Ionicons name="create-outline" size={16} color="#3B82F6" />
          <Text style={styles.editButtonText}>تعديل</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => handleDeleteAd(item.id)}
        >
          <Ionicons name="trash-outline" size={16} color="#EF4444" />
          <Text style={styles.deleteButtonText}>حذف</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      <View style={{ height: 40 }} />
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-forward" size={28} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>إعلاناتي</Text>
            {/* FAB - Add Ad */}
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => {
                  if (user) {
                    router.push('/ads/create');
                  } else {
                    router.push('/signin');
                  }
                }}
              >
                <Ionicons name="add" size={32} color="#fff" />
              </TouchableOpacity>
        
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{stats.total}</Text>
          <Text style={styles.statLabel}>الكل</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: '#10B981' }]}>{stats.active}</Text>
          <Text style={styles.statLabel}>النشطة</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: '#F59E0B' }]}>{stats.pending}</Text>
          <Text style={styles.statLabel}>بانتظار الموافقة</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: '#6B7280' }]}>{stats.sold}</Text>
          <Text style={styles.statLabel}>تم البيع</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsList}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tab, activeTab === tab.id && styles.tabActive]}
              onPress={() => setActiveTab(tab.id)}
            >
              <Text style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Ads List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#10B981" />
        </View>
      ) : (
        <FlatList
          data={ads}
          renderItem={renderAdCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.adsList}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#10B981']} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="tag-off" size={64} color="#D1D5DB" />
              <Text style={styles.emptyText}>لا توجد إعلانات</Text>
              <Text style={styles.emptySubtext}>ابدأ بنشر إعلانك الأول</Text>
              <TouchableOpacity 
                style={styles.emptyButton}
                onPress={() => router.push('/ads/create')}
              >
                <Text style={styles.emptyButtonText}>نشر إعلان جديد</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
      <BottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  addButton: {
    padding: 8,
    backgroundColor: '#14c673ff',
    borderRadius: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    gap: 12,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  tabsContainer: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  tabsList: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 8,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
  },
  tabActive: {
    backgroundColor: '#ECFDF5',
  },
  tabText: {
    fontSize: 14,
    color: '#4B5563',
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#10B981',
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  adsList: {
    padding: 16,
    paddingBottom: 100,
  },
  adCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardContent: {
    flexDirection: 'row',
    padding: 16,
  },
  imageContainer: {
    position: 'relative',
  },
  adImage: {
    width: 100,
    height: 100,
    borderRadius: 12,
  },
  imagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  adInfo: {
    flex: 1,
    marginLeft: 16,
  },
  adTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'right',
  },
  adPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#10B981',
    marginBottom: 8,
    textAlign: 'right',
  },
  adStats: {
    flexDirection: 'row',
    gap: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 12,
    color: '#6B7280',
  },
  actionsRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderLeftWidth: 1,
    borderLeftColor: '#E5E7EB',
  },
  soldButton: {
    backgroundColor: '#ECFDF5',
  },
  soldButtonText: {
    fontSize: 13,
    color: '#10B981',
    fontWeight: '600',
  },
  editButtonText: {
    fontSize: 13,
    color: '#3B82F6',
    fontWeight: '600',
  },
  deleteButtonText: {
    fontSize: 13,
    color: '#EF4444',
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6B7280',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: '#10B981',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  emptyButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
