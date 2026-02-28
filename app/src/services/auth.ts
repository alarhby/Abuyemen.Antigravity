import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from './api';

const AUTHENTICA_API_URL = 'https://api.authentica.sa/api/v2';
const AUTHENTICA_API_KEY = '$2y$10$1suNo7KWCY6jEyhxKb/5UuxOjgmPzlSRL0r5Q585lNWjGiZ7Jw9TS';
const TEMPLATE_ID = 31; // Default template ID for OTP

export interface User {
  id: string;
  name: string;
  phone: string;
  country: 'yemen' | 'saudi';
  gender?: 'male' | 'female';
  birthDate?: string;
  age?: number;
  avatar?: string;
  createdAt: string;
}

interface SendOTPResponse {
  success: boolean;
  message?: string;
  error?: string;
}

interface VerifyOTPResponse {
  success: boolean;
  message?: string;
  error?: string;
}

class AuthService {
  private currentUser: User | null = null;

  // Send OTP to phone number
  async sendOTP(phone: string): Promise<SendOTPResponse> {
    try {
      // Format phone number (should include country code)
      const formattedPhone = this.formatPhoneNumber(phone);
      
      const fallbackEmail = `${formattedPhone.replace(/\+/g, '')}@temp.authentica.sa`;
      
      const response = await fetch(`${AUTHENTICA_API_URL}/send-otp`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'X-Authorization': AUTHENTICA_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          method: 'sms',
          phone: formattedPhone, // Ensure it is in E.164 format (e.g. +9665XXXXXXXX)
          template_id: TEMPLATE_ID,
          fallback_email: fallbackEmail,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        return { success: true, message: 'تم إرسال رمز التحقق بنجاح' };
      } else {
        return { success: false, error: data.message || 'فشل إرسال رمز التحقق' };
      }
    } catch (error) {
      console.error('Send OTP Error:', error);
      return { success: false, error: 'حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى' };
    }
  }

  // Verify OTP
  async verifyOTP(phone: string, otp: string): Promise<VerifyOTPResponse> {
    try {
      const formattedPhone = this.formatPhoneNumber(phone);
      
      // Authentica requires email field, using a fallback since we only collect phone
      const fallbackEmail = `${formattedPhone.replace(/\+/g, '')}@temp.authentica.sa`;
      
      const response = await fetch(`${AUTHENTICA_API_URL}/verify-otp`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'X-Authorization': AUTHENTICA_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone: formattedPhone,
          otp: otp,
        }),
      });

      const data = await response.json();
      console.log('Verify OTP Response:', { status: response.status, data });

      if (response.ok) {
        return { success: true, message: 'تم التحقق بنجاح' };
      } else {
        return { success: false, error: data.message || 'رمز التحقق غير صحيح' };
      }
    } catch (error) {
      console.error('Verify OTP Error:', error);
      return { success: false, error: 'حدث خطأ في التحقق. يرجى المحاولة مرة أخرى' };
    }
  }

  // Format phone number to international format
  private formatPhoneNumber(phone: string): string {
    // Remove any spaces, dashes, or parentheses
    let cleaned = phone.replace(/[\s\-\(\)]/g, '');
    
    // If it starts with 0, remove it
    if (cleaned.startsWith('0')) {
      cleaned = cleaned.substring(1);
    }
    
    // Add country code if not present
    if (!cleaned.startsWith('+')) {
      // Assume Saudi if starts with 5, Yemen if starts with 7
      if (cleaned.startsWith('5')) {
        cleaned = '+966' + cleaned;
      } else if (cleaned.startsWith('7')) {
        cleaned = '+967' + cleaned;
      }
    }
    
    return cleaned;
  }

  // Detect country from phone number
  detectCountry(phone: string): 'yemen' | 'saudi' | null {
    const cleaned = phone.replace(/[\s\-\(\)]/g, '');
    
    if (cleaned.startsWith('+966') || cleaned.startsWith('966') || cleaned.startsWith('05')) {
      return 'saudi';
    } else if (cleaned.startsWith('+967') || cleaned.startsWith('967') || cleaned.startsWith('07')) {
      return 'yemen';
    }
    
    return null;
  }

  // Register new user
  async register(name: string, phone: string, otp: string, extraData?: any): Promise<{ success: boolean; user?: User; error?: string }> {
    try {
      // First verify OTP
      const verifyResult = await this.verifyOTP(phone, otp);
      
      if (!verifyResult.success) {
        return { success: false, error: verifyResult.error };
      }

      // Create user object
      const country = this.detectCountry(phone);
      if (!country) {
        return { success: false, error: 'رقم الهاتف غير صالح' };
      }

      const formattedPhone = this.formatPhoneNumber(phone);
      
      // Create user in backend database
      try {
        const response = await fetch(`${API_URL}/users`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: `${formattedPhone.replace(/\+/g, '')}@abuyemen.app`,
            phone: formattedPhone,
            password: 'oauth-user', // Placeholder since we use OTP
            name,
            role: 'USER',
            ...extraData
          })
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          console.error('Failed to create user in database', { status: response.status, errorData });
          return { 
            success: false, 
            error: errorData.message || 'فشل إنشاء الحساب في قاعدة البيانات' 
          };
        }

        const dbUser = await response.json();
        
        const user: User = {
          id: dbUser.id,
          name: dbUser.name,
          phone: dbUser.phone,
          country,
          gender: dbUser.gender,
          birthDate: dbUser.birthDate,
          age: dbUser.age,
          avatar: dbUser.avatar,
          createdAt: dbUser.createdAt,
        };

        // Save user to AsyncStorage
        await AsyncStorage.setItem('user', JSON.stringify(user));
        await AsyncStorage.setItem('isAuthenticated', 'true');
        
        this.currentUser = user;

        return { success: true, user };
      } catch (error) {
        console.error('Backend user creation error:', error);
        return { success: false, error: 'فشل الاتصال بالخادم' };
      }
    } catch (error) {
      console.error('Register Error:', error);
      return { success: false, error: 'فشل إنشاء الحساب. يرجى المحاولة مرة أخرى' };
    }
  }

  // Check if user exists
  async checkUserExists(phone: string): Promise<boolean> {
    try {
      const formattedPhone = this.formatPhoneNumber(phone);
      
      const response = await fetch(`${API_URL}/users?phone=${encodeURIComponent(formattedPhone)}`);
      if (response.ok) {
        const users = await response.json();
        // Strict check: Ensure one of the returned users has the EXACT phone number
        return Array.isArray(users) && users.some((u: any) => this.formatPhoneNumber(u.phone) === formattedPhone);
      }
      return false;
    } catch (error) {
      console.error('Check User Exists Error:', error);
      // Fail open (assume user exists to avoid blocking login flow on API error) or handle appropriately
      // But here we want to direct "new" users to register, so false might be safer?
      // Actually if error, we might not want to block, but typically this is used for "Sign In" flow.
      // Let's return false on error for now or handle it in UI. 
      // But wait, if network fails, we can't verify.
      return false; 
    }
  }

  // Sign in existing user
  async signIn(phone: string, otp: string): Promise<{ success: boolean; user?: User; error?: string }> {
    try {
      // Verify OTP
      const verifyResult = await this.verifyOTP(phone, otp);
      
      if (!verifyResult.success) {
        return { success: false, error: verifyResult.error };
      }

      const formattedPhone = this.formatPhoneNumber(phone);
      
      // Try to fetch user from backend database
      try {
        const response = await fetch(`${API_URL}/users?phone=${encodeURIComponent(formattedPhone)}`);
        
        if (response.ok) {
          const users = await response.json();
          
          if (users && Array.isArray(users)) {
            // STRICT FILTER (Client-side fix for potential API broad search)
            // Find the user that actually matches the phone number
            const dbUser = users.find((u: any) => this.formatPhoneNumber(u.phone) === formattedPhone);
            
            if (dbUser) {
              const country = this.detectCountry(phone);
              
              const user: User = {
                id: dbUser.id,
                name: dbUser.name,
                phone: dbUser.phone,
                country: country || 'saudi',
                gender: dbUser.gender,
                birthDate: dbUser.birthDate,
                age: dbUser.age,
                avatar: dbUser.avatar,
                createdAt: dbUser.createdAt,
              };
              
              await AsyncStorage.setItem('user', JSON.stringify(user));
              await AsyncStorage.setItem('isAuthenticated', 'true');
              this.currentUser = user;
              
              return { success: true, user };
            }
          }
        }
      } catch (error) {
        console.error('Backend user fetch error:', error);
      }
      
      // Fallback: Check local storage
      const storedUser = await AsyncStorage.getItem('user');
      
      if (storedUser) {
        const user: User = JSON.parse(storedUser);
        
        // Check if phone matches
        if (this.formatPhoneNumber(user.phone) === formattedPhone) {
          await AsyncStorage.setItem('isAuthenticated', 'true');
          this.currentUser = user;
          return { success: true, user };
        }
      }

      // If user not found, return error
      return { success: false, error: 'الحساب غير موجود. يرجى التسجيل أولاً' };
    } catch (error) {
      console.error('Sign In Error:', error);
      return { success: false, error: 'فشل تسجيل الدخول. يرجى المحاولة مرة أخرى' };
    }
  }

  // Sign out
  async signOut(): Promise<void> {
    try {
      await AsyncStorage.setItem('isAuthenticated', 'false');
      this.currentUser = null;
    } catch (error) {
      console.error('Sign Out Error:', error);
    }
  }

  // Check if user is authenticated
  async isAuthenticated(): Promise<boolean> {
    try {
      const isAuth = await AsyncStorage.getItem('isAuthenticated');
      return isAuth === 'true';
    } catch (error) {
      return false;
    }
  }

  // Get current user
  async getCurrentUser(): Promise<User | null> {
    try {
      if (this.currentUser) {
        return this.currentUser;
      }

      const storedUser = await AsyncStorage.getItem('user');
      if (storedUser) {
        this.currentUser = JSON.parse(storedUser);
        return this.currentUser;
      }

      return null;
    } catch (error) {
      console.error('Get Current User Error:', error);
      return null;
    }
  }

  // Update user profile
  async updateProfile(userId: string, updates: Partial<User>): Promise<{ success: boolean; user?: User; error?: string }> {
    try {
      let updatedUserObj = { ...this.currentUser, ...updates } as User;
      
      try {
        const response = await fetch(`${API_URL}/users/${userId}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(updates),
        });

        if (response.ok) {
          const apiUser = await response.json();
          updatedUserObj = { ...updatedUserObj, ...apiUser };
        } else {
          console.log('🔗 API returned non-ok status for update. Using local fallback.');
        }
      } catch (apiError) {
        console.log('🔗 API request failed for update. Using local fallback.', apiError);
      }

      // Update local storage
      const user: User = {
        id: updatedUserObj.id || userId,
        name: updatedUserObj.name,
        phone: updatedUserObj.phone,
        country: updatedUserObj.phone ? (this.detectCountry(updatedUserObj.phone) || 'saudi') : (updatedUserObj.country || 'saudi'),
        gender: updatedUserObj.gender,
        birthDate: updatedUserObj.birthDate,
        age: updatedUserObj.age,
        avatar: updatedUserObj.avatar,
        createdAt: updatedUserObj.createdAt || new Date().toISOString(),
      };

      await AsyncStorage.setItem('user', JSON.stringify(user));
      this.currentUser = user;

      return { success: true, user };
    } catch (error) {
      console.error('Update Profile Error:', error);
      return { success: false, error: 'حدث خطأ أثناء تحديث الملف الشخصي' };
    }
  }
}

export const authService = new AuthService();
