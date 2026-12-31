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
      color: '#006945',
      route: '/embassy/passport-service',
    },
     {
      id: 'civil',
      title: 'الأحوال المدنية',
      subtitle: 'هوية وعائلة',
      icon: 'card-account-details',
      library: 'MaterialCommunityIcons',
      color: '#006945',
      route: '/embassy/civil-services',
    },
     {
      id: 'visa',
      title: 'التاشيرات',
      subtitle: 'تاشيرات الاجانب ',
      icon: 'globe-model',
      library: 'MaterialCommunityIcons',
      color: '#006945',
      route: '/embassy/visa',
    },
   
    {
      id: 'attachments',
      title: 'الملحقيات',
      subtitle: 'دليل التواصل المباشر',
      icon: 'account-tie',
      library: 'MaterialCommunityIcons',
      color: '#006945',
      route: '/embassy/consular-services',
    },
       {
      id: 'transit_permit',
      title: 'تصاريح المرور ',
      subtitle: 'مساعدة من تتقطع بهم السبل للعودة إلى البلاد',
      icon: 'hand-heart',
      library: 'MaterialCommunityIcons',
      color: '#006945',
      route: '/embassy/transit_permit',
    },
    {
      id: 'certification',
      title: 'التصديقات',
      subtitle: 'تصديق الوثائق ',
      icon: 'file-certificate',
      library: 'MaterialCommunityIcons',
      color: '#006945',
      route: '/embassy/certification',
    },
  ];

  // Sort services: Active routes first, then inactive ones
  const sortedServices = [...services].sort((a, b) => {
    if (a.route && !b.route) return -1;
    if (!a.route && b.route) return 1;
    return 0;
  });

  const renderIcon = (iconName: string, library: string, color: string, isActive: boolean) => {
    const finalColor = isActive ? color : '#68788F';
    if (library === 'MaterialCommunityIcons') {
      return <MaterialCommunityIcons name={iconName as any} size={32} color={finalColor} />;
    }
    return <Ionicons name={iconName as any} size={32} color={finalColor} />;
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={{ height: 40 }} />
      
      <CustomHeader 
        path={['الرئيسية', 'دليل الخدمات القنصلية']}
      />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Electronic Services Section */}
        <View style={styles.eServicesSection}>
          <View style={styles.eServicesHeader}>
            <Text style={styles.eServicesTitle}>الخدمات الإلكترونية</Text>
            <MaterialCommunityIcons name="laptop" size={24} color="#fff" />
          </View>
          
          <View style={styles.eServicesGrid}>
            {[
              { title: 'الاصدار الالي للجوازات', icon: 'passport', url: 'https://www.yemenembassy-sa.org/%D8%A7%D9%84%D8%A5%D8%B5%D8%AF%D8%A7%D8%B1-%D8%A7%D9%84%D8%A3%D9%84%D9%8A-%D9%84%D9%84%D8%AC%D9%88%D8%A7%D8%B2%D8%A7%D8%AA' },
              { title: 'الوكالات', icon: 'file-document-edit', url: 'https://www.yemenembassy-sa.org/pro/template.php?op=2' },
              { title: 'الاستعلام عن معاملة', icon: 'magnify', url: 'https://www.yemenembassy-sa.org/pro/check_service.php' },
              { title: 'حجز موعد', icon: 'calendar-clock', url: 'https://www.yemenembassy-sa.org/pro/appointments.php' },
              { title: 'طباعة موعد', icon: 'printer', url: 'https://www.yemenembassy-sa.org/pro/print_appointment.php' },
              { title: 'الغاء موعد', icon: 'calendar-remove', url: 'https://www.yemenembassy-sa.org/pages/%D8%A7%D9%84%D8%BA%D8%A7%D8%A1-%D9%85%D9%88%D8%B9%D8%AF' },
            ].map((item, index) => (
              <TouchableOpacity 
                key={index}
                style={styles.eServiceCard}
                onPress={() => Linking.openURL(item.url)}
              >
                <View style={styles.eServiceIconBox}>
                  <MaterialCommunityIcons name={item.icon as any} size={24} color="#006945" />
                </View>
                <Text style={styles.eServiceText}>{item.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Section Header */}
        {/* Services Guide Section */}
        <View style={[styles.eServicesSection, { marginTop: 24 }]}>
          <View style={styles.eServicesHeader}>
            <Text style={styles.eServicesTitle}>دليل الخدمات</Text>
            <MaterialCommunityIcons name="book-open-page-variant" size={24} color="#fff" />
          </View>
          
          <View style={[styles.grid, { backgroundColor: '#fff', padding: 12 }]}>
            {sortedServices.map((service) => {
              const isActive = !!service.route;
              return (
                <TouchableOpacity 
                  key={service.id} 
                  style={[styles.card, !isActive && styles.disabledCard, { width: '48%', marginBottom: 16 }]}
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
        </View>

        {/* Support Card */}
        <TouchableOpacity 
          style={styles.supportCard}
          onPress={() => Linking.openURL('https://www.yemenembassy-sa.org/pages/%D8%AA%D9%88%D8%A7%D8%B5%D9%84-%D9%85%D8%B9%D9%86%D8%A7')}
        >
          <View style={styles.supportLeft}>
            <Ionicons name="chevron-back" size={20} color="#006945" />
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
    backgroundColor: '#F4F6FF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  eServicesSection: {
    marginTop: 20,
    backgroundColor: '#006945',
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#006945',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  eServicesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    padding: 16,
    paddingBottom: 12,
  },
  eServicesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginRight: 8,
  },
  eServicesGrid: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 12,
    gap: 8,
  },
  eServiceCard: {
    width: '31%', // Fits 3 columns with 8px gap
    backgroundColor: '#F4F6FF',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#C9DEFF',
  },
  eServiceIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E6FFF5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  eServiceText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#203044',
    textAlign: 'center',
  },
  sectionHeader: {
    marginTop: 30,
    marginBottom: 20,
    alignItems: 'flex-end',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#203044',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#4D5D73',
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
    backgroundColor: '#EAF1FF',
    shadowOpacity: 0,
    elevation: 0,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 15,
    backgroundColor: '#C9FFDF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  disabledIconContainer: {
    backgroundColor: '#C9DEFF',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#203044',
    textAlign: 'center',
    marginBottom: 6,
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#68788F',
    textAlign: 'center',
  },
  disabledText: {
    color: '#68788F',
  },
  supportCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E6FFF5',
    borderRadius: 20,
    padding: 16,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#C9FFDF',
  },
  supportIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#006945',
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
    color: '#203044',
  },
  supportSubtitle: {
    fontSize: 13,
    color: '#4D5D73',
    marginTop: 2,
  },
  supportLeft: {
    width: 30,
    alignItems: 'center',
  },
});
