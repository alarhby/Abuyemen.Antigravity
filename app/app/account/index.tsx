import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Platform, Modal, TextInput, TouchableWithoutFeedback, Keyboard, Animated, Dimensions, Image } from 'react-native';
import { KeyboardAvoidingWrapper } from '../../components/mycomponent/KeyboardAvoidingWrapper';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { authService, User } from '../../src/services/auth';
import { StatusBar } from 'expo-status-bar';
import { BottomNav } from '../../components/mycomponent/BottomNav';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { classifiedAdsService } from '../../src/services/classified-ads';

export default function AccountScreen() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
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
        <ActivityIndicator size="large" color="#006945" />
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
          <Ionicons name="arrow-back" size={24} color="#203044" />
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
                <Ionicons name="person" size={48} color="#006945" />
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
                <Ionicons name="person-outline" size={24} color="#006945" />
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoItem}>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>رقم الهاتف</Text>
                <Text style={styles.infoValue}>{user.phone}</Text>
              </View>
              <View style={styles.infoIcon}>
                <Ionicons name="call-outline" size={24} color="#006945" />
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoItem}>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>الجنس</Text>
                <Text style={styles.infoValue}>{user.gender === 'female' ? 'أنثى' : user.gender === 'male' ? 'ذكر' : 'غير محدد'}</Text>
              </View>
              <View style={styles.infoIcon}>
                <Ionicons name={user.gender === 'female' ? "woman-outline" : "man-outline"} size={24} color="#006945" />
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoItem}>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>تاريخ الميلاد</Text>
                <Text style={styles.infoValue}>{user.birthDate || 'غير محدد'}</Text>
              </View>
              <View style={styles.infoIcon}>
                <Ionicons name="calendar-number-outline" size={24} color="#006945" />
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoItem}>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>العمر</Text>
                <Text style={styles.infoValue}>{user.age ? `${user.age} سنة` : 'غير محدد'}</Text>
              </View>
              <View style={styles.infoIcon}>
                <Ionicons name="time-outline" size={24} color="#006945" />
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
                <Ionicons name="calendar-outline" size={24} color="#006945" />
              </View>
            </View>
          </View>
        </View>

        {/* My Activities */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>نشاطاتي</Text>
          
          <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/ads/my-ads')}>
            <Ionicons name="chevron-back" size={20} color="#68788F" />
            <Text style={styles.actionText}>إعلاناتي</Text>
            <View style={styles.actionIcon}>
              <Ionicons name="megaphone-outline" size={24} color="#006945" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/shein/souq-almalah/my-orders')}>
            <Ionicons name="chevron-back" size={20} color="#68788F" />
            <Text style={styles.actionText}>طلباتي في سوق الملح</Text>
            <View style={styles.actionIcon}>
              <Ionicons name="cart-outline" size={24} color="#904D00" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/shein/sandryla/my-orders')}>
            <Ionicons name="chevron-back" size={20} color="#68788F" />
            <Text style={styles.actionText}>طلباتي من شي ان</Text>
            <View style={styles.actionIcon}>
              <Ionicons name="bag-handle-outline" size={24} color="#EC4899" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>الإعدادات</Text>
          
          <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/account/edit')}>
            <Ionicons name="chevron-back" size={20} color="#68788F" />
            <Text style={styles.actionText}>تعديل الملف الشخصي</Text>
            <View style={styles.actionIcon}>
              <Ionicons name="create-outline" size={24} color="#006945" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="chevron-back" size={20} color="#68788F" />
            <Text style={styles.actionText}>الإشعارات</Text>
            <View style={styles.actionIcon}>
              <Ionicons name="notifications-outline" size={24} color="#006945" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="chevron-back" size={20} color="#68788F" />
            <Text style={styles.actionText}>الخصوصية والأمان</Text>
            <View style={styles.actionIcon}>
              <Ionicons name="shield-checkmark-outline" size={24} color="#006945" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="chevron-back" size={20} color="#68788F" />
            <Text style={styles.actionText}>المساعدة والدعم</Text>
            <View style={styles.actionIcon}>
              <Ionicons name="help-circle-outline" size={24} color="#006945" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Sign Out Button */}
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <Ionicons name="log-out-outline" size={24} color="#B90035" />
          <Text style={styles.signOutText}>تسجيل الخروج</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>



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
      {toast.visible && (
        <Toast message={toast.message} type={toast.type} onHide={() => setToast(prev => ({ ...prev, visible: false }))} />
      )}

      <BottomNav />
    </View>
  );
}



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
      case 'success': return '#006945';
      case 'error': return '#B90035';
      default: return '#0050D4';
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
    backgroundColor: '#F4F6FF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F4F6FF',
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
    borderBottomColor: '#C9DEFF',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EAF1FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#203044',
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
    backgroundColor: '#C9FFDF',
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
    borderColor: '#F4F6FF',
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
    backgroundColor: '#006945',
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
    color: '#203044',
    marginBottom: 4,
  },
  userPhone: {
    fontSize: 15,
    color: '#4D5D73',
    marginBottom: 4,
  },
  userCountry: {
    fontSize: 13,
    color: '#006945',
    fontWeight: '600',
  },
  section: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#203044',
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
    backgroundColor: '#C9FFDF',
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
    color: '#4D5D73',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#203044',
  },
  countryFlagLarge: {
    fontSize: 24,
  },
  divider: {
    height: 1,
    backgroundColor: '#EAF1FF',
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
    backgroundColor: '#C9FFDF',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  actionText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#203044',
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
    borderColor: '#FFEFEF',
  },
  signOutText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#B90035',
    marginLeft: 8,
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
    backgroundColor: '#EAF1FF', // iOS style background
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
    paddingBottom: 40,
  },
  actionSheetTitle: {
    fontSize: 13,
    color: '#4D5D73',
    textAlign: 'center',
    marginBottom: 16,
    fontWeight: '500',
  },
  actionSheetButton: {
    backgroundColor: '#fff',
    padding: 18,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#EAF1FF',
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
    color: '#B90035',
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
