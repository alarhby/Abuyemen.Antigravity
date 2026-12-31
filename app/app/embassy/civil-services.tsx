import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, LayoutAnimation, Platform, UIManager } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { CustomHeader } from '../../components/mycomponent/CustomHeader';
import { BottomNav } from '../../components/mycomponent/BottomNav';

const { width } = Dimensions.get('window');

if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

interface ServiceItem {
  id: string;
  title: string;
  description?: string;
  requirements?: string[];
  icon: string;
  iconLibrary: 'Ionicons' | 'MaterialCommunityIcons';
  color: string;
}

export default function CivilServices() {
  const router = useRouter();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const services: ServiceItem[] = [
    {
      id: 'foreign-marriage',
      title: 'زواج من أجنبية/أجنبي',
      description: 'خدمة تتيح للمواطنين تقديم طلب الموافقة على الزواج من غير اليمنيين وتوثيقها رسمياً لدى الجهات المختصة.',
      requirements: [
        'نسخة ملونة من الهوية الوطنية (سارية)',
        'إثبات السكن الحالي في المملكة',
        'تعريف بالراتب أو شهادة دخل',
        'موافقة ولي الأمر للزوجة'
      ],
      icon: 'heart',
      iconLibrary: 'MaterialCommunityIcons',
      color: '#006945',
    },
    {
      id: 'support-requests',
      title: 'طلبات الإعالة',
      description: 'نقل كفالة الأب إذا تجاوز سن الستين، او الأم أو الأخت إذا توفى زوجها أو طلقت من زوجها وترغب في نقل كفالتها على ذويها.',
      requirements: [
        'حضور العائل للتوقيع',
        'صورة الجواز والاقامة+الاصل للمطابقة',
        'صور الاقامات+الجوازات للمعالين والإقامة',
        'صورة شهادة وفاة (الاب) +صك حصر الورثة'
      ],
      icon: 'account-group',
      iconLibrary: 'MaterialCommunityIcons',
      color: '#006945',
    },
    {
      id: 'proof-kinship',
      title: 'إثبات صلة القرابة',
      description: 'تثبت بأن هناك صلة قرابة بين أثنين بناءاً على شهادة الشهود، وهي لمن لايوجد لديه شهادة ميلاد، أو أخ من الأم، أو أخ من الرضاعة.',
      requirements: [
        'حضور المعني بالأمر للتوقيع',
        'صورة الجواز والاقامة للطرفين في صلة القرابة'
      ],
      icon: 'account-multiple',
      iconLibrary: 'MaterialCommunityIcons',
      color: '#006945',
    },
    {
      id: 'celibacy',
      title: 'شهادة عزوبية',
      description: 'شهادة من القنصلية تفيد بأن صاحبها أعزب، ولم يسبق له الزواج من قبل.',
      requirements: [
        'حضور المعني بالأمر',
        'صورة من الجواز + الإقامة'
      ],
      icon: 'account',
      iconLibrary: 'MaterialCommunityIcons',
      color: '#006945',
    },
    {
      id: 'proof-marriage',
      title: 'إثبات زواج',
      description: 'تثبت الزواج بعد فقدان أصل عقد النكاح السابق، أو لمن لم يقم بإستخراج عقد النكاح، أو لمن يعمد عقد النكاح السابق في الجهات المعنية في اليمن.',
      requirements: [
        'أن يكون الزوجان يمنيين',
        'أن يكون الزوجان مقيمين او تأشيرة زيارة',
        'حضور الزوج+الزوجة',
        'صورة الجواز +الاقامة (للزوج والزوجة)',
        'صورة شهادات ميلاد الابناء أو تبيلغ الولادة'
      ],
      icon: 'medal-outline',
      iconLibrary: 'MaterialCommunityIcons',
      color: '#006945',
    },
  ];

  const toggleExpand = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={{ height: 40 }} />
      
      <CustomHeader 
        path={['الرئيسية', 'الخدمات القنصلية', 'الأحوال المدنية']}
      />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Title Section */}
        <View style={styles.titleSection}>
          <Text style={styles.mainTitle}>خدمات الأحوال المدنية</Text>
          <Text style={styles.subtitle}>
            يرجى اختيار الخدمة المطلوبة لبدء الإجراءات القانونية
          </Text>
        </View>

        {/* Services List */}
        <View style={styles.listContainer}>
          {services.map((service) => (
            <View key={service.id} style={[styles.accordionItem, expandedId === service.id && styles.expandedItem]}>
              <TouchableOpacity 
                style={styles.accordionHeader}
                onPress={() => toggleExpand(service.id)}
                activeOpacity={0.7}
              >
                <Ionicons 
                  name={expandedId === service.id ? "chevron-up" : "chevron-down"} 
                  size={20} 
                  color="#68788F" 
                />
                
                <View style={styles.headerRight}>
                  <Text style={[styles.serviceTitle, expandedId === service.id && styles.activeTitle]}>
                    {service.title}
                  </Text>
                  <View style={[styles.iconBox, { backgroundColor: expandedId === service.id ? '#006945' : '#EAF1FF' }]}>
                    {service.iconLibrary === 'MaterialCommunityIcons' ? (
                      <MaterialCommunityIcons name={service.icon as any} size={22} color={expandedId === service.id ? '#fff' : '#006945'} />
                    ) : (
                      <Ionicons name={service.icon as any} size={22} color={expandedId === service.id ? '#fff' : '#006945'} />
                    )}
                  </View>
                </View>
              </TouchableOpacity>

              {expandedId === service.id && (
                <View style={styles.accordionContent}>
                  {service.description && (
                    <Text style={styles.descriptionText}>{service.description}</Text>
                  )}
                  
                  {service.requirements && (
                    <View style={styles.requirementsBox}>
                      <View style={styles.requirementsHeader}>
                        <Text style={styles.requirementsTitle}>المتطلبات:</Text>
                        <MaterialCommunityIcons name="format-list-bulleted-type" size={18} color="#203044" />
                      </View>
                      
                      {service.requirements.map((req, index) => (
                        <View key={index} style={styles.requirementItem}>
                          <Text style={styles.requirementText}>{req}</Text>
                          <View style={styles.bulletPoint} />
                        </View>
                      ))}
                    </View>
                  )}    
                </View>
              )}
            </View>
          ))}
        </View>
        
        <View style={{ height: 40 }} />
      </ScrollView>

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6FF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  titleSection: {
    marginTop: 24,
    marginBottom: 24,
    alignItems: 'flex-end',
  },
  mainTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#203044',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#4D5D73',
    textAlign: 'right',
  },
  listContainer: {
    gap: 16,
  },
  accordionItem: {
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EAF1FF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  expandedItem: {
    borderColor: '#006945',
    borderWidth: 1.5,
  },
  accordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    justifyContent: 'space-between',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  serviceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#203044',
  },
  activeTitle: {
    color: '#006945',
    fontWeight: 'bold',
  },
  accordionContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: '#EAF1FF',
    paddingTop: 16,
  },
  descriptionText: {
    fontSize: 14,
    color: '#4D5D73',
    lineHeight: 22,
    textAlign: 'right',
    marginBottom: 5,
  },
  requirementsBox: {
    backgroundColor: '#F4F6FF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 5,
  },
  requirementsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: 12,
    gap: 8,
  },
  requirementsTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#203044',
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: 8,
    gap: 10,
  },
  requirementText: {
    fontSize: 13,
    color: '#4D5D73',
    textAlign: 'right',
  },
  bulletPoint: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#006945',
  },
  startButton: {
    backgroundColor: '#006945',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#006945',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  startButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
