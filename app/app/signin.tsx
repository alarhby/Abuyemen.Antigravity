import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { authService } from '../src/services/auth';

import { StatusBar } from 'expo-status-bar';
import { OTPInput } from '../components/mycomponent/OTPInput';

export default function SignInScreen() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [errors, setErrors] = useState({ phone: '', otp: '', general: '' });

  const [countdown, setCountdown] = useState(0);
  const [otpError, setOtpError] = useState('');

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
    setErrors({ phone: '', otp: '', general: '' });
    
    if (!phone || phone.trim().length < 9) {
      setErrors(prev => ({ ...prev, phone: 'يرجى إدخال رقم هاتف صحيح' }));
      return;
    }

    setLoading(true);

    try {
      // Check if user exists first
      const exists = await authService.checkUserExists(phone);
      if (!exists) {
        setLoading(false);
        setErrors(prev => ({ 
          ...prev, 
          general: 'رقم الهاتف غير مسجل. يرجى إنشاء حساب جديد.',
          showRegisterLink: true // Custom flag to maybe show a link button nearby
        }));
        return;
      }

      const result = await authService.sendOTP(phone);
      if (result.success) {
        setOtpSent(true);
        setStep('otp');
        startCountdown();
        // Optional: show toast or subtle success message
        if (Platform.OS !== 'web') {
           Alert.alert('نجح', result.message || 'تم إرسال رمز التحقق');
        }
      } else {
        setErrors(prev => ({ ...prev, general: result.error || 'فشل إرسال رمز التحقق' }));
      }
    } catch (error) {
       setErrors(prev => ({ ...prev, general: 'حدث خطأ غير متوقع' }));
    } finally {
      setLoading(false);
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
      setErrors(prev => ({ ...prev, general: result.error || 'فشل إرسال رمز التحقق' }));
    }
  };

  // Verify OTP and Sign In
  const handleSignIn = async () => {
    if (!otp || otp.length < 4) {
      setErrors(prev => ({ ...prev, otp: 'يرجى إدخال رمز التحقق كاملاً' }));
      return;
    }

    setLoading(true);
    setErrors({ phone: '', otp: '', general: '' });
    const result = await authService.signIn(phone, otp);
    setLoading(false);

    if (result.success) {
      if (Platform.OS === 'web') {
        window.alert('تم تسجيل الدخول بنجاح');
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace('/');
        }
      } else {
        Alert.alert('نجح', 'تم تسجيل الدخول بنجاح', [
          {
            text: 'حسناً',
            onPress: () => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/');
              }
            },
          },
        ]);
      }
    } else {
      setErrors(prev => ({ ...prev, otp: result.error || 'رمز التحقق غير صحيح' }));
    }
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
        <Text style={styles.headerTitle}>تسجيل الدخول</Text>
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
            <Ionicons name="phone-portrait-outline" size={48} color="#10B981" />
          </View>
        </View>

        {/* Title */}
        <Text style={styles.title}>مرحباً بعودتك</Text>
        <Text style={styles.subtitle}>
          {step === 'phone' 
            ? 'أدخل رقم هاتفك للمتابعة' 
            : 'أدخل رمز التحقق المرسل إلى هاتفك'}
        </Text>

        {/* Global Error Banner */}
        {errors.general ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={20} color="#EF4444" />
            <Text style={styles.errorBannerText}>{errors.general}</Text>
            {/* Show Register Button if user not found */}
            {errors.general.includes('غير مسجل') && (
              <TouchableOpacity onPress={() => router.push('/register')} style={styles.inlineRegisterLink}>
                 <Text style={{color: '#B91C1C', textDecorationLine: 'underline', fontWeight: 'bold'}}>سجل هنا</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : null}

        {/* Phone Input */}
        {step === 'phone' && (
          <View style={styles.inputContainer}>
            <Text style={styles.label}>رقم الهاتف <Text style={styles.requiredMark}>*</Text></Text>
            <View style={[styles.phoneInputWrapper, errors.phone ? styles.inputError : null]}>
              <Ionicons name="call-outline" size={20} color={errors.phone ? "#EF4444" : "#10B981"} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={(text) => {
                  setPhone(text);
                  if (errors.phone) setErrors(prev => ({ ...prev, phone: '' }));
                  if (errors.general) setErrors(prev => ({ ...prev, general: '' }));
                }}
                keyboardType="phone-pad"
                textAlign="right"
                maxLength={10}
                placeholder="5XXXXXXXX أو 7XXXXXXXX"
                placeholderTextColor="#9CA3AF"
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
        )}

        {/* OTP Input */}
        {step === 'otp' && (
          <View style={styles.inputContainer}>
            <Text style={styles.label}>رمز التحقق</Text>
            <View style={styles.otpWrapper}>
              <OTPInput
                length={4}
                value={otp}
                onChange={(val) => {
                  setOtp(val);
                  setOtpError('');
                }}
                error={!!errors.otp}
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
          onPress={step === 'phone' ? handleSendOTP : handleSignIn}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>
              {step === 'phone' ? 'إرسال رمز التحقق' : 'تسجيل الدخول'}
            </Text>
          )}
        </TouchableOpacity>

        {/* Register Link */}
        <View style={styles.registerContainer}>
          <TouchableOpacity onPress={() => router.push('/register')}>
            <Text style={styles.registerLink}>إنشاء حساب جديد</Text>
          </TouchableOpacity>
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
    marginBottom: 32,
    lineHeight: 22,
  },
  inputContainer: {
    marginBottom: 24,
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
    textAlign: 'center',
  },
  hint: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 6,
    textAlign: 'right',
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
  otpWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 4,
    textAlign: 'right',
  },
  inputError: {
    borderColor: '#EF4444',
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
    flexWrap: 'wrap'
  },
  errorBannerText: {
    color: '#B91C1C',
    fontSize: 14,
    marginLeft: 8,
    textAlign: 'right',
    flex: 1,
  },
  inlineRegisterLink: {
    marginLeft: 8,
    padding: 4
  }
});
