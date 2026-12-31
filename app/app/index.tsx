import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { authService, User } from '../src/services/auth';
import { mueaqibService } from '../src/services/mueaqib';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { BottomNav } from '../components/mycomponent/BottomNav';
import { PromotionBanner } from '../components/mycomponent/PromotionBanner';
import { LatestNewslist } from '../components/mycomponent/LatestNewslist';
import { oasisColors } from '../theme';

interface ServiceItem {
  id: string;
  title: string;
  subtitle?: string;
  icon: string;
  bg: string;
  fg: string;
  route: string;
  wide?: boolean;
  disabled?: boolean;
}

const COMPACT_SERVICES: ServiceItem[] = [
  {
    id: 'souq-almalah',
    title: 'سوق الملح',
    icon: 'storefront',
    bg: oasisColors.amberContainer,
    fg: oasisColors.onAmberContainer,
    route: '/shein/souq-almalah',
  },
  {
    id: 'embassy',
    title: 'السفارة',
    icon: 'bank',
    bg: oasisColors.primaryContainer,
    fg: oasisColors.onPrimaryContainer,
    route: '/embassy',
  },
  {
    id: 'ads',
    title: 'الإعلانات',
    icon: 'bullhorn',
    bg: oasisColors.tertiaryContainer,
    fg: oasisColors.onTertiaryContainer,
    route: '/ads',
  },
  {
    id: 'news',
    title: 'الأخبار',
    icon: 'newspaper-variant',
    bg: oasisColors.secondaryContainer,
    fg: oasisColors.onSecondaryContainer,
    route: '/news',
  },
  {
    id: 'mueaqib',
    title: 'معقب',
    icon: 'gavel',
    bg: oasisColors.indigoContainer,
    fg: oasisColors.onIndigoContainer,
    route: '/mueaqib',
  },
  {
    id: 'places',
    title: 'الأماكن',
    icon: 'map-marker-radius',
    bg: oasisColors.cyanContainer,
    fg: oasisColors.onCyanContainer,
    route: '/place',
  },
  {
    id: 'shein',
    title: 'شي إن',
    icon: 'shopping',
    bg: oasisColors.violetContainer,
    fg: oasisColors.onVioletContainer,
    route: '/shein',
  },
  {
    id: 'support',
    title: 'التعليم',
    icon: 'school',
    bg: oasisColors.successContainer,
    fg: oasisColors.onSuccessContainer,
    route: '/learning',
  },
];

const WIDE_SERVICES: ServiceItem[] = [
  {
    id: 'lms',
    title: 'الأكاديمية',
    subtitle: 'الدورات والتدريب',
    icon: 'book-education',
    bg: oasisColors.secondaryContainer,
    fg: oasisColors.onSecondaryContainer,
    route: '/lms',
    wide: true,
  },
  {
    id: 'transport',
    title: 'رفيق والشحن',
    subtitle: 'السفر والطرود',
    icon: 'truck-delivery',
    bg: oasisColors.warningContainer,
    fg: oasisColors.warning,
    route: '/rafeeq',
    wide: true,
  },
];

export default function Home() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isMoaqeb, setIsMoaqeb] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
      if (currentUser?.id) {
        const st = await mueaqibService.getMyMoaqebStatus();
        setIsMoaqeb(!!st?.isMoaqeb);
      } else {
        setIsMoaqeb(false);
      }
    };
    fetchUser();
  }, []);

  const handleOpenService = (service: ServiceItem) => {
    if (service.disabled) {
      Alert.alert('تنبيه', 'هذه الخدمة قيد التطوير وستتوفر قريباً');
      return;
    }
    router.push(service.route as any);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" backgroundColor={oasisColors.surface} />

      {/* Compact Stitch Greeting Header (Zero wasted hero space) */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerProfile}
          activeOpacity={0.8}
          onPress={() => router.push('/account' as any)}
        >
          <View style={styles.avatarWrap}>
            <View style={styles.avatarCircle}>
              <Image
                source={require('../src/images/Emblem_of_Yemen_png.png')}
                style={styles.avatarImg}
                resizeMode="contain"
              />
            </View>
            <View style={styles.onlineDot} />
          </View>
          <View style={styles.greetingWrap}>
            <Text style={styles.greetingSub}>أهلاً بك مجدداً</Text>
            <Text style={styles.greetingName} numberOfLines={1}>
              {user ? user.name : 'ضيفنا العزيز'}
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => router.push('/news' as any)}
            accessibilityLabel="البحث"
          >
            <Ionicons name="search" size={20} color={oasisColors.onSurface} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => router.push('/notifications' as any)}
            accessibilityLabel="الإشعارات"
          >
            <Ionicons name="notifications" size={20} color={oasisColors.onSurface} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Moaqeb-Only Portal Entry Banner */}
        {isMoaqeb && (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => router.push('/mueaqib/marketplace' as any)}
            style={{
              marginHorizontal: 16,
              marginTop: 10,
              marginBottom: 4,
              backgroundColor: '#006945',
              borderRadius: 14,
              padding: 13,
              flexDirection: 'row-reverse',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 11,
                backgroundColor: '#00FEAD',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="briefcase" size={20} color="#005C3C" />
            </View>
            <View style={{ flex: 1, alignItems: 'flex-end' }}>
              <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '800' }}>
                بوابة المعقّبين
              </Text>
              <Text style={{ color: '#C9FFDF', fontSize: 11, marginTop: 2 }}>
                تصفح طلبات الخدمات المصرّح بها وإدارة مهامك
              </Text>
            </View>
            <Ionicons name="chevron-back" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        )}

        {/* Promotions Carousel */}
        <View style={styles.promoSection}>
          <PromotionBanner />
        </View>

        {/* 10-Service Vibrant Oasis Bento Grid */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>خدمات أبو يمن</Text>
            <View style={styles.countPill}>
              <Text style={styles.countPillText}>10 خدمات متاحة</Text>
            </View>
          </View>

          <View style={styles.grid4}>
            {COMPACT_SERVICES.map((service) => (
              <TouchableOpacity
                key={service.id}
                style={styles.bentoTile}
                activeOpacity={0.78}
                onPress={() => handleOpenService(service)}
              >
                <View style={[styles.bentoIconBox, { backgroundColor: service.bg }]}>
                  <MaterialCommunityIcons
                    name={service.icon as any}
                    size={24}
                    color={service.fg}
                  />
                </View>
                <Text style={styles.bentoLabel} numberOfLines={1}>
                  {service.title}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.grid2}>
            {WIDE_SERVICES.map((service) => (
              <TouchableOpacity
                key={service.id}
                style={styles.wideTile}
                activeOpacity={0.78}
                onPress={() => handleOpenService(service)}
              >
                <View style={[styles.bentoIconBox, { backgroundColor: service.bg }]}>
                  <MaterialCommunityIcons
                    name={service.icon as any}
                    size={24}
                    color={service.fg}
                  />
                </View>
                <View style={styles.wideTileText}>
                  <Text style={styles.wideTileTitle} numberOfLines={1}>
                    {service.title}
                  </Text>
                  {service.subtitle ? (
                    <Text style={styles.wideTileSub} numberOfLines={1}>
                      {service.subtitle}
                    </Text>
                  ) : null}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Latest News Section */}
        <View style={styles.newsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>آخر الأخبار والمستجدات</Text>
            <TouchableOpacity onPress={() => router.push('/news' as any)}>
              <Text style={styles.viewAllText}>عرض الكل</Text>
            </TouchableOpacity>
          </View>
          <LatestNewslist />
        </View>
      </ScrollView>

      <BottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: oasisColors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: oasisColors.surface,
    borderBottomWidth: 1,
    borderBottomColor: oasisColors.outlineVariant,
  },
  headerProfile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  avatarWrap: {
    position: 'relative',
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: oasisColors.primary,
    borderWidth: 2,
    borderColor: oasisColors.primaryContainer,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImg: {
    width: 28,
    height: 28,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: oasisColors.primaryContainer,
    borderWidth: 2,
    borderColor: oasisColors.surface,
  },
  greetingWrap: {
    flex: 1,
  },
  greetingSub: {
    fontSize: 12,
    color: oasisColors.onSurfaceVariant,
    fontWeight: '500',
  },
  greetingName: {
    fontSize: 17,
    color: oasisColors.onSurface,
    fontWeight: '800',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: oasisColors.surfaceLowest,
    borderWidth: 1,
    borderColor: oasisColors.outlineVariant,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 12,
    paddingBottom: 24,
    gap: 18,
  },
  promoSection: {
    paddingHorizontal: 0,
  },
  section: {
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: oasisColors.onSurface,
  },
  countPill: {
    backgroundColor: oasisColors.surfaceLow,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  countPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: oasisColors.primary,
  },
  grid4: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  bentoTile: {
    width: '23.5%',
    backgroundColor: oasisColors.surfaceLowest,
    borderWidth: 1,
    borderColor: oasisColors.outlineVariant,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 6,
  },
  bentoIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bentoLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: oasisColors.onSurface,
    textAlign: 'center',
  },
  grid2: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    gap: 10,
  },
  wideTile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: oasisColors.surfaceLowest,
    borderWidth: 1,
    borderColor: oasisColors.outlineVariant,
    borderRadius: 14,
    padding: 10,
    gap: 10,
  },
  wideTileText: {
    flex: 1,
  },
  wideTileTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: oasisColors.onSurface,
  },
  wideTileSub: {
    fontSize: 11,
    color: oasisColors.onSurfaceVariant,
    marginTop: 2,
  },
  newsSection: {
    paddingHorizontal: 16,
  },
  viewAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: oasisColors.primary,
  },
});
