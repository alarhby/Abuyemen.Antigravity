import React, { useState, useEffect } from 'react';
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

export default function SignInScreen() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);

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

  // Send OTP (only if phone number is already registered)
  const handleSendOTP = async () => {
    if (!phone || phone.length < 9) {
      Alert.alert('خطأ', 'يرجى إدخال رقم هاتف صحيح');
      return;
    }

    setLoading(true);
    try {
      // 1. Check if this phone number is registered before sending any SMS OTP
      const check = await authService.checkUserExists(phone);
      if (check.error) {
        Alert.alert('خطأ في الاتصال', check.error);
        return;
      }
      if (!check.exists) {
        Alert.alert(
          'الرقم غير مسجل',
          'هذا الرقم غير مسجل في التطبيق. يرجى إنشاء حساب جديد أولاً.',
          [
            { text: 'إلغاء', style: 'cancel' },
            { text: 'إنشاء حساب', onPress: () => router.push('/register') },
          ],
        );
        return;
      }

      // 2. Phone is registered — proceed to send OTP (also double-checked inside sendOTP)
      const result = await authService.sendOTP(phone, 'signin');
      if (result.success) {
        setStep('otp');
        startCountdown();
        Alert.alert('نجح', result.message || 'تم إرسال رمز التحقق');
      } else if (result.notRegistered) {
        Alert.alert(
          'الرقم غير مسجل',
          result.error || 'هذا الرقم غير مسجل في التطبيق. يرجى إنشاء حساب جديد أولاً.',
          [
            { text: 'إلغاء', style: 'cancel' },
            { text: 'إنشاء حساب', onPress: () => router.push('/register') },
          ],
        );
      } else {
        Alert.alert('خطأ', result.error || 'فشل إرسال رمز التحقق');
      }
    } catch (error) {
      console.error('Send OTP Error:', error);
      Alert.alert('خطأ', 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى');
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP (also enforces registered phone check)
  const handleResendOTP = async () => {
    if (countdown > 0) return;
    
    setLoading(true);
    try {
      const result = await authService.sendOTP(phone, 'signin');
      if (result.success) {
        startCountdown();
        Alert.alert('نجح', 'تم إعادة إرسال رمز التحقق');
      } else {
        Alert.alert('خطأ', result.error || 'فشل إرسال رمز التحقق');
      }
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP and Sign In
  const handleSignIn = async () => {
    if (!otp || otp.length < 4) {
      if (Platform.OS === 'web') {
        window.alert('يرجى إدخال رمز التحقق');
      } else {
        Alert.alert('خطأ', 'يرجى إدخال رمز التحقق');
      }
      return;
    }

    setLoading(true);
    try {
      const result = await authService.signIn(phone, otp);
      if (result.success) {
        if (Platform.OS === 'web') {
          window.alert('تم تسجيل الدخول بنجاح');
          router.replace('/');
        } else {
          Alert.alert('نجح', 'تم تسجيل الدخول بنجاح', [
            {
              text: 'حسناً',
              onPress: () => router.replace('/'),
            },
          ]);
        }
      } else {
        if (Platform.OS === 'web') {
          window.alert(result.error || 'فشل تسجيل الدخول');
        } else {
          Alert.alert('خطأ', result.error || 'فشل تسجيل الدخول');
        }
      }
    } finally {
      setLoading(false);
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

        {/* Phone Input */}
        {step === 'phone' && (
          <View style={styles.inputContainer}>
            <Text style={styles.label}>رقم الهاتف</Text>
            <View style={styles.phoneInputWrapper}>
              <Ionicons name="call-outline" size={20} color="#10B981" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="5XXXXXXXX أو 7XXXXXXXX"
                placeholderTextColor="#9CA3AF"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                textAlign="right"
                maxLength={10}
              />
            </View>
            <Text style={styles.hint}>
              أدخل رقم هاتف سعودي (05XXXXXXXX) أو يمني (07XXXXXXXX)
            </Text>
          </View>
        )}

        {/* OTP Input */}
        {step === 'otp' && (
          <View style={styles.inputContainer}>
            <Text style={styles.label}>رمز التحقق</Text>
            <View style={styles.phoneInputWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color="#10B981" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="أدخل رمز التحقق"
                placeholderTextColor="#9CA3AF"
                value={otp}
                onChangeText={setOtp}
                keyboardType="number-pad"
                textAlign="center"
                maxLength={6}
              />
            </View>
            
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
            <Text style={styles.registerLink}>أنشئ حساباً جديداً</Text>
          </TouchableOpacity>
          <Text style={styles.registerText}>ليس لديك حساب؟ </Text>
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
});
