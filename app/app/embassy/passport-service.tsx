import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, Animated } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { CustomHeader } from '../../components/mycomponent/CustomHeader';
import { BottomNav } from '../../components/mycomponent/BottomNav';

const { width } = Dimensions.get('window');

export default function PassportServicesList() {
  const router = useRouter();

  const services = [
    {
      id: 'renew',
      title: 'إصدار/تبديل (تجديد)',
      subtitle: 'تقديم طلب تجديد الجواز المنتهي',
      icon: 'card-account-details-outline',
      color: '#059669',
      bgColor: '#D1FAE5',
      route: '/embassy/new-passport'
    },
    {
      id: 'newborn',
      title: 'إصدار جواز للمواليد (وثيقة جديدة)',
      subtitle: 'طلب إصدار جواز للمواليد الجدد',
      icon: 'baby-face-outline',
      color: '#10B981',
      bgColor: '#ECFDF5',
      route: '/embassy/new-passport-for-childe'
    },
    {
      id: 'lost',
      title: 'إجراءات فقدان جواز السفر',
      subtitle: 'الإبلاغ عن فقدان الجواز واستخراج بدل',
      icon: 'alert-circle-outline',
      color: '#DC2626',
      bgColor: '#FEF2F2',
      route: '/embassy/new-passport-for-lost'
    },
    {
      id: 'damaged',
      title: 'اصدار جواز بدل تالف',
      subtitle: 'طلب استبدال الجواز في حالة التلف',
      icon: 'file-remove-outline',
      color: '#EA580C',
      bgColor: '#FFF7ED',
      route: '/embassy/new-passport-for-damage'
    },
    {
      id: 'correction',
      title: 'تصحيح الوضع',
      subtitle: 'تعديل البيانات الأساسية وتصحيحها',
      icon: 'account-check-outline',
      color: '#7C3AED',
      bgColor: '#F5F3FF',
      route: '/embassy/new-passport-Legalization'
    },
    {
      id: 'profession',
      title: 'تعديل المهنة',
      subtitle: 'تحديث بيانات المهنة في جواز السفر',
      icon: 'briefcase-outline',
      color: '#9333EA',
      bgColor: '#FAF5FF',
      route: '/embassy/new-passport-Profession-Update'
    },
    {
      id: 'separate-children',
      title: 'فصل الابناء من جواز السفر',
      subtitle: 'استخراج جواز سفر مستقل للأبناء',
      icon: 'account-minus-outline',
      color: '#475569',
      bgColor: '#F8FAFC',
      route: '/embassy/new-passport-Child-Separation'
    },
  ];

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={{ height: 40 }} />
      
      <CustomHeader 
        path={['الرئيسية', 'الخدمات القنصلية', 'خدمات الجوازات']}
      />

      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.heroContent}>
            <Text style={styles.heroTitle}>خدمات الجوازات</Text>
            <Text style={styles.heroSubtitle}>
              بوابة إلكترونية لتسهيل إجراءات استخراج وتجديد جواز السفر اليمني بكفاءة وسرعة.
            </Text>
          </View>
          <View style={styles.heroIconBadge}>
             <MaterialCommunityIcons name="passport-biometric" size={40} color="#059669" />
          </View>
        </View>

       {/* Info Banner */}
        <View style={styles.infoBanner}>
          <Text style={styles.infoText}>اختر الخدمة المطلوبة للمتابعة</Text>
          <Ionicons name="information-circle-outline" size={18} color="#0284C7" />
        </View>

        {/* Services List */}
        <View style={styles.listContainer}>
          {services.map((service, index) => (
            <TouchableOpacity 
              key={service.id} 
              style={styles.serviceCard}
              activeOpacity={0.8}
              onPress={() => service.route ? router.push(service.route as any) : null}
            >
              <View style={styles.cardLeft}>
                <Ionicons name="chevron-back" size={18} color="#94A3B8" />
              </View>

              <View style={styles.cardCenter}>
                <Text style={styles.cardTitle}>{service.title}</Text>
                <Text style={styles.cardSubtitle} numberOfLines={1}>{service.subtitle}</Text>
              </View>

              <View style={[styles.iconBox, { backgroundColor: service.bgColor }]}>
                <MaterialCommunityIcons name={service.icon as any} size={26} color={service.color} />
              </View>
            </TouchableOpacity>
          ))}
        </View>
        <View style={{ height: 100 }} />
      </ScrollView>

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  heroSection: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    marginTop: 20,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 3,
  },
  heroContent: {
    flex: 1,
    paddingRight: 16,
    alignItems: 'flex-end',
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#0F172A',
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 20,
    textAlign: 'right',
  },
  heroIconBadge: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  infoBanner: {
    flexDirection: 'row',
    backgroundColor: '#F0F9FF',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E0F2FE',
  },
  infoText: {
    fontSize: 12,
    color: '#0369A1',
    fontWeight: '600',
    marginRight: 8,
  },
  listContainer: {
    gap: 12,
  },
  serviceCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 2,
  },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 14,
  },
  cardCenter: {
    flex: 1,
    alignItems: 'flex-end',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
  },
  cardLeft: {
    width: 32,
    alignItems: 'center',
  },
});
