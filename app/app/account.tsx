import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Platform, Modal, TextInput, KeyboardAvoidingView, TouchableWithoutFeedback, Keyboard } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { authService, User } from '../src/services/auth';
import { StatusBar } from 'expo-status-bar';
import { BottomNav } from '../components/mycomponent/BottomNav';

export default function AccountScreen() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditProfileVisible, setIsEditProfileVisible] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const isAuth = await authService.isAuthenticated();
    
    if (!isAuth) {
      router.replace('/signin');
      return;
    }

    const currentUser = await authService.getCurrentUser();
    setUser(currentUser);
    setLoading(false);
  };

  const handleSignOut = () => {
    if (Platform.OS === 'web') {
      const confirmSignOut = window.confirm('هل أنت متأكد من تسجيل الخروج؟');
      if (confirmSignOut) {
        performSignOut();
      }
    } else {
      Alert.alert(
        'تسجيل الخروج',
        'هل أنت متأكد من تسجيل الخروج؟',
        [
          { text: 'إلغاء', style: 'cancel' },
          {
            text: 'تسجيل الخروج',
            style: 'destructive',
            onPress: performSignOut,
          },
        ]
      );
    }
  };

  const performSignOut = async () => {
    await authService.signOut();
    router.replace('/signin');
  };

  const getCountryFlag = () => {
    if (user?.country === 'saudi') return '🇸🇦';
    if (user?.country === 'yemen') return '🇾🇪';
    return '🌍';
  };

  const getCountryName = () => {
    if (user?.country === 'saudi') return 'المملكة العربية السعودية';
    if (user?.country === 'yemen') return 'الجمهورية اليمنية';
    return 'غير محدد';
  };


  const handleUpdateProfile = async (name: string, phone: string) => {
    if (!user) return;

    try {
      setLoading(true);
      const result = await authService.updateProfile(user.id, { name, phone });

      if (result.success && result.user) {
        setUser(result.user);
        setIsEditProfileVisible(false);
        Alert.alert('نجاح', 'تم تحديث الملف الشخصي بنجاح');
      } else {
        Alert.alert('خطأ', result.error || 'فشل تحديث الملف الشخصي');
      }
    } catch (error) {
      Alert.alert('خطأ', 'حدث خطأ غير متوقع');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#10B981" />
      </View>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-forward" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>حسابي</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={48} color="#10B981" />
            </View>
            <View style={styles.countryBadge}>
              <Text style={styles.countryFlag}>{getCountryFlag()}</Text>
            </View>
          </View>
          
          <Text style={styles.userName}>{user.name}</Text>
          <Text style={styles.userPhone}>{user.phone}</Text>
          <Text style={styles.userCountry}>{getCountryName()}</Text>
        </View>

        {/* Account Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>معلومات الحساب</Text>
          
          <View style={styles.infoCard}>
            <View style={styles.infoItem}>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>الاسم الكامل</Text>
                <Text style={styles.infoValue}>{user.name}</Text>
              </View>
              <View style={styles.infoIcon}>
                <Ionicons name="person-outline" size={24} color="#10B981" />
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoItem}>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>رقم الهاتف</Text>
                <Text style={styles.infoValue}>{user.phone}</Text>
              </View>
              <View style={styles.infoIcon}>
                <Ionicons name="call-outline" size={24} color="#10B981" />
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoItem}>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>الدولة</Text>
                <Text style={styles.infoValue}>{getCountryName()}</Text>
              </View>
              <View style={styles.infoIcon}>
                <Text style={styles.countryFlagLarge}>{getCountryFlag()}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoItem}>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>تاريخ التسجيل</Text>
                <Text style={styles.infoValue}>
                  {new Date(user.createdAt).toLocaleDateString('ar-SA', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </Text>
              </View>
              <View style={styles.infoIcon}>
                <Ionicons name="calendar-outline" size={24} color="#10B981" />
              </View>
            </View>
          </View>
        </View>

        {/* My Activities */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>نشاطاتي</Text>
          
          <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/ads/my-ads')}>
            <Ionicons name="chevron-back" size={20} color="#9CA3AF" />
            <Text style={styles.actionText}>إعلاناتي</Text>
            <View style={styles.actionIcon}>
              <Ionicons name="megaphone-outline" size={24} color="#10B981" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/shein/souq-almalah/my-orders')}>
            <Ionicons name="chevron-back" size={20} color="#9CA3AF" />
            <Text style={styles.actionText}>طلباتي في سوق الملح</Text>
            <View style={styles.actionIcon}>
              <Ionicons name="cart-outline" size={24} color="#F59E0B" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/shein/sandryla/my-orders')}>
            <Ionicons name="chevron-back" size={20} color="#9CA3AF" />
            <Text style={styles.actionText}>طلباتي من شي ان</Text>
            <View style={styles.actionIcon}>
              <Ionicons name="bag-handle-outline" size={24} color="#EC4899" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>الإعدادات</Text>
          
          <TouchableOpacity style={styles.actionButton} onPress={() => setIsEditProfileVisible(true)}>
            <Ionicons name="chevron-back" size={20} color="#9CA3AF" />
            <Text style={styles.actionText}>تعديل الملف الشخصي</Text>
            <View style={styles.actionIcon}>
              <Ionicons name="create-outline" size={24} color="#10B981" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="chevron-back" size={20} color="#9CA3AF" />
            <Text style={styles.actionText}>الإشعارات</Text>
            <View style={styles.actionIcon}>
              <Ionicons name="notifications-outline" size={24} color="#10B981" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="chevron-back" size={20} color="#9CA3AF" />
            <Text style={styles.actionText}>الخصوصية والأمان</Text>
            <View style={styles.actionIcon}>
              <Ionicons name="shield-checkmark-outline" size={24} color="#10B981" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="chevron-back" size={20} color="#9CA3AF" />
            <Text style={styles.actionText}>المساعدة والدعم</Text>
            <View style={styles.actionIcon}>
              <Ionicons name="help-circle-outline" size={24} color="#10B981" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Sign Out Button */}
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <Ionicons name="log-out-outline" size={24} color="#EF4444" />
          <Text style={styles.signOutText}>تسجيل الخروج</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal
        visible={isEditProfileVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsEditProfileVisible(false)}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
               <View style={styles.modalHeader}>
                <TouchableOpacity onPress={() => setIsEditProfileVisible(false)}>
                  <Ionicons name="close" size={24} color="#6B7280" />
                </TouchableOpacity>
                <Text style={styles.modalTitle}>تعديل الملف الشخصي</Text>
                <View style={{ width: 24 }} />
              </View>

              <EditProfileForm 
                  user={user} 
                  onSubmit={(name, phone) => {
                    handleUpdateProfile(name, phone);
                  }} 
              />
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      <BottomNav />
    </View>
  );
}

const EditProfileForm = ({ user, onSubmit }: { user: User, onSubmit: (name: string, phone: string) => void }) => {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [otp, setOtp] = useState('');
  const [verifyMode, setVerifyMode] = useState(false);
  const [loading, setLoading] = useState(false);

  const validatePhone = (phone: string) => {
    const cleaned = phone.replace(/\D/g, '');
    
    // Saudi: Starts with 05 (10 digits) or 5 (9 digits)
    const isSaudi = /^(05\d{8}|5\d{8})$/.test(cleaned);
    
    // Yemeni: Starts with 07 (10 digits) or 7 (9 digits)
    const isYemeni = /^(07\d{8}|7\d{8})$/.test(cleaned);
    
    return isSaudi || isYemeni;
  };

  const handleSave = async () => {
    // If phone number hasn't changed, just update the name
    if (phone === user.phone) {
      onSubmit(name, phone);
      return;
    }

    // Validate phone number format
    if (!validatePhone(phone)) {
      Alert.alert('خطأ', 'رقم الهاتف غير صحيح.\nيجب أن يتكون من 9 أو 10 أرقام ويبدأ بـ:\n- 05 أو 5 (للسعودية)\n- 7 أو 07 (لليمن)');
      return;
    }

    // If phone changed, we need to verify it first
    if (!verifyMode) {
      setLoading(true);
      const result = await authService.sendOTP(phone);
      setLoading(false);
      
      if (result.success) {
        setVerifyMode(true);
        Alert.alert('رمز التحقق', 'تم إرسال رمز التحقق إلى رقم هاتفك الجديد');
      } else {
        Alert.alert('خطأ', result.error || 'فشل إرسال رمز التحقق');
      }
      return;
    }

    // Verify OTP
    setLoading(true);
    const verifyResult = await authService.verifyOTP(phone, otp);
    setLoading(false);

    if (verifyResult.success) {
      onSubmit(name, phone);
    } else {
      Alert.alert('خطأ', verifyResult.error || 'رمز التحقق غير صحيح');
    }
  };

  return (
    <View style={styles.formContainer}>
      {!verifyMode ? (
        <>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>الاسم الكامل</Text>
        <TextInput
          style={[styles.input, styles.disabledInput]}
          value={name}
          editable={false}
          placeholder="أدخل اسمك الكامل"
          textAlign="right"
        />
      </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>رقم الهاتف</Text>
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              placeholder="أدخل رقم هاتفك"
              keyboardType="phone-pad"
              textAlign="right"
            />
          </View>
        </>
      ) : (
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>رمز التحقق</Text>
          <Text style={styles.helperText}>تم إرسال رمز التحقق إلى {phone}</Text>
          <TextInput
            style={styles.input}
            value={otp}
            onChangeText={setOtp}
            placeholder="أدخل رمز التحقق"
            keyboardType="number-pad"
            textAlign="right"
            maxLength={6}
          />
        </View>
      )}

      <TouchableOpacity 
        style={[styles.saveButton, loading && styles.disabledButton]}
        onPress={handleSave}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.saveButtonText}>
            {verifyMode ? 'تحقق وحفظ' : (phone !== user.phone ? 'إرسال رمز التحقق' : 'حفظ التغييرات')}
          </Text>
        )}
      </TouchableOpacity>
      
      {verifyMode && (
        <TouchableOpacity 
          style={styles.cancelButton}
          onPress={() => setVerifyMode(false)}
        >
          <Text style={styles.cancelButtonText}>إلغاء / تغيير الرقم</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },
  scrollView: {
    flex: 1,
  },
  profileCard: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 24,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#D1FAE5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  countryBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#F9FAFB',
  },
  countryFlag: {
    fontSize: 20,
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  userPhone: {
    fontSize: 15,
    color: '#6B7280',
    marginBottom: 4,
  },
  userCountry: {
    fontSize: 13,
    color: '#10B981',
    fontWeight: '600',
  },
  section: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
    textAlign: 'right',
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  infoIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#D1FAE5',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  infoContent: {
    flex: 1,
    alignItems: 'flex-end',
  },
  infoLabel: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
  },
  countryFlagLarge: {
    fontSize: 24,
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#D1FAE5',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  actionText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'right',
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  signOutText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#EF4444',
    marginRight: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    minHeight: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  formContainer: {
    flex: 1,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    color: '#1F2937',
    textAlign: 'right',
  },
  disabledInput: {
    backgroundColor: '#E5E7EB',
    color: '#6B7280',
  },
  saveButton: {
    backgroundColor: '#10B981',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  disabledButton: {
    opacity: 0.7,
  },
  helperText: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
    textAlign: 'right',
  },
  cancelButton: {
    padding: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  cancelButtonText: {
    color: '#EF4444',
    fontSize: 14,
  },
});
