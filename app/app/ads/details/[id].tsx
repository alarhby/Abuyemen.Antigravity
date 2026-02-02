import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  Image,
  Share,
  Alert,
  Linking,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { classifiedAdsService, ClassifiedAd } from '../../../src/services/classified-ads';
import { authService } from '../../../src/services/auth';

const { width } = Dimensions.get('window');

export default function AdDetailsPage() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [ad, setAd] = useState<ClassifiedAd | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    loadAdDetails();
    checkAuth();
  }, [id]);

  const checkAuth = async () => {
    const currentUser = await authService.getCurrentUser();
    setUser(currentUser);
  };

  const loadAdDetails = async () => {
    try {
      setLoading(true);
      const adData = await classifiedAdsService.getAdById(id as string, true);
      setAd(adData);
    } catch (error) {
      console.error('Failed to load ad details:', error);
      Alert.alert('خطأ', 'فشل تحميل تفاصيل الإعلان');
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `شاهد هذا الإعلان: ${ad?.title}\nالسعر: ${ad?.price} ${ad?.currency}`,
        title: ad?.title,
      });
    } catch (error) {
      console.error('Failed to share:', error);
    }
  };

  const handleContact = async (type: 'phone' | 'whatsapp' | 'chat') => {
    if (!ad) return;
    
    if (type === 'phone' && ad.contactPhone) {
      const phoneNumber = ad.contactPhone.replace(/\s/g, '');
      const phoneUrl = Platform.OS === 'ios' ? `telprompt:${phoneNumber}` : `tel:${phoneNumber}`;
      
      try {
        const canOpen = await Linking.canOpenURL(phoneUrl);
        if (canOpen) {
          await Linking.openURL(phoneUrl);
        } else {
          Alert.alert('خطأ', 'لا يمكن فتح تطبيق الهاتف');
        }
      } catch (error) {
        console.error('Failed to open phone:', error);
        Alert.alert('خطأ', 'فشل فتح تطبيق الهاتف');
      }
    } else if (type === 'whatsapp' && ad.contactWhatsApp) {
      const phoneNumber = ad.contactWhatsApp.replace(/\s/g, '').replace(/^0/, '966');
      const message = encodeURIComponent(`مرحباً، أنا مهتم بإعلانك: ${ad.title}`);
      const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;
      
      try {
        await Linking.openURL(whatsappUrl);
      } catch (error) {
        console.error('Failed to open WhatsApp:', error);
        Alert.alert('خطأ', 'فشل فتح واتساب');
      }
    } else if (type === 'chat') {
      Alert.alert('قريباً', 'خاصية الدردشة قيد التطوير');
    }
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.push('/ads');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'منذ دقائق';
    if (diffInHours < 24) return `منذ ${diffInHours} ساعة`;
    if (diffInHours < 48) return 'منذ يوم';
    return `منذ ${Math.floor(diffInHours / 24)} أيام`;
  };

  const formatPrice = (price: number | null, currency: string) => {
    if (price === null || price === undefined) return 'السعر غير محدد';
    const currencySymbol = currency === 'SAR' || currency === 'ريال' ? 'ر.س' : currency;
    return `${price.toLocaleString('ar-YE')} ${currencySymbol}`;
  };

  const getCategoryIcon = (iconName: string | null) => {
    const iconMap: { [key: string]: string } = {
      'home': 'home-outline',
      'car': 'car-outline',
      'laptop': 'laptop-outline',
      'sofa': 'bed-outline',
      'tshirt': 'shirt-outline',
      'briefcase': 'briefcase-outline',
      'tools': 'construct-outline',
      'paw': 'paw-outline',
      'utensils': 'restaurant-outline',
      'box': 'cube-outline',
    };
    return iconMap[iconName || ''] || 'pricetag-outline';
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0da540" />
        </View>
      </SafeAreaView>
    );
  }

  if (!ad) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <MaterialCommunityIcons name="alert-circle" size={64} color="#EF4444" />
          <Text style={styles.errorText}>الإعلان غير موجود</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>العودة</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Image Section */}
        <View style={styles.heroSection}>
          {/* Header Overlay */}
          <View style={styles.headerOverlay}>
            <TouchableOpacity style={styles.overlayButton} onPress={handleBack}>
              <Ionicons name="arrow-forward" size={24} color="#fff" />
            </TouchableOpacity>
            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.overlayButton} onPress={handleShare}>
                <Ionicons name="share-social-outline" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Image Carousel */}
          {ad.images && ad.images.length > 0 ? (
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onScroll={(e) => {
                const index = Math.round(e.nativeEvent.contentOffset.x / width);
                setCurrentImageIndex(index);
              }}
              scrollEventThrottle={16}
            >
              {ad.images.map((image, index) => (
                <View key={index} style={styles.imageWrapper}>
                  <Image source={{ uri: image.url }} style={styles.heroImage} />
                  <View style={styles.imageGradient} />
                </View>
              ))}
            </ScrollView>
          ) : (
            <View style={styles.noImageContainer}>
              <View style={styles.imageGradient} />
              <MaterialCommunityIcons name="image-off" size={64} color="#9CA3AF" />
            </View>
          )}

          {/* Pagination Dots */}
          {ad.images && ad.images.length > 1 && (
            <View style={styles.paginationContainer}>
              {ad.images.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.paginationDot,
                    currentImageIndex === index && styles.paginationDotActive
                  ]}
                />
              ))}
            </View>
          )}
        </View>

        {/* Content Card */}
        <View style={styles.contentCard}>
          {/* Price and Negotiable Badge */}
          <View style={styles.priceRow}>
            <View style={styles.negotiableBadge}>
              <Text style={styles.negotiableText}>قابل للتفاوض</Text>
            </View>
            <Text style={styles.priceText}>{formatPrice(ad.price, ad.currency)}</Text>
          </View>

          {/* Title */}
          <Text style={styles.title}>{ad.title}</Text>

          {/* Info Badges */}
          <View style={styles.badgesContainer}>
            {/* Category Badge */}
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{ad.category.nameAr}</Text>
              <Ionicons name={getCategoryIcon(ad.category.icon) as any} size={18} color="#4B5563" />
            </View>
            
            {/* Location Badge */}
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{ad.district ? `${ad.city}، ${ad.district}` : ad.city}</Text>
              <Ionicons name="location-outline" size={18} color="#4B5563" />
            </View>
            
            {/* Time Badge */}
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{formatDate(ad.createdAt)}</Text>
              <Ionicons name="time-outline" size={18} color="#4B5563" />
            </View>
            
            {/* Views Badge */}
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{ad.viewCount || 0} مشاهدة</Text>
              <Ionicons name="eye-outline" size={18} color="#4B5563" />
            </View>
            
            {/* Featured Badge (if applicable) */}
            {ad.isFeatured && (
              <View style={[styles.badge, styles.featuredBadgeTag]}>
                <Text style={styles.featuredBadgeText}>مميز</Text>
                <Ionicons name="star" size={18} color="#F59E0B" />
              </View>
            )}

            {/* Promoted Badge (if applicable) */}
            {(ad as any).isPromoted && (
              <View style={[styles.badge, styles.promotedBadgeTag]}>
                <Text style={styles.promotedBadgeText}>إعلان ممول</Text>
                <Ionicons name="megaphone-outline" size={18} color="#10B981" />
              </View>
            )}
            
            {/* Status Badge (Sold/Expired) */}
            {ad.status === 'SOLD' && (
              <View style={[styles.badge, styles.soldBadgeTag]}>
                <Text style={styles.soldBadgeText}>تم البيع</Text>
                <Ionicons name="checkmark-circle" size={18} color="#EF4444" />
              </View>
            )}

            {ad.status === 'EXPIRED' && (
              <View style={[styles.badge, styles.soldBadgeTag]}>
                <Text style={styles.soldBadgeText}>منتهي</Text>
                <Ionicons name="alert-circle-outline" size={18} color="#6B7280" />
              </View>
            )}
          </View>

          {/* Description Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>التفاصيل</Text>
              <Ionicons name="document-text-outline" size={20} color="#0da540" />
            </View>
            <Text style={styles.description}>{ad.description}</Text>
          </View>

          {/* Seller Info Card */}
          <View style={styles.sellerSection}>
            <Text style={styles.sellerLabel}>معلومات المعلن</Text>
            <View style={styles.sellerCard}>
              <TouchableOpacity style={styles.profileButton}>
                <Text style={styles.profileButtonText}>البروفايل</Text>
              </TouchableOpacity>
              <View style={styles.sellerInfo}>
                <View style={styles.sellerTextInfo}>
                  <Text style={styles.sellerName}>{ad.user?.name || 'أحمد اليماني'}</Text>
                  <View style={styles.sellerMeta}>
                    <Text style={styles.memberSince}>عضو منذ ٢٠٢٢</Text>
                    <Text style={styles.metaDot}>•</Text>
                    <Text style={styles.rating}>4.8</Text>
                    <Ionicons name="star" size={14} color="#F59E0B" />
                  </View>
                </View>
                <View style={styles.avatarContainer}>
                  {(ad.user as any)?.avatar ? (
                    <Image source={{ uri: (ad.user as any).avatar }} style={styles.avatar} />
                  ) : (
                    <View style={styles.avatarPlaceholder}>
                      <Ionicons name="person" size={24} color="#fff" />
                    </View>
                  )}
                  <View style={styles.verifiedBadge}>
                    <Ionicons name="checkmark" size={10} color="#fff" />
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Warning Banner */}
          <View style={styles.warningBanner}>
            <Text style={styles.warningText}>
              تجنب تحويل أي مبالغ مالية قبل معاينة السيارة وفحصها. تعامل دائماً وجهاً لوجه في مكان عام.
            </Text>
            <Ionicons name="shield-checkmark-outline" size={20} color="#D97706" />
          </View>

          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={styles.whatsappButton}
            onPress={() => handleContact('whatsapp')}
          >
            <Ionicons name="logo-whatsapp" size={28} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.callButton}
            onPress={() => handleContact('phone')}
          >
            <Ionicons name="call" size={20} color="#fff" />
            <Text style={styles.callButtonText}>اتصال</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f8f6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#6B7280',
    marginTop: 16,
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: '#0da540',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  heroSection: {
    width: width,
    height: 400,
    position: 'relative',
  },
  headerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 50,
  },
  overlayButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  imageWrapper: {
    width: width,
    height: 400,
    position: 'relative',
  },
  heroImage: {
    width: width,
    height: 400,
    resizeMode: 'cover',
  },
  imageGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 200,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  noImageContainer: {
    width: width,
    height: 400,
    backgroundColor: '#1F2937',
    justifyContent: 'center',
    alignItems: 'center',
  },
  paginationContainer: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
  paginationDotActive: {
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  contentCard: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -24,
    paddingHorizontal: 16,
    paddingTop: 32,
    position: 'relative',
    zIndex: 20,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  priceText: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#0da540',
  },
  negotiableBadge: {
    backgroundColor: '#e7f3eb',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  negotiableText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#0da540',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0d1b12',
    marginBottom: 16,
    textAlign: 'right',
    lineHeight: 28,
  },
  badgesContainer: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 8,
    marginBottom: 32,
  },
  badge: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#eef3f0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#4B5563',
  },
  featuredBadgeTag: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
    borderWidth: 1,
  },
  featuredBadgeText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D97706',
  },
  soldBadgeTag: {
    backgroundColor: '#FEE2E2',
    borderColor: '#EF4444',
    borderWidth: 1,
  },
  soldBadgeText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#B91C1C',
  },
  promotedBadgeTag: {
    backgroundColor: '#ECFDF5',
    borderColor: '#10B981',
    borderWidth: 1,
  },
  promotedBadgeText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#059669',
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0d1b12',
  },
  description: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 22,
    textAlign: 'right',
  },
  sellerSection: {
    marginBottom: 24,
  },
  sellerLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    marginBottom: 8,
    textAlign: 'left',
  },
  sellerCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profileButton: {
    backgroundColor: '#e7f3eb',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 8,
  },
  profileButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0da540',
  },
  sellerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sellerTextInfo: {
    alignItems: 'flex-end',
  },
  sellerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0d1b12',
  },
  sellerMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  memberSince: {
    fontSize: 12,
    color: '#6B7280',
  },
  metaDot: {
    fontSize: 12,
    color: '#6B7280',
    marginHorizontal: 2,
  },
  rating: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#0d1b12',
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#0da540',
    justifyContent: 'center',
    alignItems: 'center',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#0da540',
    borderWidth: 2,
    borderColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  warningBanner: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  warningText: {
    flex: 1,
    fontSize: 12,
    color: '#92400E',
    lineHeight: 18,
    textAlign: 'right',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
    zIndex: 50,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  whatsappButton: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#25D366',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  callButton: {
    flex: 2,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#0da540',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  callButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
});
