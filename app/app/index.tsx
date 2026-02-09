import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Image } from 'react-native';
import { authService, User } from '../src/services/auth';
import { theme } from '../theme';
import { useRouter } from 'expo-router';
import { FontAwesome5, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { LatestNewsCarousel } from '../components/mycomponent/LatestNewsCarousel';
import { BottomNav } from '../components/mycomponent/BottomNav';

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

  const services = [
    { id: 'shein', title: 'شي ان', icon: 'shopping', color: '#000000', library: 'MaterialCommunityIcons', imageUrl: 'https://img.ltwebstatic.com/images3_pi/2021/03/17/1615967980590a36a7751c1676f1c4293910542387.png' },
    { id: 'souq-almalah', title: 'سوق الملح', icon: 'store', color: '#F59E0B', library: 'MaterialCommunityIcons' },
    { id: 'transport', title: 'النقل', icon: 'truck', color: '#F97316', library: 'MaterialCommunityIcons' },
    { id: 'government', title: 'السفارة', icon: 'bank', color: '#802f29ff', library: 'MaterialCommunityIcons' },
    { id: 'mueaqib', title: 'معقب', icon: 'gavel', color: '#D97706', library: 'MaterialCommunityIcons' },
    { id: 'logistics', title: 'لوجستيك', icon: 'package-variant', color: '#06B6D4', library: 'MaterialCommunityIcons' },
    { id: 'health', title: 'الصحة', icon: 'medical-bag', color: '#EF4444', library: 'MaterialCommunityIcons' },
    { id: 'ads', title: 'إعلانات', icon: 'bullhorn', color: '#EF4444', library: 'MaterialCommunityIcons' },

  ];

  const renderIcon = (iconName: string, library: string, size: number, color: string) => {
    if (library === 'MaterialCommunityIcons') {
      return <MaterialCommunityIcons name={iconName as any} size={size} color={color} />;
    }
    return <Ionicons name={iconName as any} size={size} color={color} />;
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.notificationBtn}>
          <Ionicons name="notifications-outline" size={24} color="#1F2937" />
        </TouchableOpacity>
        
        <View style={styles.headerCenter}>
          <Text style={styles.headerSubtitle}>{user ? 'مرحباً بك' : 'مرحباً بك في أبو يمن'}</Text>
          <Text style={styles.headerTitle}>{user ? user.name : 'ضيفنا العزيز'}</Text>
        </View>
        
        <TouchableOpacity style={styles.avatar}>
          <Ionicons name="person" size={24} color="#F59E0B" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#10B981" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="ابحث عن الخدمات أو الأخبار..."
            placeholderTextColor="#9CA3AF"
            textAlign="right"
          />
        </View>

        {/* Featured Port Status Card */}
        <View style={styles.featuredCard}>
          <View style={styles.featuredHeader}>
            <View style={styles.liveIndicator}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>مباشر الآن</Text>
            </View>
          </View>
          
          <View style={styles.featuredContent}>
            <View style={styles.featuredIcon}>
              <MaterialCommunityIcons name="car" size={32} color="#10B981" />
            </View>
            
            <View style={styles.featuredInfo}>
              <Text style={styles.featuredTitle}>حالة منفذ الوديعة</Text>
              <Text style={styles.featuredSubtitle}>حركة السير: سالكة ومستقرة</Text>
              <View style={styles.updateInfo}>
                <Ionicons name="time-outline" size={14} color="#6B7280" />
                <Text style={styles.updateText}>آخر تحديث منذ 5 دقائق • 32° مئوية</Text>
              </View>
            </View>
          </View>
          
          <TouchableOpacity style={styles.viewDetailsBtn}>
            <Ionicons name="eye-outline" size={18} color="#fff" />
            <Text style={styles.viewDetailsText}>عرض البث المباشر والكاميرات</Text>
          </TouchableOpacity>
        </View>

        {/* Services Section */}
        <View style={styles.servicesSection}>
          <View style={styles.sectionHeader}>
            <TouchableOpacity>
              <Text style={styles.viewAllText}>عرض الكل</Text>
            </TouchableOpacity>
            <Text style={styles.sectionTitle}>الخدمات الرئيسية</Text>
          </View>
          
          <View style={styles.servicesGrid}>
            {services.map((service) => (
              <TouchableOpacity 
                key={service.id} 
                style={styles.serviceCard}
                onPress={() => {
                  if (service.id === 'government') {
                    router.push('/embassy');
                  } else if (service.id === 'shein') {
                    router.push('/shein');
                  } else if (service.id === 'ads') {
                    router.push('/ads');
                  } else if (service.id === 'sandryla') {
                    router.push('/shein/sandryla');
                  } else if (service.id === 'souq-almalah') {
                    router.push('/shein/souq-almalah');
                  } else if (service.id === 'mueaqib') {
                    router.push('/mueaqib');
                  }
                }}
              >
                <View style={[styles.serviceIcon, { backgroundColor: service.color + '15' }]}>
                  {renderIcon(service.icon, service.library, 28, service.color)}
                </View>
                <Text style={styles.serviceTitle}>{service.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* News Section */}
        <View style={styles.newsSection}>
          <View style={[styles.sectionHeader, { paddingHorizontal: 20 }]}>
            <TouchableOpacity onPress={() => router.push('/news')}>
              <Text style={styles.viewAllText}>المزيد</Text>
            </TouchableOpacity>
            <Text style={styles.sectionTitle}>آخر الأخبار والمستجدات</Text>
          </View>
          
          <LatestNewsCarousel />
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Unified Bottom Navigation */}
      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
    backgroundColor: '#fff',
  },
  notificationBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#6B7280',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 2,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  searchIcon: {
    marginLeft: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#1F2937',
  },
  featuredCard: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 24,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  featuredHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 12,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
    marginLeft: 6,
  },
  liveText: {
    fontSize: 12,
    color: '#059669',
    fontWeight: '600',
  },
  featuredContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  featuredIcon: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#D1FAE5',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  featuredInfo: {
    flex: 1,
    alignItems: 'flex-end',
  },
  featuredTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  featuredSubtitle: {
    fontSize: 14,
    color: '#10B981',
    marginBottom: 6,
  },
  updateInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  updateText: {
    fontSize: 12,
    color: '#6B7280',
    marginRight: 4,
  },
  viewDetailsBtn: {
    flexDirection: 'row',
    backgroundColor: '#10B981',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewDetailsText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginRight: 8,
  },
  servicesSection: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  viewAllText: {
    fontSize: 14,
    color: '#10B981',
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
  },
  serviceCard: {
    width: '25%',
    alignItems: 'center',
    marginBottom: 20,
  },
  serviceIcon: {
    width: 56,
    height: 56,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  serviceTitle: {
    fontSize: 12,
    color: '#1F2937',
    textAlign: 'center',
  },
  newsSection: {
    paddingHorizontal: 0,
    marginVertical: 20,
  },
  newsCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  newsImagePlaceholder: {
    height: 160,
    backgroundColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  newsImageText: {
    fontSize: 24,
    color: '#9CA3AF',
    fontWeight: 'bold',
  },
  newsContent: {
    padding: 16,
    position: 'relative',
  },
  newsTag: {
    position: 'absolute',
    top: -20,
    left: 16,
    backgroundColor: '#3B82F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  newsTagText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  newsTag2: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: '#10B981',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  newsTag2Text: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  newsTitle: {
    fontSize: 14,
    color: '#1F2937',
    lineHeight: 20,
    marginTop: 8,
    textAlign: 'right',
  },
  navTextActive: {
    color: '#10B981',
    fontWeight: '600',
  },
});
