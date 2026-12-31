import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Linking, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { BottomNav } from '../../components/mycomponent/BottomNav';

export default function AboutScreen() {
  const router = useRouter();

  const handleOpenWeb = async () => {
    const url = 'https://abuyemen.com/news/';
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        console.error("Don't know how to open URI: " + url);
      }
    } catch (error) {
      console.error("An error occurred opening the link: ", error);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={{ height: Platform.OS === 'ios' ? 44 : 32 }} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-forward" size={24} color="#203044" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>عن التطبيق</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Brand Card with Glassmorphism  shadow */}
        <View style={styles.brandCard}>
          <View style={styles.logoOuterCircle}>
            <View style={styles.logoInnerCircle}>
              <Image
                source={require('../../src/images/abuyemen-png.png')}
                style={styles.brandImage}
                resizeMode="contain"
              />
            </View>
          </View>

          <Text style={styles.appName}>منصة سُهيل للأخبار</Text>
          <Text style={styles.appSubtitle}>نجلب لك الأخبار من مصادر موثوقة وبدون اعلانات</Text>
          <View style={styles.versionBadge}>
            <Text style={styles.versionText}>Suhail • الإصدار 1.0.7</Text>
          </View>
        </View>

        {/* Purpose Section */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="compass-outline" size={22} color="#006945" />
            <Text style={styles.sectionTitle}>الغرض من النظام الإخباري</Text>
          </View>

          <Text style={styles.sectionBody}>
            أُنشئ هذا القسم الإخباري الخاص بمنصة سُهيل (Suhail) لتقديم تغطية إخبارية شاملة ومباشرة على مدار الساعة، تلبي رغبة القارئ العربي واليمني في متابعة الأحداث الجارية فور وقوعها.
          </Text>
          <Text style={styles.sectionBody}>
            نسعى جاهدين لجمع وتصنيف المقالات الإخبارية من أهم المصادر الرسمية والموثوقة وعرضها بأسلوب ذكي ومنسق، لتوفير وقت البحث وتيسير قراءة المستجدات من خلال تجربة مستخدم سلسة وعصرية تحاكي أحدث المعايير العالمية.
          </Text>
        </View>

        {/* Features Row */}
        <View style={styles.featuresContainer}>
          <View style={styles.featureItem}>
            <View style={styles.featureIconBox}>
              <Ionicons name="flash-outline" size={20} color="#006945" />
            </View>
            <Text style={styles.featureTitle}>أخبار عاجلة</Text>
            {/*  <Text style={styles.featureDesc}>إشعارات لحظية للأحداث الطارئة</Text>*/}
          </View>

          <View style={styles.featureItem}>
            <View style={styles.featureIconBox}>
              <Ionicons name="flash-off-outline" size={20} color="#006945" />
            </View>
            <Text style={styles.featureTitle}>بدون إعلانات</Text>
            {/*<Text style={styles.featureDesc}>تصفح الاخبار بدون إعلانات</Text>*/}
          </View>

          <View style={styles.featureItem}>
            <View style={styles.featureIconBox}>
              <Ionicons name="shield-checkmark-outline" size={20} color="#006945" />
            </View>
            <Text style={styles.featureTitle}>مصادر موثوقة</Text>
            {/*<Text style={styles.featureDesc}>فلترة الأخبار والتحقق من مصداقيتها</Text>*/}
          </View>
        </View>

        {/* Web Link Card */}
        <View style={styles.webCard}>
          <Ionicons name="globe-outline" size={36} color="#006945" style={{ marginBottom: 12 }} />
          <Text style={styles.webTitle}>تصفح موقعنا الرسمي</Text>
          <Text style={styles.webDesc}>
            يمكنك أيضاً متابعة كافة التحليلات والتقارير الإخبارية الكاملة والمزيد من الخدمات الحصرية مباشرة عبر الويب.
          </Text>

          <TouchableOpacity
            style={styles.webButton}
            onPress={handleOpenWeb}
            activeOpacity={0.8}
          >
            <Ionicons name="open-outline" size={18} color="#fff" style={{ marginLeft: 8 }} />
            <Text style={styles.webButtonText}>زيارة الموقع الرسمي</Text>
          </TouchableOpacity>
        </View>

        {/* Footer Brand Info */}
        <View style={styles.footerBrandContainer}>
          <Image
            source={require('../../assets/icon.png')}
            style={styles.miniIcon}
            resizeMode="contain"
          />
          <Text style={styles.footerCopyright}>جميع الحقوق محفوظة © منصة سُهيل Suhail ٢٠٢٦</Text>
        </View>
      </ScrollView>

      {/* Bottom Nav Capsule */}
      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6FF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#EAF1FF',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EAF1FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#203044',
    textAlign: 'center',
  },
  placeholder: {
    width: 36,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 110, // Safe padding for BottomNavNews
  },
  brandCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    paddingVertical: 32,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#EAF1FF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  logoOuterCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#E6FFF5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  logoInnerCircle: {
    width: 94,
    height: 94,
    borderRadius: 47,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(16, 185, 129, 0.2)',
    overflow: 'hidden',
  },
  brandImage: {
    width: 80,
    height: 80,
  },
  appName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#203044',
    marginBottom: 6,
    textAlign: 'center',
  },
  appSubtitle: {
    fontSize: 13,
    color: '#006945',
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  versionBadge: {
    backgroundColor: '#EAF1FF',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C9DEFF',
  },
  versionText: {
    fontSize: 11,
    color: '#4D5D73',
    fontWeight: 'bold',
  },
  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#EAF1FF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 6,
    elevation: 1,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#203044',
    textAlign:'center'
  },
  sectionBody: {
    fontSize: 14,
    color: '#4D5D73',
    lineHeight: 24,
    //textAlign: 'right',
    marginBottom: 10,
  },
  featuresContainer: {
    flexDirection: 'row-reverse',
    gap: 12,
    marginBottom: 16,
  },
  featureItem: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EAF1FF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 6,
    elevation: 1,
  },
  featureIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#E6FFF5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#203044',
    marginBottom: 4,
    textAlign: 'center',
  },
  featureDesc: {
    fontSize: 11,
    color: '#4D5D73',
    textAlign: 'center',
    lineHeight: 16,
  },
  webCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#EAF1FF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  webTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#203044',
    marginBottom: 6,
    textAlign: 'center',
  },
  webDesc: {
    fontSize: 13,
    color: '#4D5D73',
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 18,
    paddingHorizontal: 10,
  },
  webButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#006945',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 14,
    shadowColor: '#006945',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  webButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  footerBrandContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
  },
  miniIcon: {
    width: 28,
    height: 28,
    opacity: 0.8,
  },
  footerCopyright: {
    fontSize: 11,
    color: '#68788F',
    textAlign: 'center',
  },
});
