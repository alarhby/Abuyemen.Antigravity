import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Switch,
  Image,
  Platform,
} from 'react-native';
import { KeyboardAvoidingWrapper } from '../../../components/mycomponent/KeyboardAvoidingWrapper';
import * as ImagePicker from 'expo-image-picker';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { classifiedAdsService, AdCategory, CreateAdData } from '../../../src/services/classified-ads';
import { authService } from '../../../src/services/auth';

const CITIES = [
  'الرياض',
  'جدة',
  'مكة المكرمة',
  'المدينة المنورة',
  'الدمام',
  'الخبر',
  'الطائف',
  'تبوك',
  'بريدة',
  'خميس مشيط',
  'الهفوف',
  'المبرز',
  'حفر الباطن',
  'الجبيل',
  'الخرج',
  'أبها',
  'نجران',
  'ينبع',
  'صبيا',
  'الدوادمي',
  'صامطة',
  'وادي الدواسر',
  'الأحساء',
  'عرعر',
  'سكاكا',
  'جازان',
  'الباحة',
  'القريات',
  'القنفذة',
  'الزلفي',
];

export default function EditAdPage() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [categories, setCategories] = useState<AdCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  
  // Form state
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [isNegotiable, setIsNegotiable] = useState(false);
  const [selectedCity, setSelectedCity] = useState('');
  const [district, setDistrict] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactWhatsApp, setContactWhatsApp] = useState('');
  const [showPhone, setShowPhone] = useState(true);
  const [showWhatsApp, setShowWhatsApp] = useState(true);
  const [images, setImages] = useState<string[]>([]);
  const [currentStep, setCurrentStep] = useState(1);
  const [addingImage, setAddingImage] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    checkAuthAndLoadData();
  }, [id]);

  const checkAuthAndLoadData = async () => {
    try {
      const currentUser = await authService.getCurrentUser();
      if (!currentUser) {
        Alert.alert('خطأ', 'يجب تسجيل الدخول', [
          { text: 'حسناً', onPress: () => router.back() }
        ]);
        return;
      }
      setUser(currentUser);

      // Load Categories first or in parallel
      const cats = await classifiedAdsService.getCategories();
      setCategories(cats);

      // Load Ad Details
      if (id) {
        const ad = await classifiedAdsService.getAdById(id as string, false);
        
        // Check ownership
        if (ad.userId !== currentUser.id) {
          Alert.alert('خطأ', 'ليس لديك صلاحية لتعديل هذا الإعلان', [
            { text: 'حسناً', onPress: () => router.back() }
          ]);
          return;
        }

        // Populate Form
        setSelectedCategory(ad.categoryId);
        setTitle(ad.title);
        setDescription(ad.description);
        setPrice(ad.price ? ad.price.toString() : '');
        setIsNegotiable(ad.isNegotiable);
        setSelectedCity(ad.city);
        setDistrict(ad.district || '');
        setContactPhone(ad.contactPhone || currentUser.phone || '');
        setContactWhatsApp(ad.contactWhatsApp || '');
        setShowPhone(ad.showPhone);
        setShowWhatsApp(ad.showWhatsApp);
        // Map images to URLs
        setImages(ad.images.map(img => img.url));
      }
    } catch (error) {
      console.error('Failed to load data:', error);
      Alert.alert('خطأ', 'فشل تحميل بيانات الإعلان');
      router.back();
    } finally {
      setInitialLoading(false);
    }
  };

  const showAlert = (title: string, message: string, buttons?: { text: string; onPress?: () => void }[]) => {
    if (Platform.OS === 'web') {
      window.alert(`${title}: ${message}`);
      if (buttons && buttons.length > 0 && buttons[0].onPress) {
        buttons[0].onPress();
      }
    } else {
      Alert.alert(title, message, buttons);
    }
  };

  const validateStep1 = () => {
    if (!selectedCategory) {
      showAlert('خطأ', 'يرجى اختيار التصنيف');
      return false;
    }
    if (!title.trim() || title.length < 5) {
      showAlert('خطأ', 'يرجى إدخال عنوان للإعلان (5 أحرف على الأقل)');
      return false;
    }
    if (!description.trim() || description.length < 20) {
      showAlert('خطأ', 'يرجى إدخال وصف للإعلان (20 حرف على الأقل)');
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    if (!selectedCity) {
      showAlert('خطأ', 'يرجى اختيار المدينة');
      return false;
    }
    if (!contactPhone.trim()) {
      showAlert('خطأ', 'يرجى إدخال رقم الهاتف');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (currentStep === 1) {
      if (validateStep1()) setCurrentStep(2);
    } else if (currentStep === 2) {
      if (validateStep2()) setCurrentStep(3);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      router.back();
    }
  };

  const handleAddImage = () => {
    if (images.length >= 10) {
      showAlert('تنبيه', 'لا يمكنك إضافة أكثر من 10 صور');
      return;
    }

    if (Platform.OS === 'web') {
      pickImage(false);
    } else {
      Alert.alert('إضافة صورة', 'اختر مصدر الصورة:', [
        { text: 'إلغاء', style: 'cancel' },
        { text: 'الكاميرا', onPress: () => pickImage(true) },
        { text: 'معرض الصور', onPress: () => pickImage(false) },
      ]);
    }
  };

  const pickImage = async (useCamera: boolean) => {
    try {
      let result;
      if (useCamera) {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          showAlert('تنبيه', 'نحتاج إلى إذن الوصول للكاميرا');
          return;
        }
        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          quality: 0.7,
        });
      } else {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          showAlert('تنبيه', 'نحتاج إلى إذن الوصول للصور');
          return;
        }
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsMultipleSelection: true,
          selectionLimit: 10 - images.length,
          quality: 0.7,
        });
      }

      if (!result.canceled) {
        uploadImages(result.assets);
      }
    } catch (error) {
      console.error('Image picker error:', error);
      showAlert('خطأ', 'حدث خطأ أثناء اختيار الصور');
    }
  };

  const uploadImages = async (assets: ImagePicker.ImagePickerAsset[]) => {
    setAddingImage(true);
    setUploading(true);
    const newImages = [...images];
    let successCount = 0;

    try {
      for (const asset of assets) {
        if (newImages.length >= 10) break;
        try {
          const uploadedUrl = await classifiedAdsService.uploadImage({
            uri: asset.uri,
            name: asset.fileName || `ad_img_${Date.now()}.jpg`,
            type: asset.mimeType || 'image/jpeg',
          });
          newImages.push(uploadedUrl);
          successCount++;
        } catch (error) {
          console.error('Failed to upload image:', error);
        }
      }
      setImages(newImages);
      if (successCount < assets.length) {
        showAlert('تنبيه', 'تم رفع بعض الصور فقط');
      }
    } catch (error) {
      console.error('Upload process error:', error);
      showAlert('خطأ', 'حدث خطأ أثناء رفع الصور');
    } finally {
      setAddingImage(false);
      setUploading(false);
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!user) return;
    
    if (!selectedCategory || !title.trim() || !description.trim() || !selectedCity || !contactPhone.trim()) {
      showAlert('خطأ', 'يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    setLoading(true);
    try {
      const adData: Partial<CreateAdData> = {
        categoryId: selectedCategory,
        title: title.trim(),
        description: description.trim(),
        price: price ? parseFloat(price) : undefined,
        currency: 'SAR',
        isNegotiable,
        city: selectedCity,
        district: district.trim() || undefined,
        contactPhone: contactPhone.trim(),
        contactWhatsApp: contactWhatsApp.trim() || undefined,
        showPhone,
        showWhatsApp,
        images: images.length > 0 ? images : undefined,
      };

      await classifiedAdsService.updateAd(id as string, user.id, adData);
      
      if (Platform.OS === 'web') {
        window.alert('تم تحديث الإعلان بنجاح');
        router.back();
      } else {
        Alert.alert(
          'تم بنجاح',
          'تم تحديث الإعلان بنجاح',
          [{ text: 'حسناً', onPress: () => router.back() }]
        );
      }
    } catch (error: any) {
      console.error('Failed to update ad:', error);
      showAlert('خطأ', error.message || 'فشل تحديث الإعلان');
    } finally {
      setLoading(false);
    }
  };

  const getCategoryIcon = (iconName: string | null) => {
    const iconMap: { [key: string]: string } = {
      'home': 'home',
      'car': 'car',
      'laptop': 'laptop',
      'sofa': 'sofa',
      'tshirt': 'tshirt',
      'briefcase': 'briefcase',
      'tools': 'tools',
      'paw': 'paw',
      'utensils': 'food',
      'box': 'cube',
    };
    return iconMap[iconName || ''] || 'tag';
  };

  if (initialLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#10B981" />
      </View>
    );
  }

  const renderStep1 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>معلومات الإعلان الأساسية</Text>
      
      <Text style={styles.label}>التصنيف *</Text>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesContainer}
      >
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={[
              styles.categoryCard,
              selectedCategory === cat.id && styles.categoryCardActive,
            ]}
            onPress={() => setSelectedCategory(cat.id)}
          >
            <View style={[styles.categoryIcon, { backgroundColor: cat.color + '20' }]}>
              <MaterialCommunityIcons 
                name={getCategoryIcon(cat.icon) as any} 
                size={24} 
                color={cat.color} 
              />
            </View>
            <Text style={[styles.categoryName, selectedCategory === cat.id && styles.categoryNameActive]}>
              {cat.nameAr}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.label}>عنوان الإعلان *</Text>
      <TextInput
        style={styles.input}
        placeholder="مثال: iPhone 14 Pro Max 256GB"
        value={title}
        onChangeText={setTitle}
        maxLength={100}
        textAlign="right"
      />
      <Text style={styles.charCount}>{title.length}/100</Text>

      <Text style={styles.label}>الوصف *</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="صف السلعة بالتفصيل..."
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={5}
        textAlignVertical="top"
        textAlign="right"
      />
      <Text style={styles.charCount}>{description.length} حرف</Text>

      <Text style={styles.label}>السعر</Text>
      <View style={styles.priceContainer}>
        <TextInput
          style={[styles.input, styles.priceInput]}
          placeholder="0.00"
          value={price}
          onChangeText={setPrice}
          keyboardType="decimal-pad"
          textAlign="right"
        />
        <Text style={styles.currency}>ريال</Text>
      </View>

      <View style={styles.switchRow}>
        <Switch
          value={isNegotiable}
          onValueChange={setIsNegotiable}
          trackColor={{ false: '#D1D5DB', true: '#10B981' }}
          thumbColor="#fff"
        />
        <Text style={styles.switchLabel}>السعر قابل للتفاوض</Text>
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>معلومات التواصل والموقع</Text>

      <Text style={styles.label}>المدينة *</Text>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.citiesContainer}
      >
        {CITIES.map((city) => (
          <TouchableOpacity
            key={city}
            style={[
              styles.cityChip,
              selectedCity === city && styles.cityChipActive
            ]}
            onPress={() => setSelectedCity(city)}
          >
            <Text style={[styles.cityText, selectedCity === city && styles.cityTextActive]}>
              {city}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.label}>الحي (اختياري)</Text>
      <TextInput
        style={styles.input}
        placeholder="مثال: الروضة"
        value={district}
        onChangeText={setDistrict}
        textAlign="right"
      />

      <Text style={styles.label}>رقم الهاتف *</Text>
      <TextInput
        style={styles.input}
        placeholder="05xxxxxxxx"
        value={contactPhone}
        onChangeText={setContactPhone}
        keyboardType="phone-pad"
        textAlign="right"
        maxLength={10}
      />

      <View style={styles.switchRow}>
        <Switch
          value={showPhone}
          onValueChange={setShowPhone}
          trackColor={{ false: '#D1D5DB', true: '#10B981' }}
          thumbColor="#fff"
        />
        <Text style={styles.switchLabel}>إظهار رقم الهاتف في الإعلان</Text>
      </View>

      <Text style={styles.label}>رقم الواتساب (اختياري)</Text>
      <TextInput
        style={styles.input}
        placeholder="05xxxxxxxx"
        value={contactWhatsApp}
        onChangeText={setContactWhatsApp}
        keyboardType="phone-pad"
        textAlign="right"
        maxLength={10}
      />

      <View style={styles.switchRow}>
        <Switch
          value={showWhatsApp}
          onValueChange={setShowWhatsApp}
          trackColor={{ false: '#D1D5DB', true: '#10B981' }}
          thumbColor="#fff"
        />
        <Text style={styles.switchLabel}>إظهار واتساب في الإعلان</Text>
      </View>
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>إضافة الصور</Text>
      
      <Text style={styles.label}>صور الإعلان (اختياري)</Text>
      <Text style={styles.hint}>أضف صور واضحة للسلعة لزيادة فرص البيع</Text>

      <View style={styles.imagesContainer}>
        {images.map((img, index) => (
          <View key={`img-${index}`} style={styles.imageWrapper}>
            <Image 
              source={{ uri: img }} 
              style={styles.image}
              resizeMode="cover"
            />
            <TouchableOpacity 
              style={styles.removeImageButton}
              onPress={() => handleRemoveImage(index)}
              activeOpacity={0.7}
            >
              <Ionicons name="close-circle" size={24} color="#EF4444" />
            </TouchableOpacity>
          </View>
        ))}
        
        {images.length < 10 && (
          <TouchableOpacity 
            style={[styles.addImageButton, addingImage && styles.addImageButtonDisabled]} 
            onPress={handleAddImage}
            activeOpacity={0.7}
            disabled={addingImage}
          >
            {addingImage ? (
              <ActivityIndicator size="small" color="#10B981" />
            ) : (
              <>
                <Ionicons name="camera" size={32} color="#9CA3AF" />
                <Text style={styles.addImageText}>إضافة صورة</Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.imageCount}>{images.length}/10 صور</Text>

      <View style={styles.previewSection}>
        <Text style={styles.previewTitle}>معاينة الإعلان</Text>
        <View style={styles.previewCard}>
          <Text style={styles.previewCategory}>
            {categories.find(c => c.id === selectedCategory)?.nameAr}
          </Text>
          <Text style={styles.previewTitleText}>{title}</Text>
          <Text style={styles.previewPrice}>
            {price ? `${price} ريال ${isNegotiable ? '(قابل للتفاوض)' : ''}` : 'السعر غير محدد'}
          </Text>
          <Text style={styles.previewLocation}>{selectedCity}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      <KeyboardAvoidingWrapper offset={Platform.OS === 'ios' ? 0 : 0}>
        <View style={{ height: 40 }} />
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Ionicons name="chevron-forward" size={28} color="#1F2937" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>تعديل الإعلان</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Progress */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${(currentStep / 3) * 100}%` }]} />
          </View>
          <Text style={styles.progressText}>الخطوة {currentStep} من 3</Text>
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
          
          <View style={{ height: 100 }} />
        </ScrollView>

        {/* Bottom Actions */}
        <View style={styles.bottomBar}>
          {currentStep < 3 ? (
            <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
              <Text style={styles.nextButtonText}>التالي</Text>
              <Ionicons name="chevron-back" size={20} color="#fff" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity 
              style={[styles.nextButton, loading && styles.nextButtonDisabled]} 
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Text style={styles.nextButtonText}>حفظ التغييرات</Text>
                  <Ionicons name="checkmark" size={20} color="#fff" />
                </>
              )}
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingWrapper>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  progressContainer: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  stepContent: {
    padding: 20,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 20,
    textAlign: 'right',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    textAlign: 'right',
  },
  hint: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 12,
    textAlign: 'right',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: '#1F2937',
    textAlign: 'right',
  },
  textArea: {
    height: 120,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'left',
    marginTop: 4,
    marginBottom: 16,
  },
  categoriesContainer: {
    paddingVertical: 8,
    gap: 12,
  },
  categoryCard: {
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 0, 
    backgroundColor: '#fff',
    minWidth: 90,
  },
  categoryCardActive: {
    backgroundColor: '#ECFDF5',
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 12,
    color: '#4B5563',
    fontWeight: '500',
  },
  categoryNameActive: {
    color: '#10B981',
    fontWeight: 'bold',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  priceInput: {
    flex: 1,
  },
  currency: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 12,
    marginVertical: 16,
  },
  switchLabel: {
    fontSize: 14,
    color: '#374151',
  },
  citiesContainer: {
    paddingVertical: 8,
    gap: 8,
    marginBottom: 16,
  },
  cityChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cityChipActive: {
    backgroundColor: '#ECFDF5',
    borderColor: '#10B981',
  },
  cityText: {
    fontSize: 14,
    color: '#4B5563',
  },
  cityTextActive: {
    color: '#10B981',
    fontWeight: '600',
  },
  imagesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 12,
  },
  imageWrapper: {
    position: 'relative',
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 12,
  },
  removeImageButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  addImageButton: {
    width: 100,
    height: 100,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  addImageButtonDisabled: {
    opacity: 0.7,
  },
  addImageText: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
  },
  imageCount: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 12,
    textAlign: 'right',
  },
  previewSection: {
    marginTop: 24,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
    textAlign: 'right',
  },
  previewCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  previewCategory: {
    fontSize: 12,
    color: '#10B981',
    fontWeight: '600',
    marginBottom: 8,
  },
  previewTitleText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'right',
  },
  previewPrice: {
    fontSize: 14,
    color: '#059669',
    fontWeight: '600',
    marginBottom: 4,
    textAlign: 'right',
  },
  previewLocation: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'right',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingBottom: 32,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#10B981',
    paddingVertical: 16,
    borderRadius: 12,
  },
  nextButtonDisabled: {
    opacity: 0.7,
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
