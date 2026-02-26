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
  Modal,
} from 'react-native';
import { KeyboardAvoidingWrapper } from '../../../components/mycomponent/KeyboardAvoidingWrapper';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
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

export default function CreateAdPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<AdCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(true);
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
  const [addingImage, setAddingImage] = useState(false); // Can keep or remove, used for loading indicator on button
  const [uploading, setUploading] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  useEffect(() => {
    checkAuth();
    loadCategories();
  }, []);

  const checkAuth = async () => {
    const currentUser = await authService.getCurrentUser();
    if (!currentUser) {
      if (Platform.OS === 'web') {
        const goToLogin = window.confirm('يجب تسجيل الدخول لنشر إعلان. هل تريد الذهاب لصفحة الحساب؟');
        if (goToLogin) {
          router.push('/account');
        } else {
          router.back();
        }
      } else {
        Alert.alert('تسجيل الدخول مطلوب', 'يجب تسجيل الدخول لنشر إعلان', [
          { text: 'إلغاء', onPress: () => router.back() },
          { text: 'تسجيل الدخول', onPress: () => router.push('/account') }
        ]);
      }
      return;
    }
    setUser(currentUser);
    setContactPhone(currentUser.phone || '');
    setContactWhatsApp(currentUser.phone || '');
  };

  const loadCategories = async () => {
    try {
      const cats = await classifiedAdsService.getCategories();
      setCategories(cats);
    } catch (error) {
      console.error('Failed to load categories:', error);
    } finally {
      setLoadingCategories(false);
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
    console.log('Validating Step 1:', { selectedCategory, titleLength: title.length, descLength: description.length });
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
    console.log('Validating Step 2:', { selectedCity, contactPhone });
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
    console.log('handleNext called, currentStep:', currentStep);
    if (currentStep === 1) {
      if (validateStep1()) {
        setCurrentStep(2);
      }
    } else if (currentStep === 2) {
      if (validateStep2()) {
        setCurrentStep(3);
      }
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
        { 
          text: 'الكاميرا', 
          onPress: () => pickImage(true)
        },
        { 
          text: 'معرض الصور', 
          onPress: () => pickImage(false)
        },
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
          allowsEditing: true, // Camera usually allows editing 1 photo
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
    console.log('handleSubmit called');
    if (!user) {
      showAlert('خطأ', 'يجب تسجيل الدخول أولاً');
      return;
    }

    if (!selectedCategory || !title.trim() || !description.trim() || !selectedCity || !contactPhone.trim()) {
      console.log('Validation failed in handleSubmit:', {
        selectedCategory,
        title: title.trim(),
        description: description.trim(),
        selectedCity,
        contactPhone: contactPhone.trim(),
      });
      showAlert('خطأ', 'يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    setLoading(true);
    console.log('Submitting ad...', { userId: user.id, categoryId: selectedCategory, title });
    
    try {
      const adData: CreateAdData = {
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

      console.log('Ad data ready for submission:', adData);
      const result = await classifiedAdsService.createAd(user.id, adData);
      console.log('Ad successfully created:', result);
      
      if (Platform.OS === 'web') {
        window.alert('تم نشر إعلانك بنجاح');
        router.replace('/ads/my-ads');
      } else {
        Alert.alert(
          'تم بنجاح',
          'تم نشر إعلانك بنجاح',
          [{ text: 'حسناً', onPress: () => router.replace('/ads/my-ads') }]
        );
      }
    } catch (error: any) {
      console.error('Failed to create ad:', error);
      showAlert('خطأ', error.message || 'فشل إنشاء الإعلان، يرجى التحقق من الاتصال بالإنترنت');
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

  const renderStep1 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>معلومات الإعلان الأساسية</Text>
      
      {/* Category Selection Dropdown */}
      <Text style={styles.label}>التصنيف *</Text>
      {loadingCategories ? (
        <ActivityIndicator color="#10B981" />
      ) : (
        <>
          <TouchableOpacity 
            style={styles.dropdownTrigger} 
            onPress={() => setIsCategoryModalOpen(true)}
          >
            <Ionicons name="chevron-down" size={20} color="#6B7280" />
            <View style={styles.selectedCategoryContainer}>
              {selectedCategory ? (
                <>
                  <Text style={styles.selectedCategoryName}>
                    {categories.find(c => c.id === selectedCategory)?.nameAr}
                  </Text>
                  <View style={[styles.miniIcon, { backgroundColor: categories.find(c => c.id === selectedCategory)?.color + '20' }]}>
                    <MaterialCommunityIcons 
                      name={getCategoryIcon(categories.find(c => c.id === selectedCategory)?.icon || null) as any} 
                      size={18} 
                      color={categories.find(c => c.id === selectedCategory)?.color} 
                    />
                  </View>
                </>
              ) : (
                <Text style={styles.placeholderText}>اختر التصنيف</Text>
              )}
            </View>
          </TouchableOpacity>

          <Modal
            visible={isCategoryModalOpen}
            transparent={true}
            animationType="slide"
            onRequestClose={() => setIsCategoryModalOpen(false)}
          >
            <TouchableOpacity 
              style={styles.modalOverlay} 
              activeOpacity={1} 
              onPress={() => setIsCategoryModalOpen(false)}
            >
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>اختر التصنيف</Text>
                  <TouchableOpacity onPress={() => setIsCategoryModalOpen(false)}>
                    <Ionicons name="close" size={24} color="#1F2937" />
                  </TouchableOpacity>
                </View>
                <ScrollView contentContainerStyle={styles.modalScroll}>
                  {categories.map((cat) => (
                    <TouchableOpacity
                      key={cat.id}
                      style={[
                        styles.dropdownItem,
                        selectedCategory === cat.id && styles.dropdownItemActive
                      ]}
                      onPress={() => {
                        setSelectedCategory(cat.id);
                        setIsCategoryModalOpen(false);
                      }}
                    >
                      <Ionicons 
                        name={selectedCategory === cat.id ? "radio-button-on" : "radio-button-off"} 
                        size={20} 
                        color={selectedCategory === cat.id ? "#10B981" : "#D1D5DB"} 
                      />
                      <View style={styles.dropdownItemContent}>
                        <Text style={[styles.dropdownItemText, selectedCategory === cat.id && styles.dropdownItemTextActive]}>
                          {cat.nameAr}
                        </Text>
                        <View style={[styles.itemIcon, { backgroundColor: cat.color + '15' }]}>
                          <MaterialCommunityIcons 
                            name={getCategoryIcon(cat.icon) as any} 
                            size={18} 
                            color={cat.color} 
                          />
                        </View>
                      </View>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </TouchableOpacity>
          </Modal>
        </>
      )}

      {/* Title */}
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

      {/* Description */}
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

      {/* Price */}
      <View style={styles.priceContainer}>
              <Text style={styles.label}>السعر</Text>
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

      {/* Negotiable */}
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

      {/* City */}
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

      {/* District */}
      <Text style={styles.label}>الحي (اختياري)</Text>
      <TextInput
        style={styles.input}
        placeholder="مثال: الروضة"
        value={district}
        onChangeText={setDistrict}
        textAlign="right"
      />

      {/* Contact Phone */}
      <Text style={styles.label}>رقم الهاتف *</Text>
      <TextInput
        style={styles.input}
        placeholder="05xxxxxxxx"
        value={contactPhone}
        onChangeText={setContactPhone}
        keyboardType="phone-pad"
        textAlign="right"
        //maxLength={10}
      />

      {/* Show Phone */}
      <View style={styles.switchRow}>
        <Switch
          value={showPhone}
          onValueChange={setShowPhone}
          trackColor={{ false: '#D1D5DB', true: '#10B981' }}
          thumbColor="#fff"
        />
        <Text style={styles.switchLabel}>إظهار رقم الهاتف في الإعلان</Text>
      </View>

      {/* WhatsApp */}
      <Text style={styles.label}>رقم الواتساب (اختياري)</Text>
      <TextInput
        style={styles.input}
        placeholder="05xxxxxxxx"
        value={contactWhatsApp}
        onChangeText={setContactWhatsApp}
        keyboardType="phone-pad"
        textAlign="right"
        //maxLength={10}
      />

      {/* Show WhatsApp */}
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
              onError={(e) => console.log('Image load error:', e.nativeEvent.error)}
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

      {/* Preview */}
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
      <KeyboardAvoidingWrapper 
        offset={Platform.OS === 'ios' ? 0 : 0}
      >
        <View style={{ height: 40 }} />
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Ionicons name="chevron-forward" size={28} color="#1F2937" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>نشر إعلان جديد</Text>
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
              onPress={() => {
                console.log('Publish button clicked!');
                handleSubmit();
              }}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Text style={styles.nextButtonText}>نشر الإعلان</Text>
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
    //textAlign: 'right',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    //marginBottom: 8,
    //textAlign: 'right',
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
    // borderColor removed
    backgroundColor: '#fff',
    minWidth: 90,
  },
  categoryCardActive: {
    // borderColor removed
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
  dropdownTrigger: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 20,
  },
  selectedCategoryContainer: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  selectedCategoryName: {
    fontSize: 15,
    color: '#1F2937',
    fontWeight: '500',
  },
  miniIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 15,
    color: '#9CA3AF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '70%',
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'right',
  },
  modalScroll: {
    padding: 16,
  },
  dropdownItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  dropdownItemActive: {
    backgroundColor: '#ECFDF5',
  },
  dropdownItemContent: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
  },
  dropdownItemText: {
    fontSize: 16,
    color: '#4B5563',
  },
  dropdownItemTextActive: {
    color: '#10B981',
    fontWeight: 'bold',
  },
  itemIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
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
