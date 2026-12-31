import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, TextInput, TouchableWithoutFeedback, Keyboard, Animated, Platform } from 'react-native';
import { KeyboardAvoidingWrapper } from '../../components/mycomponent/KeyboardAvoidingWrapper';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { authService, User } from '../../src/services/auth';
import { StatusBar } from 'expo-status-bar';

export default function EditProfileScreen() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // UI States
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error'; visible: boolean }>({ message: '', type: 'info', visible: false });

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

  const handleUpdateProfile = async (updates: Partial<User>) => {
    if (!user) return;

    try {
      setSaving(true);
      const result = await authService.updateProfile(user.id, updates);

      if (result.success && result.user) {
        setUser(result.user);
        showToast('تم تحديث الملف الشخصي بنجاح', 'success');
        // Optionally go back after success
        setTimeout(() => router.back(), 1500);
      } else {
        showToast(result.error || 'فشل تحديث الملف الشخصي', 'error');
      }
    } catch (error) {
      showToast('حدث خطأ غير متوقع', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#006945" />
      </View>
    );
  }

  if (!user) return null;

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <View style={{ width: 40 }} />
        <Text style={styles.headerTitle}>تعديل الملف الشخصي</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#203044" />
        </TouchableOpacity>
      </View>

      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <KeyboardAvoidingWrapper>
          <EditProfileForm 
            user={user} 
            onSubmit={handleUpdateProfile}
            isSaving={saving}
          />
        </KeyboardAvoidingWrapper>
      </TouchableWithoutFeedback>

      {toast.visible && (
        <Toast message={toast.message} type={toast.type} onHide={() => setToast(prev => ({ ...prev, visible: false }))} />
      )}
    </View>
  );
}

const EditProfileForm = ({ user, onSubmit, isSaving }: { user: User, onSubmit: (updates: Partial<User>) => void, isSaving: boolean }) => {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [gender, setGender] = useState<'male' | 'female'>(user.gender || 'male');
  const [birthDate, setBirthDate] = useState(user.birthDate || '');
  const [age, setAge] = useState(user.age?.toString() || '');
  const [otp, setOtp] = useState('');
  const [verifyMode, setVerifyMode] = useState(false);
  const [loading, setLoading] = useState(false);
  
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
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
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
                  <Ionicons name="man-outline" size={20} color={gender === 'male' ? '#006945' : '#4D5D73'} />
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.genderButton, gender === 'female' && styles.genderButtonActive]}
                  onPress={() => setGender('female')}
                >
                  <Text style={[styles.genderButtonText, gender === 'female' && styles.genderButtonTextActive]}>أنثى</Text>
                  <Ionicons name="woman-outline" size={20} color={gender === 'female' ? '#006945' : '#4D5D73'} />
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
          style={[styles.saveButton, (loading || isSaving) && styles.disabledButton]}
          onPress={handleSave}
          disabled={loading || isSaving}
        >
          {loading || isSaving ? (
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

      {localToast.visible && (
        <Toast message={localToast.message} type={localToast.type} onHide={() => setLocalToast(prev => ({ ...prev, visible: false }))} />
      )}
    </View>
  );
};

const Toast = ({ message, type, onHide }: { message: string, type: 'success' | 'info' | 'error', onHide: () => void }) => {
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(40));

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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6FF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  formContainer: {
    flex: 1,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    color: '#203044',
    marginBottom: 8,
    textAlign: 'right',
  },
  input: {
    backgroundColor: '#F4F6FF',
    borderWidth: 1,
    borderColor: '#C9DEFF',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    color: '#203044',
    textAlign: 'right',
  },
  saveButton: {
    backgroundColor: '#006945',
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
    borderColor: '#C9DEFF',
    borderRadius: 8,
    paddingVertical: 12,
  },
  genderButtonActive: {
    borderColor: '#006945',
    backgroundColor: '#E6FFF5',
  },
  genderButtonText: {
    fontSize: 15,
    color: '#4D5D73',
    fontWeight: '500',
  },
  genderButtonTextActive: {
    color: '#006945',
    fontWeight: 'bold',
  },
  helperText: {
    fontSize: 12,
    color: '#4D5D73',
    marginBottom: 8,
    textAlign: 'right',
  },
  cancelButton: {
    padding: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  cancelButtonText: {
    color: '#B90035',
    fontSize: 14,
  },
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
});
