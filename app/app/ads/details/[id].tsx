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
import { AdComments } from '../../../src/components/classified-ads/AdComments';
import { StatusBar } from 'expo-status-bar';
import { KeyboardAvoidingWrapper } from '../../../components/mycomponent/KeyboardAvoidingWrapper';
import { BottomNav } from '../../../components/mycomponent/BottomNav';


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
      const appUrl = `https://abuyemen.com/ads/details/${id}`;
      const description = ad?.description ? `\nالتفاصيل:\n${ad.description}\n` : '';
      const message = `شاهد هذا الإعلان المميز في أبو يمن: ${ad?.title}
السعر: ${formatPrice(ad?.price ?? null, ad?.currency || '')}
${description}
للتفاصيل والصور:
${appUrl}

تمت المشاركة عبر تطبيق أبو يمن`;

      await Share.share({
        message: message,
        title: ad?.title,
        url: appUrl, // iOS prefers separate URL field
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
    <KeyboardAvoidingWrapper offset={0}>
      <StatusBar style="dark" />
      <View style={{ height: 40 }} />

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Image Section */}
        {/* Hero Image Section */}
        {ad.images && ad.images.length > 0 && (
        <View style={styles.heroSection}>
          {/* Header Overlay */}
          <View style={styles.headerOverlay}>
            <TouchableOpacity style={styles.overlayButton} onPress={handleBack}>
              <Ionicons name="arrow-forward" size={24} color="#fff" />
            </TouchableOpacity>
            <View style={styles.headerActions} />
          </View>

          {/* Image Carousel */}
            <>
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
                  </View>
                ))}
              </ScrollView>

              {/* Pagination Dots */}
              {ad.images.length > 1 && (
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
            </>
        </View>
        )}

        {/* Content Card */}
        <View style={[styles.contentCard, !(ad.images && ad.images.length > 0) && styles.contentCardNoHero]}>
          {/* Header Row (Back, Negotiable, Price) */}
          <View style={styles.cardHeaderRow}>
             <View style={styles.headerLeft}>
                {!(ad.images && ad.images.length > 0) && (
                  <TouchableOpacity onPress={handleBack} style={styles.inlineBackButton}>
                    <Ionicons name="arrow-forward" size={24} color="#374151" />
                  </TouchableOpacity>
                )}
                {ad.isNegotiable && (
                    <View style={styles.negotiableBadge}>
                       <Text style={styles.negotiableText}>قابل للتفاوض</Text>
                    </View>
                )}
             </View>
             
             {ad.price && ad.price > 0 && (
                <Text style={styles.priceText}>{formatPrice(ad.price ?? null, ad.currency || '')}</Text>
             )}
          </View>

          {/* Title */}
          <Text style={styles.title}>{ad.title}</Text>
          
          {/* Metadata Row */}
          <View style={styles.metadataRow}>
            {/* Category */}
            <View style={styles.metadataItem}>
              <Ionicons name={getCategoryIcon(ad.category.icon) as any} size={14} color="#6B7280" />
              <Text style={styles.metadataText}>{ad.category.nameAr}</Text>
            </View>
            <Text style={styles.metadataDot}>•</Text>

            {/* Views */}
            <View style={styles.metadataItem}>
              <Ionicons name="eye-outline" size={14} color="#6B7280" />
              <Text style={styles.metadataText}>{ad.viewCount || 0} مشاهدة</Text>
            </View>
            <Text style={styles.metadataDot}>•</Text>

            {/* Time */}
            <View style={styles.metadataItem}>
              <Ionicons name="time-outline" size={14} color="#6B7280" />
              <Text style={styles.metadataText}>{formatDate(ad.createdAt)}</Text>
            </View>
            <Text style={styles.metadataDot}>•</Text>

            {/* Location */}
            <View style={styles.metadataItem}>
              <Ionicons name="location-outline" size={14} color="#6B7280" />
              <Text style={styles.metadataText}>{ad.city}</Text>
            </View>
          </View>
          
          <View style={styles.divider} />

          {/* Description Section */}
          <View style={styles.section}>
            <Text style={styles.description}>{ad.description}</Text>
          </View>
          {/* Unified Details Card */}
          {/* Information Cards Grid */}
          <View style={styles.mobileGridContainer}>
            {/* 1. Seller Card */}
            <TouchableOpacity 
              style={styles.mobileCard} 
              onPress={() => router.push(`/profile/${ad.userId}`)}
            >
              <View style={styles.mobileSellerRow}>
                <View style={styles.mobileAvatarContainer}>
                  {(ad.user as any)?.avatar ? (
                    <Image source={{ uri: (ad.user as any).avatar }} style={styles.mobileAvatar} />
                  ) : (
                    <View style={styles.mobileAvatarPlaceholder}>
                      <Ionicons name="person" size={24} color="#fff" />
                    </View>
                  )}
                  <View style={styles.mobileVerifiedBadge}>
                    <Ionicons name="checkmark" size={10} color="#fff" />
                  </View>
                </View>
                <View style={styles.mobileSellerInfo}>
                  <Text style={styles.mobileSellerName}>{ad.user?.name || 'مستخدم أبويمن'}</Text>
                  <View style={styles.mobileRatingRow}>
                    <Ionicons name="star" size={14} color="#F59E0B" />
                    <Text style={styles.mobileRatingText}>4.8</Text>
                    <Text style={styles.mobileDot}>•</Text>
                    <Text style={styles.mobileMemberSince}>عضو موثوق</Text>
                  </View>
                </View>
                <View style={styles.mobileArrowContainer}>
                  <Ionicons name="chevron-back" size={20} color="#9CA3AF" />
                </View>
              </View>
            </TouchableOpacity>

            {/* 2. Status Tags */}
            {(ad.isFeatured || (ad as any).isPromoted || ad.status === 'SOLD' || ad.status === 'EXPIRED') && (
              <View style={styles.mobileTagsContainer}>
                {ad.isFeatured && (
                  <View style={[styles.mobileTag, styles.mobileFeaturedTag]}>
                    <Ionicons name="star" size={14} color="#B45309" />
                    <Text style={[styles.mobileTagText, { color: '#B45309' }]}>إعلان مميز</Text>
                  </View>
                )}
                {(ad as any).isPromoted && (
                  <View style={[styles.mobileTag, styles.mobilePromotedTag]}>
                    <Ionicons name="megaphone" size={14} color="#059669" />
                    <Text style={[styles.mobileTagText, { color: '#059669' }]}>ممول</Text>
                  </View>
                )}
                {ad.status === 'SOLD' && (
                  <View style={[styles.mobileTag, styles.mobileSoldTag]}>
                    <Ionicons name="checkmark-circle" size={14} color="#B91C1C" />
                    <Text style={[styles.mobileTagText, { color: '#B91C1C' }]}>تم البيع</Text>
                  </View>
                )}
              </View>
            )}
          </View>

          <AdComments adId={id as string} ownerId={ad.userId} />
        </View>

        {/* Bottom Action Bar moved inside ScrollView */}
        <View style={[styles.bottomBar, { marginTop: -16, borderTopWidth: 0 }]}>
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={[styles.whatsappButton, !ad.contactWhatsApp && styles.disabledButton]}
              onPress={() => handleContact('whatsapp')}
              disabled={!ad.contactWhatsApp}
            >
              <Ionicons name="logo-whatsapp" size={28} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.callButton, !ad.contactPhone && styles.disabledButton]}
              onPress={() => handleContact('phone')}
              disabled={!ad.contactPhone}
            >
              <Ionicons name="call" size={20} color="#fff" />
              <Text style={styles.callButtonText}>اتصال</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.shareButton}
              onPress={handleShare}
            >
              <Ionicons name="share-social" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={[styles.whatsappButton, !ad.contactWhatsApp && styles.disabledButton]}
            onPress={() => handleContact('whatsapp')}
            disabled={!ad.contactWhatsApp}
          >
            <Ionicons name="logo-whatsapp" size={28} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.callButton, !ad.contactPhone && styles.disabledButton]}
            onPress={() => handleContact('phone')}
            disabled={!ad.contactPhone}
          >
            <Ionicons name="call" size={20} color="#fff" />
            <Text style={styles.callButtonText}>اتصال</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.shareButton}
            onPress={handleShare}
          >
            <Ionicons name="share-social" size={24} color="#fff" />
          </TouchableOpacity>

        </View>
      </View>
      <BottomNav />
    </KeyboardAvoidingWrapper>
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
  heroSectionCompact: {
    height: 120,
    backgroundColor: '#0da540',
  },
  headerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: 'row-reverse',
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
    bottom: 40,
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
    paddingBottom: 110,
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
    minHeight: '100%',
  },
  contentCardNoHero: {
    marginTop: 0,
    paddingTop: 40,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
  },
  cardHeaderRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inlineBackButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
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
    color: '#111827',
    marginBottom: 8,
  },
  metadataRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    rowGap: 8,
    marginBottom: 16,
  },
  metadataItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metadataText: {
    fontSize: 13,
    color: '#6B7280',
  },
  metadataDot: {
    color: '#D1D5DB',
    fontSize: 12,
  },
  badgesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 8,
    marginBottom: 32,
  },
  badge: {
    flexDirection: 'row',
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
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingHorizontal: 16,
    paddingVertical: 16,
    zIndex: 50,
  },
  actionButtons: {
    flexDirection: 'row-reverse',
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
  shareButton: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#0da540',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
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
  disabledButton: {
    backgroundColor: '#9CA3AF',
    shadowOpacity: 0,
    elevation: 0,
  },
  // Mobile Design Styles
  mobileGridContainer: {
    gap: 16,
    marginTop: 16,
  },
  mobileCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  mobileSellerRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
  },
  mobileAvatarContainer: {
    position: 'relative',
  },
  mobileAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#fff',
  },
  mobileAvatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mobileVerifiedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mobileSellerInfo: {
    flex: 1,
    alignItems: 'flex-end',
  },
  mobileSellerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  mobileRatingRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
  },
  mobileRatingText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  mobileDot: {
    fontSize: 12,
    color: '#9CA3AF',
    marginHorizontal: 4,
  },
  mobileMemberSince: {
    fontSize: 12,
    color: '#6B7280',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    overflow: 'hidden',
  },
  mobileArrowContainer: {
    padding: 4,
  },
  
  // Stats Row
  mobileStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  mobileStatItem: {
    alignItems: 'center',
    flex: 1,
    gap: 6,
  },
  mobileStatIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    marginBottom: 2,
  },
  mobileStatLabel: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '500',
  },
  mobileStatValue: {
    fontSize: 12,
    color: '#111827',
    fontWeight: '700',
    textAlign: 'center',
  },

  // Tags
  mobileTagsContainer: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
  },
  mobileTag: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 100,
    borderWidth: 1,
  },
  mobileTagText: {
    fontSize: 13,
    fontWeight: '600',
  },
  mobileFeaturedTag: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FCD34D',
  },
  mobilePromotedTag: {
    backgroundColor: '#ECFDF5',
    borderColor: '#6EE7B7',
  },
  mobileSoldTag: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FCA5A5',
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 12,
  },
});
