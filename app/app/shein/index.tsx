import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  SafeAreaView, 
  Dimensions 
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { BottomNav } from '../../components/mycomponent/BottomNav';
import { StatusBar } from 'expo-status-bar';

const { width } = Dimensions.get('window');

// Hero images from assets
const buyMeImg = require('../../assets/shein_buy_me.png');
const discountImg = require('../../assets/shein_discount.png');

export default function SheinPortalPage() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={{ height: 40 }} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerIcon}>
          <Ionicons name="help-circle-outline" size={28} color="#1F2937" />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>شي إن برو</Text>
        
        <TouchableOpacity style={styles.headerIcon}>
          <MaterialCommunityIcons name="translate" size={26} color="#1F2937" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Welcome Section */}
        <View style={styles.welcomeSection}>
          <Text style={styles.mainTitle}>أهلاً بك في خدمتك المفضلة</Text>
          <Text style={styles.subTitle}>
            اختر الخدمة التي تناسب احتياجاتك للتسوق من شي إن في المملكة
          </Text>
        </View>

        {/* Card 1: Buy For Me */}
        <TouchableOpacity 
          style={styles.serviceCard}
          onPress={() => router.push('/shein/buy-me')}
          activeOpacity={0.9}
        >
          <View style={styles.cardImageContainer}>
            <Image 
              source={buyMeImg} 
              style={styles.cardImage}
            />
            <View style={styles.floatingIconContainer}>
               <MaterialCommunityIcons name="shopping" size={24} color="#fff" />
            </View>
          </View>
          <View style={styles.cardFooter}>
            <Text style={styles.cardTitle}>خدمة اشتري لي</Text>
            <Text style={styles.cardDescription}>
              شارك سلة شي إن الخاصة بك وسنقوم بالشراء والتوصيل نيابة عنك بكل سهولة
            </Text>
            <View style={styles.cardActionRow}>
              <View style={styles.orderButton}>
                <Text style={styles.orderButtonText}>ابدأ الطلب</Text>
              </View>
              <Text style={styles.statusTextGreen}>وسيط معتمد وموثوق</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Card 2: Discounted Shein Products */}
        <TouchableOpacity 
          style={styles.serviceCard}
          onPress={() => router.push('/shein/sandryla')}
          activeOpacity={0.9}
        >
          <View style={styles.cardImageContainer}>
            <Image 
              source={discountImg} 
              style={styles.cardImage}
            />
            <View style={styles.floatingIconContainer}>
               <MaterialCommunityIcons name="tag" size={24} color="#fff" />
            </View>
          </View>
          <View style={styles.cardFooter}>
            <Text style={styles.cardTitle}>منتجات شي إن المخفضة</Text>
            <Text style={styles.cardDescription}>
              تسوق منتجات شي إن الأصلية المعاد بيعها بأسعار مخفضة جداً تصل لـ 70%
            </Text>
            <View style={styles.cardActionRow}>
              <View style={[styles.orderButton, { backgroundColor: '#10B981' }]}>
                <Text style={styles.orderButtonText}>تصفح المتجر</Text>
              </View>
              <Text style={styles.statusTextGreen}>مستودعاتنا في الرياض</Text>
            </View>
          </View>
        </TouchableOpacity>

        <View style={styles.footerInfo}>
          <Text style={styles.footerText}>جميع الحقوق محفوظة لشي إن برو 2024</Text>
        </View>
        
        <View style={{ height: 120 }} />
      </ScrollView>

      <BottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 60,
    backgroundColor: '#fff',
  },
  headerIcon: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  scrollContent: {
    padding: 20,
  },
  welcomeSection: {
    alignItems: 'center',
    marginVertical: 24,
  },
  mainTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 12,
  },
  subTitle: {
    fontSize: 16,
    color: '#4B5563',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 10,
  },
  serviceCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    marginBottom: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  cardImageContainer: {
    height: 180,
    width: '100%',
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  floatingIconContainer: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  cardFooter: {
    padding: 20,
    alignItems: 'flex-end',
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'right',
    lineHeight: 20,
    marginBottom: 16,
  },
  cardActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  statusTextGreen: {
    fontSize: 13,
    color: '#10B981',
    fontWeight: '600',
  },
  orderButton: {
    backgroundColor: '#10B981',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 12,
  },
  orderButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  footerInfo: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  footerText: {
    fontSize: 12,
    color: '#9CA3AF',
  }
});
