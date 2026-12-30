import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView 
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { authService } from '../src/services/auth';
import { StatusBar } from 'expo-status-bar';
import { OTPInput } from '../components/mycomponent/OTPInput';
import { BottomNav } from '../components/mycomponent/BottomNav';
import CityPicker from '../src/components/CityPicker';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function RegisterScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'details' | 'otp'>('details');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [errors, setErrors] = useState({ 
    name: '', 
    phone: '', 
    otp: '', 
    general: '', 
    city: '', 
    gender: '', 
    birthday: '' 
  });

  // New fields
  const [gender, setGender] = useState<'male' | 'female' | ''>('');
  const [birthday, setBirthday] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [city, setCity] = useState('');

  // Start countdown timer
  const startCountdown = () => {
    setCountdown(60);
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Send OTP
  const handleSendOTP = async () => {
    // Reset errors
    setErrors({ name: '', phone: '', otp: '', general: '', city: '', gender: '', birthday: '' });
    let isValid = true;
    const newErrors = { name: '', phone: '', otp: '', general: '', city: '', gender: '', birthday: '' };

    if (!name || name.trim().length < 2) {
      newErrors.name = 'يرجى إدخال اسمك الكامل';
      isValid = false;
    }

    if (!phone || phone.length < 9) {
      newErrors.phone = 'يرجى إدخال رقم هاتف صحيح';
      isValid = false;
    }

    if (!gender) {
      newErrors.gender = 'يرجى اختيار الجنس';
      isValid = false;
    }

    const today = new Date();
    const ageLimit = new Date();
    ageLimit.setFullYear(today.getFullYear() - 1);
    if (birthday > ageLimit) {
      newErrors.birthday = 'يرجى اختيار تاريخ ميلاد صحيح';
      isValid = false;
    }

    if (!city) {
      newErrors.city = 'يرجى اختيار المدينة';
      isValid = false;
    }

    if (!isValid) {
      setErrors(newErrors as any);
      return;
    }

    setLoading(true);
    try {
      // Check if phone is already registered so we don't waste an SMS OTP
      const check = await authService.checkUserExists(phone);
      if (check.error) {
        setErrors(prev => ({ ...prev, general: check.error || 'فشل التحقق من الرقم' }));
        return;
      }
      if (check.exists) {
        setErrors(prev => ({ ...prev, phone: 'هذا الرقم مسجل مسبقاً. يرجى تسجيل الدخول' }));
        Alert.alert(
          'الرقم مسجل مسبقاً',
          'لديك حساب بهذا الرقم بالفعل. هل ترغب في تسجيل الدخول؟',
          [
            { text: 'إلغاء', style: 'cancel' },
            { text: 'تسجيل الدخول', onPress: () => router.push('/signin') },
          ],
        );
        return;
      }

      const result = await authService.sendOTP(phone, 'register');
      if (result.success) {
        setStep('otp');
        startCountdown();
        Alert.alert('نجح', result.message || 'تم إرسال رمز التحقق');
      } else {
        setErrors(prev => ({ ...prev, general: result.error || 'فشل إرسال رمز التحقق' }));
      }
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP during registration
  const handleResendOTP = async () => {
    if (countdown > 0 || loading) return;
    setLoading(true);
    setErrors(prev => ({ ...prev, otp: '', general: '' }));
    try {
      const result = await authService.sendOTP(phone, 'register');
      if (result.success) {
        setOtp('');
        startCountdown();
        Alert.alert('نجح', 'تم إعادة إرسال رمز التحقق');
      } else {
        setErrors(prev => ({ ...prev, general: result.error || 'فشل إعادة إرسال رمز التحقق' }));
      }
    } finally {
      setLoading(false);
    }
  };

  // Complete Registration
  const handleRegister = async () => {
    setErrors({ name: '', phone: '', otp: '', general: '', city: '', gender: '', birthday: '' });
    
    if (!otp || otp.length < 4) {
      setErrors(prev => ({ ...prev, otp: 'يرجى إدخال رمز التحقق' }));
      return;
    }

    setLoading(true);
    try {
      const result = await authService.register(name, phone, otp, {
        gender,
        birthday: birthday.toISOString().split('T')[0],
        city
      });
  
      if (result.success) {
        if (Platform.OS === 'web') {
          window.alert('تم إنشاء حسابك بنجاح');
          router.replace('/');
        } else {
          Alert.alert('نجح', 'تم إنشاء حسابك بنجاح', [
            {
              text: 'حسناً',
              onPress: () => router.replace('/'),
            },
          ]);
        }
      } else {
        setErrors(prev => ({ ...prev, general: result.error || 'فشل إنشاء الحساب' }));
      }
    } finally {
      setLoading(false);
    }
  };

  const getCountryFlag = () => {
    const country = authService.detectCountry(phone);
    if (country === 'saudi') return '🇸🇦';
    if (country === 'yemen') return '🇾🇪';
    return '📱';
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar style="dark" />

      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Icon */}
        <View style={styles.iconContainer}>
          <View style={styles.iconCircle}>
            <Ionicons name="person-add-outline" size={48} color="#10B981" />
          </View>
        </View>

        {/* Title */}
        <Text style={styles.title}>انضم إلينا</Text>
        <Text style={styles.subtitle}>
          {step === 'details' 
            ? 'أنشئ حسابك للوصول إلى جميع الخدمات' 
            : 'أدخل رمز التحقق المرسل إلى هاتفك'}
        </Text>

        {/* Step Indicator */}
        <View style={styles.stepIndicator}>
          <View style={styles.stepItem}>
            <View style={[styles.stepCircle, step === 'details' && styles.stepCircleActive]}>
              <Text style={[styles.stepNumber, step === 'details' && styles.stepNumberActive]}>1</Text>
            </View>
            <Text style={styles.stepLabel}>البيانات</Text>
          </View>
          
          <View style={{ width: 60, height: 2, backgroundColor: step === 'otp' ? '#10B981' : '#E5E7EB', marginHorizontal: 12, marginBottom: 20 }} />
          
          <View style={styles.stepItem}>
            <View style={[styles.stepCircle, step === 'otp' && styles.stepCircleActive]}>
              <Text style={[styles.stepNumber, step === 'otp' && styles.stepNumberActive]}>2</Text>
            </View>
            <Text style={styles.stepLabel}>التحقق</Text>
          </View>
        </View>

        {errors.general ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={20} color="#EF4444" />
            <Text style={styles.errorBannerText}>{errors.general}</Text>
          </View>
        ) : null}

        {step === 'details' && (
          <View style={styles.formCard}>
            <View style={styles.inputRow}>
              <Text style={styles.rowLabel}>
                الاسم <Text style={styles.requiredMark}>*</Text>
              </Text>
              <View style={styles.rowInputWrapper}>
                <View style={[styles.phoneInputWrapper, errors.name ? styles.inputError : null]}>
                  <Ionicons name="person-outline" size={18} color="#10B981" style={styles.inputIcon} />
                  <TextInput
                    style={styles.compactInput}
                    placeholder="محمد صالح أحمد"
                    placeholderTextColor="#9CA3AF"
                    value={name}
                    onChangeText={(text) => {
                      setName(text);
                      if (errors.name) setErrors(prev => ({ ...prev, name: '' }));
                    }}
                    textAlign="right"
                  />
                </View>
                {errors.name ? <Text style={styles.errorText}>{errors.name}</Text> : null}
              </View>
            </View>

            <View style={styles.inputRow}>
              <Text style={styles.rowLabel}>
                الهاتف <Text style={styles.requiredMark}>*</Text> {getCountryFlag()}
              </Text>
              <View style={styles.rowInputWrapper}>
                <View style={[styles.phoneInputWrapper, errors.phone ? styles.inputError : null]}>
                  <Ionicons name="call-outline" size={18} color="#10B981" style={styles.inputIcon} />
                  <TextInput
                    style={styles.compactInput}
                    placeholder="05XXXXXXXX"
                    placeholderTextColor="#9CA3AF"
                    value={phone}
                    onChangeText={(text) => {
                      setPhone(text);
                      if (errors.phone) setErrors(prev => ({ ...prev, phone: '' }));
                    }}
                    keyboardType="phone-pad"
                    textAlign="right"
                    maxLength={10}
                  />
                </View>
                {errors.phone ? <Text style={styles.errorText}>{errors.phone}</Text> : null}
              </View>
            </View>

            <View style={styles.inputRow}>
              <Text style={styles.rowLabel}>الجنس <Text style={styles.requiredMark}>*</Text></Text>
              <View style={styles.rowInputWrapper}>
                <View style={styles.genderContainer}>
                  <TouchableOpacity 
                    style={[styles.genderButton, gender === 'male' && styles.genderButtonActive, errors.gender ? styles.inputError : null]}
                    onPress={() => {
                      setGender('male');
                      if (errors.gender) setErrors(prev => ({ ...prev, gender: '' }));
                    }}
                  >
                    <Ionicons name="male" size={16} color={gender === 'male' ? "#fff" : "#10B981"} />
                    <Text style={[styles.genderButtonText, gender === 'male' && styles.genderButtonTextActive]}>ذكر</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.genderButton, gender === 'female' && styles.genderButtonActive, errors.gender ? styles.inputError : null]}
                    onPress={() => {
                      setGender('female');
                      if (errors.gender) setErrors(prev => ({ ...prev, gender: '' }));
                    }}
                  >
                    <Ionicons name="female" size={16} color={gender === 'female' ? "#fff" : "#10B981"} />
                    <Text style={[styles.genderButtonText, gender === 'female' && styles.genderButtonTextActive]}>أنثى</Text>
                  </TouchableOpacity>
                </View>
                {errors.gender ? <Text style={styles.errorText}>{errors.gender}</Text> : null}
              </View>
            </View>

            <View style={styles.inputRow}>
              <Text style={styles.rowLabel}>الميلاد <Text style={styles.requiredMark}>*</Text></Text>
              <View style={styles.rowInputWrapper}>
                {Platform.OS === 'web' ? (
                  <View style={[styles.phoneInputWrapper, errors.birthday ? styles.inputError : null]}>
                    <Ionicons name="calendar-outline" size={18} color="#10B981" style={styles.inputIcon} />
                    <TextInput
                      style={[styles.compactInput, { textAlign: 'right' }]}
                      // @ts-ignore
                      type="date"
                      value={birthday.toISOString().split('T')[0]}
                      onChangeText={(text) => {
                        if (text) {
                          setBirthday(new Date(text));
                          if (errors.birthday) setErrors(prev => ({ ...prev, birthday: '' }));
                        }
                      }}
                    />
                  </View>
                ) : (
                  <>
                    <TouchableOpacity 
                      style={[styles.phoneInputWrapper, errors.birthday ? styles.inputError : null]}
                      onPress={() => setShowDatePicker(true)}
                    >
                      <Ionicons name="calendar-outline" size={18} color="#10B981" style={styles.inputIcon} />
                      <View style={[styles.compactInput, { justifyContent: 'center' }]}>
                        <Text style={{ textAlign: 'center', color: '#1F2937', fontSize: 14 }}>
                          {birthday.toLocaleDateString('ar-SA')}
                        </Text>
                      </View>
                    </TouchableOpacity>
                    {showDatePicker && (
                      <DateTimePicker
                        value={birthday}
                        mode="date"
                        display="default"
                        maximumDate={new Date()}
                        onChange={(event, selectedDate) => {
                          setShowDatePicker(Platform.OS === 'ios');
                          if (selectedDate) {
                            setBirthday(selectedDate);
                            if (errors.birthday) setErrors(prev => ({ ...prev, birthday: '' }));
                          }
                        }}
                      />
                    )}
                  </>
                )}
                {errors.birthday ? <Text style={styles.errorText}>{errors.birthday}</Text> : null}
              </View>
            </View>

            <View style={styles.inputRow}>
              <Text style={styles.rowLabel}>المدينة <Text style={styles.requiredMark}>*</Text></Text>
              <View style={styles.rowInputWrapper}>
                <CityPicker
                  label=""
                  required={false}
                  value={city}
                  onSelect={(val) => {
                    setCity(val);
                    if (errors.city) setErrors(prev => ({ ...prev, city: '' }));
                  }}
                  primaryColor="#10B981"
                  containerStyle={{ marginBottom: 0 }}
                  triggerStyle={{ backgroundColor: '#fff', height: 45 }}
                />
                {errors.city ? <Text style={styles.errorText}>{errors.city}</Text> : null}
              </View>
            </View>
          </View>
        )}

        {step === 'otp' && (
          <View style={styles.inputContainer}>
            <View style={styles.otpInfoCard}>
              <Ionicons name="checkmark-circle" size={24} color="#10B981" />
              <View style={styles.otpInfoText}>
                <Text style={styles.otpInfoTitle}>تم إرسال الرمز</Text>
                <Text style={styles.otpInfoSubtitle}>
                  إلى {phone} {getCountryFlag()}
                </Text>
              </View>
            </View>

            <Text style={styles.label}>رمز التحقق</Text>
            <View style={styles.otpWrapper}>
              <OTPInput
                length={4}
                value={otp}
                onChange={(val) => {
                  setOtp(val);
                  if (errors.otp) setErrors(prev => ({ ...prev, otp: '' }));
                }}
                error={!!errors.otp}
              />
            </View>
            {errors.otp ? <Text style={styles.errorText}>{errors.otp}</Text> : null}

            <View style={{ alignItems: 'center', marginTop: 8 }}>
              {countdown > 0 ? (
                <Text style={{ color: '#6B7280', fontSize: 13 }}>
                  يمكنك إعادة إرسال الرمز خلال {countdown} ثانية
                </Text>
              ) : (
                <TouchableOpacity onPress={handleResendOTP} disabled={loading}>
                  <Text style={{ color: '#10B981', fontWeight: '600', fontSize: 14 }}>
                    إعادة إرسال رمز التحقق
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={step === 'details' ? handleSendOTP : handleRegister}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>
              {step === 'details' ? 'إرسال رمز التحقق' : 'إنشاء الحساب'}
            </Text>
          )}
        </TouchableOpacity>

        <View style={styles.registerContainer}>
          <TouchableOpacity onPress={() => router.push('/signin')}>
            <Text style={styles.registerLink}>تسجيل الدخول</Text>
          </TouchableOpacity>
          <Text style={styles.registerText}>لديك حساب بالفعل؟ </Text>
        </View>
      </ScrollView>
      <BottomNav />
    </KeyboardAvoidingView>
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
    padding: 24,
  },
  iconContainer: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 24,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#D1FAE5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  stepItem: {
    alignItems: 'center',
  },
  stepCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  stepCircleActive: {
    backgroundColor: '#10B981',
  },
  stepNumber: {
    fontSize: 16,
    fontWeight: '700',
    color: '#6B7280',
  },
  stepNumberActive: {
    color: '#fff',
  },
  stepLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  otpWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'right',
  },
  phoneInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 16,
  },
  inputIcon: {
    marginLeft: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 16,
    color: '#1F2937',
    textAlign: 'right',
  },
  otpInfoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  otpInfoText: {
    flex: 1,
    marginRight: 12,
    alignItems: 'flex-end',
  },
  otpInfoTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#059669',
    marginBottom: 2,
  },
  otpInfoSubtitle: {
    fontSize: 13,
    color: '#059669',
  },
  button: {
    backgroundColor: '#10B981',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 100,
  },
  registerText: {
    fontSize: 14,
    color: '#6B7280',
  },
  registerLink: {
    fontSize: 14,
    color: '#10B981',
    fontWeight: '600',
    marginRight: 4,
  },
  inputError: {
    borderColor: '#EF4444',
  },
  errorText: {
    fontSize: 11,
    color: '#EF4444',
    marginTop: 2,
    textAlign: 'right',
  },
  requiredMark: {
    color: '#EF4444',
  },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  errorBannerText: {
    color: '#B91C1C',
    fontSize: 14,
    marginLeft: 8,
    textAlign: 'right',
    flex: 1,
  },
  genderContainer: {
    flexDirection: 'row-reverse',
    gap: 10,
  },
  genderButton: {
    flex: 1,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#fff',
    gap: 6,
  },
  genderButtonActive: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  genderButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  genderButtonTextActive: {
    color: '#fff',
  },
  formCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
    marginBottom: 24,
  },
  inputRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  rowLabel: {
    width: 75,
    fontSize: 14,
    fontWeight: '700',
    color: '#374151',
    textAlign: 'right',
  },
  rowInputWrapper: {
    flex: 1,
  },
  compactInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1F2937',
    textAlign: 'right',
  },
});
