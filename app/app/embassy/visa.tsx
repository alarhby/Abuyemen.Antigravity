
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, Linking } from 'react-native';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { BottomNav } from '../../components/mycomponent/BottomNav';
import { CustomHeader } from '../../components/mycomponent/CustomHeader';

const { width } = Dimensions.get('window');

export default function PassportServiceDetails() {
  const router = useRouter();

  const conditions = [
    'حصول المتقدم لطب التأشيرة على موافقة مسبقة من مصلحة الهجرة والجوازات اليمنية.',
    'الجواز الأصلي.',
    'صورة الجواز وصورة الإقامة.',
    'عدد 2 صورة شخصية 4×6 مقاس.',
    'تعبئة استمارة المخصصة للتأشيرات.',
  ];

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={{ height: 40 }} />
      
      <CustomHeader 
        path={['خدمة التاشيرات']}
      />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Service Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.heroRight}>
            <Text style={styles.heroTitle}>خدمة التاشيرات</Text>
            <Text style={styles.heroSubtitle}>هذه الخدمة مخصصة لطلب تاشيرة للاجانب الراغبين في زيارة الجمهورية اليمنية.</Text>
          </View>
          <View style={styles.heroIconContainer}>
            <MaterialCommunityIcons name="airplane" size={32} color="#006945" />
          </View>
        </View>

        {/* Conditions Section */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionHeaderRight}>
             <Text style={styles.sectionTitle}>شروط الخدمة</Text>
             <MaterialCommunityIcons name="format-list-checks" size={24} color="#006945" />
          </View>
        </View>

        {conditions.map((condition, index) => (
          <View key={index} style={styles.conditionCard}>
            <Text style={styles.conditionText}>{condition}</Text>
            <View style={styles.checkIcon}>
              <Ionicons name="checkmark-circle" size={22} color="#006945" />
            </View>
          </View>
        ))}

        {/* Warning Section */}
        <View style={styles.warningBox}>
          <View style={styles.warningHeader}>
            <Text style={styles.warningHeaderText}>تنبيه هـام</Text>
            <Ionicons name="alert-circle" size={20} color="#A73A00" />
          </View>
          
          <View style={styles.warningItem}>
            <Text style={styles.warningText}>في حالة طلب تأشيرة للخادمات أو المرافق الشخصي للكفيل يتقدم الكفيـــــــــــــــــل بطلب تأشيرة دخول لمكفولة بأسم القنصلية العامة اليمنية بجده / قسم التأشيرات مصدقة من الكفيل ومن الغرفة التجارية وفي حالة الكفالة الفـــردية يصدق من العمدة أو من مكان الكفيل ويكون الطلب بالصيغة الآتية:
أتقدم للقنصل العام للجمهورية اليمنية بجـــــــــده بطلب تأشـــــــــــــــــــــــيرة دخـــــــــــــــول للجمهورية اليمنية

لمكفولي/مكفولتي: ……………………………………… جنسيته: ………………………

يحمـــــــــــــــل جــــــــــــــواز …………………………..
رقم:…………………… وتاريخ:………………… وإقامة رقم ………………………………
وتاريخ:…………………………. لمكفـــــــــــــولي/ أو لمكفــــــــــــــــولتي لتكون برفقتي أو برفقة عائلتي وأتعهد بعودتهما معي بعد انتهاء التأشيرة الممنوحة لهما وتحت مسئوليتي أثناء تواجدهم باليمن .</Text>
          </View>
        </View>

        {/* Info Grid */}
        <View style={styles.infoGrid}>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>مدة المعالجة</Text>
            <Text style={styles.infoValue}>5-7 أيام</Text>
          </View>
          <View style={[styles.infoCard, styles.infoCardGreen]}>
            <Text style={styles.infoLabel}>الرسوم المقررة</Text>
            <Text style={[styles.infoValue, styles.infoValueGreen]}>350 ر.س</Text>
          </View>
        </View>

      </ScrollView>

      {/* Bottom Navigation */}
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
  heroSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 24,
    marginBottom: 24,
  },
  heroRight: {
    flex: 1,
    alignItems: 'flex-end',
    marginRight: 16,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#203044',
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 14,
    color: '#4D5D73',
    lineHeight: 20,
    textAlign: 'right',
  },
  heroIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: '#C9FFDF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  progressMainTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#203044',
    textAlign: 'right',
    marginBottom: 20,
  },
  progressStepsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepItem: {
    alignItems: 'center',
    width: 60,
  },
  stepDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EAF1FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  activeStep: {
    backgroundColor: '#006945',
  },
  completedStep: {
    backgroundColor: '#68788F',
  },
  stepText: {
    fontSize: 11,
    color: '#68788F',
  },
  activeStepText: {
    color: '#006945',
    fontWeight: 'bold',
  },
  progressLine: {
    flex: 1,
    height: 2,
    backgroundColor: '#EAF1FF',
    marginHorizontal: -5,
    marginTop: -20,
  },
  activeLine: {
    backgroundColor: '#006945',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 10,
  },
  sectionHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#203044',
    marginRight: 8,
  },
  conditionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 1,
  },
  conditionText: {
    flex: 1,
    fontSize: 14,
    color: '#203044',
    textAlign: 'right',
    marginRight: 12,
    lineHeight: 22,
  },
  checkIcon: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButton: {
    flexDirection: 'row',
    backgroundColor: '#006945',
    borderRadius: 15,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    marginBottom: 12,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  secondaryButton: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 15,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#C9FFDF',
    marginBottom: 24,
  },
  secondaryButtonText: {
    color: '#006945',
    fontSize: 15,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  infoGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  infoCard: {
    width: (width - 52) / 2,
    backgroundColor: '#EAF1FF',
    borderRadius: 15,
    padding: 16,
    alignItems: 'center',
  },
  infoCardGreen: {
    backgroundColor: '#E6FFF5',
    borderWidth: 1,
    borderColor: '#C9FFDF',
  },
  infoLabel: {
    fontSize: 12,
    color: '#4D5D73',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#203044',
  },
  infoValueGreen: {
    color: '#006945',
  },
  noteBox: {
    flexDirection: 'row',
    backgroundColor: '#FFF3E8',
    borderRadius: 15,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FFDCC3',
    alignItems: 'center',
  },
  noteText: {
    flex: 1,
    fontSize: 13,
    color: '#904D00',
    textAlign: 'right',
    marginRight: 12,
    lineHeight: 20,
  },
  warningBox: {
    backgroundColor: '#FFF3E8',
    borderRadius: 15,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#FFDCC3',
  },
  warningHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#FFDCC3',
    paddingBottom: 8,
  },
  warningHeaderText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#A73A00',
    marginRight: 8,
  },
  warningItem: {
    marginBottom: 8,
  },
  warningText: {
    fontSize: 13,
    color: '#904D00',
    textAlign: 'right',
    lineHeight: 20,
  },
});
