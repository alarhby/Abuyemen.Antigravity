import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Dimensions, Linking } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { BottomNav } from '../../components/mycomponent/BottomNav';
import { CustomHeader } from '../../components/mycomponent/CustomHeader';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 60) / 2;

export default function EmbassyHome() {
  const router = useRouter();

  const services = [
    {
      id: 'passports',
      title: 'خدمات الجوازات',
      subtitle: 'تجديد وإصدار',
      icon: 'airplane',
      library: 'MaterialCommunityIcons',
      color: '#10B981',
      route: '/embassy/passport-service',
    },
    {
      id: 'legal',
      title: 'المحررات القانونية',
      subtitle: 'توكيلات وتصديق',
      icon: 'file-sign',
      library: 'MaterialCommunityIcons',
      color: '#10B981',
      route: null,
    },
    {
      id: 'commercial',
      title: 'التصديق التجاري',
      subtitle: 'اعتماد تجاري',
      icon: 'store',
      library: 'MaterialCommunityIcons',
      color: '#10B981',
      route: null,
    },
    {
      id: 'education',
      title: 'الشهادات التعليمية',
      subtitle: 'معادلة وتصديق',
      icon: 'school',
      library: 'MaterialCommunityIcons',
      color: '#10B981',
      route: null,
    },
    {
      id: 'civil',
      title: 'الأحوال المدنية',
      subtitle: 'هوية وعائلة',
      icon: 'card-account-details',
      library: 'MaterialCommunityIcons',
      color: '#10B981',
      route: '/embassy/civil-services',
    },
    {
      id: 'visas',
      title: 'خدمات التأشيرات',
      subtitle: 'دخول وإقامة',
      icon: 'globe-model',
      library: 'MaterialCommunityIcons',
      color: '#10B981',
      route: null,
    },
    {
      id: 'attachments',
      title: 'الملحقيات',
      subtitle: 'دليل التواصل المباشر',
      icon: 'card-account-mail',
      library: 'MaterialCommunityIcons',
      color: '#10B981',
      route: '/embassy/consular-services',
    },
  ];

  // Sort services: Active routes first, then inactive ones
  const sortedServices = [...services].sort((a, b) => {
    if (a.route && !b.route) return -1;
    if (!a.route && b.route) return 1;
    return 0;
  });

  const renderIcon = (iconName: string, library: string, color: string, isActive: boolean) => {
    const finalColor = isActive ? color : '#9CA3AF';
    if (library === 'MaterialCommunityIcons') {
      return <MaterialCommunityIcons name={iconName as any} size={32} color={finalColor} />;
    }
    return <Ionicons name={iconName as any} size={32} color={finalColor} />;
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      <CustomHeader 
        path={['الرئيسية', 'دليل الخدمات القنصلية']}
      />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="ابحث عن خدمة قنصلية..."
            placeholderTextColor="#9CA3AF"
            textAlign="right"
          />
          <Ionicons name="search" size={20} color="#10B981" />
        </View>

        {/* Section Header */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>الخدمات المتاحة</Text>
          <Text style={styles.sectionSubtitle}>اختر الخدمة التي ترغب في التقديم عليها</Text>
        </View>

        <View style={styles.grid}>
          {sortedServices.map((service) => {
            const isActive = !!service.route;
            return (
              <TouchableOpacity 
                key={service.id} 
                style={[styles.card, !isActive && styles.disabledCard]}
                onPress={() => {
                  if (isActive) {
                    router.push(service.route as any);
                  }
                }}
                activeOpacity={isActive ? 0.7 : 1}
              >
                <View style={[styles.iconContainer, !isActive && styles.disabledIconContainer]}>
                  {renderIcon(service.icon, service.library, service.color, isActive)}
                </View>
                <Text style={[styles.cardTitle, !isActive && styles.disabledText]}>{service.title}</Text>
                <Text style={[styles.cardSubtitle, !isActive && styles.disabledText]}>{service.subtitle}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Support Card */}
        <TouchableOpacity 
          style={styles.supportCard}
          onPress={() => Linking.openURL('https://www.yemenembassy-sa.org/pages/%D8%AA%D9%88%D8%A7%D8%B5%D9%84-%D9%85%D8%B9%D9%86%D8%A7')}
        >
          <View style={styles.supportLeft}>
            <Ionicons name="chevron-back" size={20} color="#10B981" />
          </View>
          
          <View style={styles.supportContent}>
            <Text style={styles.supportTitle}>هل تحتاج إلى مساعدة؟</Text>
            <Text style={styles.supportSubtitle}>تواصل مع السفارة</Text>
          </View>

          <View style={styles.supportIconContainer}>
            <MaterialCommunityIcons name="headset" size={24} color="#fff" />
          </View>
        </TouchableOpacity>
      </ScrollView>

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginTop: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#1F2937',
    marginRight: 10,
  },
  sectionHeader: {
    marginTop: 30,
    marginBottom: 20,
    alignItems: 'flex-end',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  disabledCard: {
    backgroundColor: '#F3F4F6',
    shadowOpacity: 0,
    elevation: 0,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 15,
    backgroundColor: '#D1FAE5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  disabledIconContainer: {
    backgroundColor: '#E5E7EB',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 6,
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
  },
  disabledText: {
    color: '#9CA3AF',
  },
  supportCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderRadius: 20,
    padding: 16,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  supportIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 15,
  },
  supportContent: {
    flex: 1,
    alignItems: 'flex-end',
  },
  supportTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  supportSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  supportLeft: {
    width: 30,
    alignItems: 'center',
  },
});
