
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
    'حضور صاحب الشأن أو ولي الأمر.',
    'أصل وصورة الجواز.',
    'صورة الإقامة (أو آخر تمديد الزيارة من أبشر إذا كان زيارة).',
    'صورتين شمسيتين أمامية (5x5) حديثتين بخلفية بيضاء بدون نظارات وبدون غطاء للرأس.',
    'دفع الرسوم المقررة.',
  ];

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={{ height: 40 }} />
      
      <CustomHeader 
        path={['الخدمات القنصلية', 'خدمات الجوازات','إصدار/تبديل (تجديد) جواز']}
      />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Service Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.heroRight}>
            <Text style={styles.heroTitle}>إصدار/تبديل (تجديد) جواز</Text>
            <Text style={styles.heroSubtitle}>هذه الخدمة مخصصة للمواطنين اليمنيين المقيمين في المملكة العربية السعودية.</Text>
          </View>
          <View style={styles.heroIconContainer}>
            <MaterialCommunityIcons name="airplane" size={32} color="#10B981" />
          </View>
        </View>

        {/* Conditions Section */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionHeaderRight}>
             <Text style={styles.sectionTitle}>شروط الخدمة</Text>
             <MaterialCommunityIcons name="format-list-checks" size={24} color="#10B981" />
          </View>
        </View>

        {conditions.map((condition, index) => (
          <View key={index} style={styles.conditionCard}>
            <Text style={styles.conditionText}>{condition}</Text>
            <View style={styles.checkIcon}>
              <Ionicons name="checkmark-circle" size={22} color="#10B981" />
            </View>
          </View>
        ))}

        {/* Warning Section */}
        <View style={styles.warningBox}>
          <View style={styles.warningHeader}>
            <Text style={styles.warningHeaderText}>تنبيه هـام</Text>
            <Ionicons name="alert-circle" size={20} color="#B45309" />
          </View>
          
          <View style={styles.warningItem}>
            <Text style={styles.warningText}>• لمن يرغب كتابة أسمه بطريقة معينة باللغة الإنجليزية عليه كتابة ذلك في الاستمارة المخصصة وابلاغ الموظف المختص قبل التوقيع واجراء البصمة.</Text>
          </View>
          <View style={styles.warningItem}>
            <Text style={styles.warningText}>• لن تقبل اي صورة غير واضحه او قديمة او باهتة الالوان.</Text>
          </View>
          <View style={styles.warningItem}>
            <Text style={styles.warningText}>• لمن يستخدمون النظارات الطبية بشكل دائم بإمكانهم اخذ صوره مع النظارة.</Text>
          </View>
          <View style={styles.warningItem}>
            <Text style={styles.warningText}>• لن يتم قبول صور من يرتدون نظارات شمسية.</Text>
          </View>
        </View>

        {/* Action Buttons */}
        <TouchableOpacity 
          style={styles.primaryButton}
          onPress={() => Linking.openURL('https://www.yemenembassy-sa.org/pro/appointments.php')}
        >
          <Ionicons name="calendar-outline" size={20} color="#fff" />
          <Text style={styles.primaryButtonText}>حجز موعد</Text>
        </TouchableOpacity>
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
    backgroundColor: '#F9FAFB',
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
    color: '#1F2937',
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    textAlign: 'right',
  },
  heroIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: '#D1FAE5',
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
    color: '#1F2937',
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
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  activeStep: {
    backgroundColor: '#10B981',
  },
  completedStep: {
    backgroundColor: '#9CA3AF',
  },
  stepText: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  activeStepText: {
    color: '#10B981',
    fontWeight: 'bold',
  },
  progressLine: {
    flex: 1,
    height: 2,
    backgroundColor: '#F3F4F6',
    marginHorizontal: -5,
    marginTop: -20,
  },
  activeLine: {
    backgroundColor: '#10B981',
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
    color: '#1F2937',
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
    color: '#1F2937',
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
    backgroundColor: '#10B981',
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
    borderColor: '#D1FAE5',
    marginBottom: 24,
  },
  secondaryButtonText: {
    color: '#10B981',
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
    backgroundColor: '#F3F4F6',
    borderRadius: 15,
    padding: 16,
    alignItems: 'center',
  },
  infoCardGreen: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  infoLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  infoValueGreen: {
    color: '#10B981',
  },
  noteBox: {
    flexDirection: 'row',
    backgroundColor: '#FFFBEB',
    borderRadius: 15,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FEF3C7',
    alignItems: 'center',
  },
  noteText: {
    flex: 1,
    fontSize: 13,
    color: '#92400E',
    textAlign: 'right',
    marginRight: 12,
    lineHeight: 20,
  },
  warningBox: {
    backgroundColor: '#FFFBEB',
    borderRadius: 15,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  warningHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#FEF3C7',
    paddingBottom: 8,
  },
  warningHeaderText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#B45309',
    marginRight: 8,
  },
  warningItem: {
    marginBottom: 8,
  },
  warningText: {
    fontSize: 13,
    color: '#92400E',
    textAlign: 'right',
    lineHeight: 20,
  },
});
