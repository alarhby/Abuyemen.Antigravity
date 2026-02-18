import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { authService } from '../src/services/auth';
import { StatusBar } from 'expo-status-bar';

export default function RegisterScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'details' | 'otp'>('details');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [errors, setErrors] = useState({ name: '', phone: '', otp: '', general: '' });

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
    setErrors({ name: '', phone: '', otp: '', general: '' });
    let isValid = true;
    const newErrors = { name: '', phone: '', otp: '', general: '' };

    if (!name || name.trim().length < 2) {
      newErrors.name = 'يرجى إدخال اسمك الكامل';
      isValid = false;
    }

    if (!phone || phone.length < 9) {
      newErrors.phone = 'يرجى إدخال رقم هاتف صحيح';
      isValid = false;
    }

    if (!isValid) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    const result = await authService.sendOTP(phone);
    setLoading(false);

    if (result.success) {
      setStep('otp');
      startCountdown();
      // Only show success alert or toast if needed, but moving to next step is usually feedback enough
      if (Platform.OS !== 'web') {
        // Optional: Keep success alert or use a temporary success message
         Alert.alert('نجح', result.message || 'تم إرسال رمز التحقق');
      }
    } else {
      setErrors(prev => ({ ...prev, general: result.error || 'فشل إرسال رمز التحقق' }));
    }
  };

  // Resend OTP
  const handleResendOTP = async () => {
    if (countdown > 0) return;
    
    setLoading(true);
    const result = await authService.sendOTP(phone);
    setLoading(false);

    if (result.success) {
      startCountdown();
      Alert.alert('نجح', 'تم إعادة إرسال رمز التحقق');
    } else {
      Alert.alert('خطأ', result.error || 'فشل إرسال رمز التحقق');
    }
  };

  // Complete Registration
  const handleRegister = async () => {
    setErrors({ name: '', phone: '', otp: '', general: '' });
    
    if (!otp || otp.length < 4) {
      setErrors(prev => ({ ...prev, otp: 'يرجى إدخال رمز التحقق' }));
      return;
    }

    setLoading(true);
    const result = await authService.register(name, phone, otp);
    setLoading(false);

    if (result.success) {
      if (Platform.OS === 'web') {
        // window.alert('تم إنشاء حسابك بنجاح');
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
  };

  // Detect country from phone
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
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-forward" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>إنشاء حساب جديد</Text>
        <View style={{ width: 40 }} />
      </View>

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
          
          <View style={[styles.stepLine, step === 'otp' && styles.stepLineActive]} />
          
          <View style={styles.stepItem}>
            <View style={[styles.stepCircle, step === 'otp' && styles.stepCircleActive]}>
              <Text style={[styles.stepNumber, step === 'otp' && styles.stepNumberActive]}>2</Text>
            </View>
            <Text style={styles.stepLabel}>التحقق</Text>
          </View>
        </View>

        {/* Global Error Banner */}
        {errors.general ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={20} color="#EF4444" />
            <Text style={styles.errorBannerText}>{errors.general}</Text>
          </View>
        ) : null}

        {/* Details Form */}
        {step === 'details' && (
          <>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>الاسم الكامل <Text style={styles.requiredMark}>*</Text></Text>
              <View style={[styles.phoneInputWrapper, errors.name ? styles.inputError : null]}>
                <Ionicons name="person-outline" size={20} color={errors.name ? "#EF4444" : "#10B981"} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="أدخل اسمك الكامل"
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

            <View style={styles.inputContainer}>
              <Text style={styles.label}>رقم الهاتف {getCountryFlag()} <Text style={styles.requiredMark}>*</Text></Text>
              <View style={[styles.phoneInputWrapper, errors.phone ? styles.inputError : null]}>
                <Ionicons name="call-outline" size={20} color={errors.phone ? "#EF4444" : "#10B981"} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder=""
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
              {errors.phone ? (
                <Text style={styles.errorText}>{errors.phone}</Text>
              ) : (
                <Text style={styles.hint}>
                  أدخل رقم هاتف سعودي (05XXXXXXXX) أو يمني (07XXXXXXXX)
                </Text>
              )}
            </View>
          </>
        )}

        {/* OTP Input */}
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

            <Text style={styles.label}>رمز التحقق <Text style={styles.requiredMark}>*</Text></Text>
            <View style={[styles.phoneInputWrapper, errors.otp ? styles.inputError : null]}>
              <Ionicons name="lock-closed-outline" size={20} color={errors.otp ? "#EF4444" : "#10B981"} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="أدخل رمز التحقق"
                placeholderTextColor="#9CA3AF"
                value={otp}
                onChangeText={(text) => {
                  setOtp(text);
                  if (errors.otp) setErrors(prev => ({ ...prev, otp: '' }));
                }}
                keyboardType="number-pad"
                textAlign="center"
                maxLength={6}
              />
            </View>
            {errors.otp ? <Text style={styles.errorText}>{errors.otp}</Text> : null}
            
            {/* Resend OTP */}
            <View style={styles.resendContainer}>
              {countdown > 0 ? (
                <Text style={styles.countdownText}>
                  إعادة الإرسال بعد {countdown} ثانية
                </Text>
              ) : (
                <TouchableOpacity onPress={handleResendOTP} disabled={loading}>
                  <Text style={styles.resendText}>إعادة إرسال رمز التحقق</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        {/* Action Button */}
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

        {/* Sign In Link */}
        <View style={styles.registerContainer}>
          <TouchableOpacity onPress={() => router.push('/signin')}>
            <Text style={styles.registerLink}>تسجيل الدخول</Text>
          </TouchableOpacity>
          <Text style={styles.registerText}>لديك حساب بالفعل؟ </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  stepLine: {
    width: 60,
    height: 2,
    backgroundColor: '#E5E7EB',
    marginHorizontal: 12,
    marginBottom: 20,
  },
  stepLineActive: {
    backgroundColor: '#10B981',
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
    marginLeft: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 16,
    color: '#1F2937',
  },
  hint: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 6,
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
  resendContainer: {
    marginTop: 12,
    alignItems: 'center',
  },
  countdownText: {
    fontSize: 13,
    color: '#6B7280',
  },
  resendText: {
    fontSize: 14,
    color: '#10B981',
    fontWeight: '600',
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
  },
  registerText: {
    fontSize: 14,
    color: '#6B7280',
  },
  registerLink: {
    fontSize: 14,
    color: '#10B981',
    fontWeight: '600',
  },
  inputError: {
    borderColor: '#EF4444',
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 4,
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
});
