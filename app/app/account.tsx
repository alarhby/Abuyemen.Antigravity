import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Platform, Modal, TextInput, TouchableWithoutFeedback, Keyboard, Animated, Dimensions, Image } from 'react-native';
import { KeyboardAvoidingWrapper } from '../components/mycomponent/KeyboardAvoidingWrapper';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { authService, User } from '../src/services/auth';
import { StatusBar } from 'expo-status-bar';
import { BottomNav } from '../components/mycomponent/BottomNav';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { classifiedAdsService } from '../src/services/classified-ads';

export default function AccountScreen() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditProfileVisible, setIsEditProfileVisible] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  
  // UI States
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error'; visible: boolean }>({ message: '', type: 'info', visible: false });
  const [actionSheetVisible, setActionSheetVisible] = useState(false);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'info') => {
    setToast({ message, type, visible: true });
    setTimeout(() => setToast(prev => ({ ...prev, visible: false })), 3000);
  };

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
      setActionSheetVisible(true);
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


  const handleUpdateProfile = async (updates: Partial<User>) => {
    if (!user) return;

    try {
      setLoading(true);
      const result = await authService.updateProfile(user.id, updates);

      if (result.success && result.user) {
        setUser(result.user);
        setIsEditProfileVisible(false);
        showToast('تم تحديث الملف الشخصي بنجاح', 'success');
      } else {
        showToast(result.error || 'فشل تحديث الملف الشخصي', 'error');
      }
    } catch (error) {
      showToast('حدث خطأ غير متوقع', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePickAvatar = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.3, // Compressing image for avatar upload
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setUploadingAvatar(true);
        const asset = result.assets[0];
        
        // Compress avatar explicitly using expo-image-manipulator
        // Resize it to 256x256 max since it's just an avatar
        const manipResult = await ImageManipulator.manipulateAsync(
          asset.uri,
          [{ resize: { width: 256 } }],
          { compress: 0.5, format: ImageManipulator.SaveFormat.JPEG }
        );
        
        const uploadedUrl = await classifiedAdsService.uploadImage({
          uri: manipResult.uri,
          name: asset.fileName || `avatar-${Date.now()}.jpg`,
          type: 'image/jpeg'
        });

        await handleUpdateProfile({ avatar: uploadedUrl });
      }
    } catch (error) {
      showToast('حدث خطأ أثناء تحميل الصورة', 'error');
    } finally {
      setUploadingAvatar(false);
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
      <View style={{ height: 40 }} />

      <View style={styles.header}>
        <View style={{ width: 40 }} />
        <Text style={styles.headerTitle}>حسابي</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1F2937" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <TouchableOpacity 
              style={styles.avatar} 
              onPress={handlePickAvatar}
              disabled={uploadingAvatar}
            >
              {user.avatar ? (
                <Image source={{ uri: user.avatar }} style={styles.avatarImage} />
              ) : (
                <Ionicons name="person" size={48} color="#10B981" />
              )}
              {uploadingAvatar && (
                <View style={[StyleSheet.absoluteFill, styles.avatarOverlay]}>
                  <ActivityIndicator size="small" color="#fff" />
                </View>
              )}
            </TouchableOpacity>
            <View style={styles.countryBadge}>
              <Text style={styles.countryFlag}>{getCountryFlag()}</Text>
            </View>
            <View style={styles.editBadge}>
              <Ionicons name="pencil" size={14} color="#fff" />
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
                <Text style={styles.infoLabel}>الجنس</Text>
                <Text style={styles.infoValue}>{user.gender === 'female' ? 'أنثى' : user.gender === 'male' ? 'ذكر' : 'غير محدد'}</Text>
              </View>
              <View style={styles.infoIcon}>
                <Ionicons name={user.gender === 'female' ? "woman-outline" : "man-outline"} size={24} color="#10B981" />
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoItem}>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>تاريخ الميلاد</Text>
                <Text style={styles.infoValue}>{user.birthDate || 'غير محدد'}</Text>
              </View>
              <View style={styles.infoIcon}>
                <Ionicons name="calendar-number-outline" size={24} color="#10B981" />
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoItem}>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>العمر</Text>
                <Text style={styles.infoValue}>{user.age ? `${user.age} سنة` : 'غير محدد'}</Text>
              </View>
              <View style={styles.infoIcon}>
                <Ionicons name="time-outline" size={24} color="#10B981" />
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
            <KeyboardAvoidingWrapper children={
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
                    onSubmit={(updates) => {
                      handleUpdateProfile(updates);
                    }} 
                />
              </View>
            }/>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Confirmation Action Sheet */}
      <ActionSheet 
        visible={actionSheetVisible} 
        title="هل أنت متأكد من تسجيل الخروج؟"
        onClose={() => setActionSheetVisible(false)}
        actions={[
          { text: 'تسجيل الخروج', type: 'destructive', onPress: () => { setActionSheetVisible(false); performSignOut(); } }
        ]}
      />

      {/* Main Toast */}
      {toast.visible && !isEditProfileVisible && (
        <Toast message={toast.message} type={toast.type} onHide={() => setToast(prev => ({ ...prev, visible: false }))} />
      )}

      <BottomNav />
    </View>
  );
}

// Internal Edit Profile Form with its own Toast handling
const EditProfileForm = ({ user, onSubmit }: { user: User, onSubmit: (updates: Partial<User>) => void }) => {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [gender, setGender] = useState<'male' | 'female'>(user.gender || 'male');
  const [birthDate, setBirthDate] = useState(user.birthDate || '');
  const [age, setAge] = useState(user.age?.toString() || '');
  const [otp, setOtp] = useState('');
  const [verifyMode, setVerifyMode] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Local toast for modal
  const [localToast, setLocalToast] = useState<{ message: string; type: 'success' | 'info' | 'error'; visible: boolean }>({ message: '', type: 'info', visible: false });

  const showLocalToast = (message: string, type: 'success' | 'info' | 'error' = 'info') => {
    setLocalToast({ message, type, visible: true });
    setTimeout(() => setLocalToast(prev => ({ ...prev, visible: false })), 3000);
  };

  const validatePhone = (phone: string) => {
    const cleaned = phone.replace(/\D/g, '');
    const isSaudi = /^(05\d{8}|5\d{8})$/.test(cleaned);
    const isYemeni = /^(07\d{8}|7\d{8})$/.test(cleaned);
    return isSaudi || isYemeni;
  };

  const handleSave = async () => {
    const updates: Partial<User> = {
      name,
      phone,
      gender,
      birthDate,
      age: age ? parseInt(age) : undefined,
    };

    if (phone === user.phone) {
      onSubmit(updates);
      return;
    }

    if (!validatePhone(phone)) {
      showLocalToast('رقم الهاتف غير صحيح. يجب أن يبدأ بـ 05 أو 7', 'error');
      return;
    }

    if (!verifyMode) {
      setLoading(true);
      const result = await authService.sendOTP(phone);
      setLoading(false);
      
      if (result.success) {
        setVerifyMode(true);
        showLocalToast('تم إرسال رمز التحقق إلى رقم هاتفك الجديد', 'success');
      } else {
        showLocalToast(result.error || 'فشل إرسال رمز التحقق', 'error');
      }
      return;
    }

    setLoading(true);
    const verifyResult = await authService.verifyOTP(phone, otp);
    setLoading(false);

    if (verifyResult.success) {
      onSubmit(updates);
    } else {
      showLocalToast(verifyResult.error || 'رمز التحقق غير صحيح', 'error');
    }
  };

  return (
    <View style={styles.formContainer}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
        {!verifyMode ? (
          <>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>الاسم الكامل</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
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

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>الجنس</Text>
              <View style={styles.genderContainer}>
                <TouchableOpacity 
                  style={[styles.genderButton, gender === 'male' && styles.genderButtonActive]}
                  onPress={() => setGender('male')}
                >
                  <Text style={[styles.genderButtonText, gender === 'male' && styles.genderButtonTextActive]}>ذكر</Text>
                  <Ionicons name="man-outline" size={20} color={gender === 'male' ? '#10B981' : '#6B7280'} />
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.genderButton, gender === 'female' && styles.genderButtonActive]}
                  onPress={() => setGender('female')}
                >
                  <Text style={[styles.genderButtonText, gender === 'female' && styles.genderButtonTextActive]}>أنثى</Text>
                  <Ionicons name="woman-outline" size={20} color={gender === 'female' ? '#10B981' : '#6B7280'} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>تاريخ الميلاد</Text>
              <TextInput
                style={styles.input}
                value={birthDate}
                onChangeText={setBirthDate}
                placeholder="DD/MM/YYYY"
                textAlign="right"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>العمر</Text>
              <TextInput
                style={styles.input}
                value={age}
                onChangeText={setAge}
                placeholder="مثال: 25"
                keyboardType="number-pad"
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
      </ScrollView>

      {/* Local Toast inside Modal */}
      {localToast.visible && (
        <Toast message={localToast.message} type={localToast.type} onHide={() => setLocalToast(prev => ({ ...prev, visible: false }))} />
      )}
    </View>
  );
};

/* --- Reusable Components --- */

const Toast = ({ message, type, onHide }: { message: string, type: 'success' | 'info' | 'error', onHide: () => void }) => {
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(100)); // Start from bottom

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        damping: 15
      })
    ]).start();
  }, []);

  const getBackgroundColor = () => {
    switch (type) {
      case 'success': return '#10B981';
      case 'error': return '#EF4444';
      default: return '#3B82F6';
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'success': return 'checkmark-circle';
      case 'error': return 'alert-circle';
      default: return 'information-circle';
    }
  };

  return (
    <Animated.View style={[
      styles.toastContainer, 
      { backgroundColor: getBackgroundColor(), opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
    ]}>
      <Ionicons name={getIcon()} size={24} color="#fff" />
      <Text style={styles.toastText}>{message}</Text>
    </Animated.View>
  );
};

const ActionSheet = ({ visible, title, actions, onClose }: { visible: boolean, title: string, actions: { text: string, type?: 'default' | 'destructive', onPress: () => void }[], onClose: () => void }) => {
  return (
    <Modal
      transparent
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.actionSheetOverlay}>
          <TouchableWithoutFeedback>
            <View style={styles.actionSheetContent}>
              <Text style={styles.actionSheetTitle}>{title}</Text>
              
              {actions.map((action, index) => (
                <TouchableOpacity 
                  key={index} 
                  style={[styles.actionSheetButton, index === actions.length - 1 && styles.actionSheetButtonLast]} 
                  onPress={action.onPress}
                >
                  <Text style={[
                    styles.actionSheetButtonText, 
                    action.type === 'destructive' && styles.actionSheetDestructiveText
                  ]}>
                    {action.text}
                  </Text>
                </TouchableOpacity>
              ))}

              <View style={styles.actionSheetDivider} />

              <TouchableOpacity style={styles.actionSheetCancelButton} onPress={onClose}>
                <Text style={styles.actionSheetCancelText}>إلغاء</Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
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
    flexDirection: 'row-reverse',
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
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 50,
  },
  avatarOverlay: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 50,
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
  editBadge: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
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
    flexDirection: 'row-reverse',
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
    //alignItems: 'flex-end',
    paddingLeft: 12,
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
    flexDirection: 'row-reverse',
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
    //textAlign: 'right',
    paddingLeft: 12,
  },
  signOutButton: {
    flexDirection: 'row-reverse',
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
    marginLeft: 8,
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
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row-reverse',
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
    textAlign: 'right',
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
  genderContainer: {
    flexDirection: 'row-reverse',
    gap: 12,
  },
  genderButton: {
    flex: 1,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingVertical: 12,
  },
  genderButtonActive: {
    borderColor: '#10B981',
    backgroundColor: '#ECFDF5',
  },
  genderButtonText: {
    fontSize: 15,
    color: '#6B7280',
    fontWeight: '500',
  },
  genderButtonTextActive: {
    color: '#10B981',
    fontWeight: 'bold',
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
  
  // Toast Styles
  toastContainer: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    zIndex: 9999,
  },
  toastText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },

  // Action Sheet Styles
  actionSheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  actionSheetContent: {
    backgroundColor: '#F3F4F6', // iOS style background
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
    paddingBottom: 40,
  },
  actionSheetTitle: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 16,
    fontWeight: '500',
  },
  actionSheetButton: {
    backgroundColor: '#fff',
    padding: 18,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  actionSheetButtonLast: {
    borderBottomWidth: 0,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  actionSheetButtonText: {
    fontSize: 18,
    color: '#007AFF', // iOS Blue
    fontWeight: '400',
  },
  actionSheetDestructiveText: {
    color: '#EF4444',
    fontWeight: '600',
  },
  actionSheetDivider: {
    height: 8,
  },
  actionSheetCancelButton: {
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionSheetCancelText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#007AFF',
  },
});
