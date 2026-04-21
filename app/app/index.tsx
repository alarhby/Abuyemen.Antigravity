import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Alert } from 'react-native';
import { authService, User } from '../src/services/auth';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { BottomNav } from '../components/mycomponent/BottomNav';
import { PromotionBanner } from '../components/mycomponent/PromotionBanner';
import { LatestNewslist } from '../components/mycomponent/LatestNewslist';

export default function Home() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
    };
    fetchUser();
  }, []);

  const renderIcon = (iconName: string, library: string, size: number, color: string) => {
    if (library === 'MaterialCommunityIcons') {
      return <MaterialCommunityIcons name={iconName as any} size={size} color={color} />;
    }
    return <Ionicons name={iconName as any} size={size} color={color} />;
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      <View style={{ height: 40 }} />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>

        {/* Hero Background Image */}
        <Image 
            source={require('../src/images/abuyemen-png.png')} 
          style={styles.heroBg} 
        />

        <View style={{ height: 210 }} />

        {/* Header (now inside scrollable area) */}
        <View style={styles.header}>
          <View style={styles.headerRight}>
            <View style={styles.headerText}>
              <Text style={styles.headerSubtitle}>أهلاً بك مجدداً</Text>
              <Text style={styles.headerTitle}>{user ? user.name : 'ضيفنا العزيز'}</Text>
            </View>
            <View style={styles.avatarContainer}>
              <View style={styles.avatar}>
                <Image 
                  source={require('../src/images/Emblem_of_Yemen_png.png')} 
                  style={{ width: 32, height: 32 }} 
                  resizeMode="contain"
                />
              </View>
              <View style={styles.statusDot} />
            </View>
          </View>
        </View>

  {/* Internal Promotions Banner */}
       <View style={styles.container}>
        <PromotionBanner />
        {/* Services Section */}
        <View style={styles.servicesSection}>
          <View style={styles.servicesGrid}>
            {[
              { id: 'souq-almalah', title: 'سوق الملح', icon: 'storefront', lib: 'MaterialCommunityIcons' },
              { id: 'embassy', title: 'السفارة', icon: 'bank', lib: 'MaterialCommunityIcons' },
              { id: 'ads', title: 'الإعلانات', icon: 'bullhorn', lib: 'MaterialCommunityIcons' },
              { id: 'news', title: 'الأخبار', icon: 'newspaper-variant', lib: 'MaterialCommunityIcons' },
              { id: 'mueaqib', title: 'معقب', icon: 'gavel', lib: 'MaterialCommunityIcons' },
              { id: 'places', title: 'الأماكن', icon: 'map-marker-radius', lib: 'MaterialCommunityIcons' },
              { id: 'shein', title: 'شي إن', icon: 'shopping', lib: 'MaterialCommunityIcons' },
              { id: 'support', title: 'التعليم', icon: 'school', lib: 'MaterialCommunityIcons' },
              { id: 'lms', title: 'الأكاديمية', icon: 'book-education', lib: 'MaterialCommunityIcons' },
              { id: 'transport', title: 'الشحن', icon: 'truck-delivery', lib: 'MaterialCommunityIcons',disabled: true },

            ].filter((s: any) => !s.hidden).map((service: any) => (
              <TouchableOpacity 
                key={service.id} 
                style={[styles.serviceCard, service.disabled && { opacity: 0.6 }]}
                onPress={() => {
                  if (service.disabled) {
                    Alert.alert('تنبيه', 'هذه الخدمة قيد التطوير وستتوفر قريباً');
                    return;
                  }
                  if (service.id === 'embassy') router.push('/embassy');
                  else if (service.id === 'shein') router.push('/shein');
                  else if (service.id === 'ads') router.push('/ads');
                  else if (service.id === 'souq-almalah') router.push('/shein/souq-almalah');
                  else if (service.id === 'news') router.push('/news');
                  else if (service.id === 'transport') router.push('/rafeeq');
                  else if (service.id === 'mueaqib') router.push('/mueaqib');
                  else if (service.id === 'places') router.push('/place');
                  else if (service.id === 'support') router.push('/learning');
                  else if (service.id === 'lms') router.push('/lms');

                }}
              >
                <View style={styles.serviceIconWrap}>
                  {renderIcon(service.icon, service.lib, 28, '#10B981')}
                </View>
                <Text style={styles.serviceTitle}>{service.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        {/* News Section */}
        <View style={styles.newsSection}>
          <View style={[styles.sectionHeader, { paddingHorizontal: 20, flexDirection: 'row-reverse' }]}>
            <Text style={styles.sectionTitle}>آخر الأخبار والمستجدات</Text>
            <TouchableOpacity onPress={() => router.push('/news')}>
              <Text style={styles.viewAllText}>المزيد</Text>
            </TouchableOpacity>
          </View>
          
          <LatestNewslist />
        </View>

        <View style={{ height: 10 }} />
      </View>

      </ScrollView>

      {/* Unified Bottom Navigation */}
      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  heroBg: {
    position: 'absolute',
    top: 0,
    width: '100%',
    height: 240,
    
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 24,
    backgroundColor: '#F9FAFB',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    zIndex: 10,
  },
  notificationBtn: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notifDot: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#fff',
  },
  headerRight: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  headerText: {
    alignItems: 'flex-end',
    marginRight: 12,
    opacity: 0.7,
      borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    position: 'relative',

  },
  headerSubtitle: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
    textAlign: 'right',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'right',
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFD1D1',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  statusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#fff',
  },
  scrollView: { 
    flex: 1,
    marginTop: 0,
  },

  heroCard: {
    marginHorizontal: 20,
    height: 240,
    borderRadius: 30,
    overflow: 'hidden',
    marginBottom: 32,
    backgroundColor: '#000',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },
  heroCardImage: {
    width: '100%',
    height: '100%',
    opacity: 0.7,
  },
  heroOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 24,
    alignItems: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  badge: {
    backgroundColor: 'rgba(16, 185, 129, 0.25)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 8,
  },
  badgeText: {
    color: '#10B981',
    fontSize: 13,
    fontWeight: 'bold',
  },
  heroTitle: {
    color: '#fff',
    fontSize: 30,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  heroBtn: {
    flexDirection: 'row',
    backgroundColor: '#10B981',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 18,
    alignItems: 'center',
    gap: 10,
  },
  heroBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  servicesSection: { marginBottom: 32 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,

  },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  viewAllText: { fontSize: 14, color: '#10B981', fontWeight: '500' },
  
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 10,
  },
  serviceCard: {
    width: '25%',
    alignItems: 'center',
    marginBottom: 24,
  },
  serviceIconWrap: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  serviceTitle: { fontSize: 13, color: '#374151', textAlign: 'center', fontWeight: '500' },

  newsSection: { marginBottom: 40 },
});
