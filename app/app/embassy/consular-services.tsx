import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, Linking, LayoutAnimation, Platform, UIManager } from 'react-native';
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

interface AttachmentItem {
  id: string;
  title: string;
  officialName: string;
  role: string;
  phone: string;
  extension: string;
  email: string;
  icon: string;
}

export default function ConsularServices() {
  const router = useRouter();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const attachments: AttachmentItem[] = [
    {
      id: 'cultural',
      title: 'الملحقية الثقافية',
      officialName: 'د. طه حسين هديل',
      role: 'مستشار ثقافي',
      phone: '0114881769',
      extension: '302',
      email: 'Yemen-case@yemenembassy-sa.org',
      icon: 'school-outline',
    },
    {
      id: 'commercial',
      title: 'الملحقية التجارية',
      officialName: 'المستشار/ رافع عبدالواحد الربيعي',
      role: 'المستشار التجاري',
      phone: '0114832148',
      extension: '409',
      email: 'commercial.atch@yemenembassy-sa.org',
      icon: 'briefcase-outline',
    },
    {
      id: 'health',
      title: 'الملحقية الصحية',
      officialName: 'د. محمد عبده القباطي',
      role: 'الملحق الصحي',
      phone: '0114832148',
      extension: '308',
      email: 'health.atch@yemenembassy-sa.org',
      icon: 'medical-bag',
    },
    {
      id: 'media',
      title: 'الملحقية الإعلامية',
      officialName: 'أ. صالح البيضاني',
      role: 'الملحق الإعلامي',
      phone: '0114832148',
      extension: '301',
      email: 'media.atch@yemenembassy-sa.org',
      icon: 'newspaper-variant-outline',
    },
    {
      id: 'military',
      title: 'الملحقية العسكرية',
      officialName: 'عميد ركن/ يحيى الوعيل',
      role: 'الملحق العسكري',
      phone: '0114832148',
      extension: '304',
      email: 'military.atch@yemenembassy-sa.org',
      icon: 'shield-account-outline',
    },
    {
      id: 'security',
      title: 'الملحقية الأمنية والشرطية',
      officialName: 'د. عبدالقوي جميل',
      role: 'الملحق الأمني',
      phone: '0114832148',
      extension: '306',
      email: 'security.atch@yemenembassy-sa.org',
      icon: 'police-badge-outline',
    },
    {
      id: 'expatriates',
      title: 'ملحقية شؤون المغتربين',
      officialName: 'إدارة شؤون المغتربين',
      role: 'خدمة وقنصلية المغتربين',
      phone: '0114881769',
      extension: '318',
      email: 'expatriates@yemenembassy-sa.org',
      icon: 'account-group-outline',
    },
  ];

  const toggleExpand = (id: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedId(expandedId === id ? null : id);
  };

  const handleCall = (phone: string) => {
    Linking.openURL(`tel:${phone}`);
  };

  const handleEmail = (email: string) => {
    Linking.openURL(`mailto:${email}`);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={{ height: 40 }} />
      
      <CustomHeader 
        path={['الرئيسية', 'الملحقيات المعتمدة']}
      />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Title Section */}
        <View style={styles.titleSection}>
          <Text style={styles.mainTitle}>دليل الملحقيات</Text>
          <Text style={styles.subtitle}>
            معلومات التواصل المباشر مع الملحقيات والدوائر الفنية بالسفارة اليمنية بالرياض
          </Text>
        </View>

        {/* List Section */}
        <View style={styles.listContainer}>
          {attachments.map((item) => (
            <View key={item.id} style={[styles.accordionItem, expandedId === item.id && styles.expandedItem]}>
              <TouchableOpacity 
                style={styles.accordionHeader} 
                onPress={() => toggleExpand(item.id)}
                activeOpacity={0.7}
              >
                <Ionicons name={expandedId === item.id ? "chevron-up" : "chevron-down"} size={20} color="#94A3B8" />
                <View style={styles.headerRight}>
                  <Text style={[styles.headerTitle, expandedId === item.id && styles.activeHeaderText]}>{item.title}</Text>
                  <View style={[styles.miniIconBox, { backgroundColor: expandedId === item.id ? '#059669' : '#F1F5F9' }]}>
                     <MaterialCommunityIcons name={item.icon as any} size={20} color={expandedId === item.id ? '#fff' : '#059669'} />
                  </View>
                </View>
              </TouchableOpacity>

              {expandedId === item.id && (
                <View style={styles.accordionContent}>
                    {/* Contact Card Design from Screenshot */}
                    <View style={styles.contactCard}>
                        <View style={styles.contactInfoSection}>
                            <View style={styles.profileRow}>
                                <View style={styles.profileDetails}>
                                    <Text style={styles.officialName}>{item.officialName}</Text>
                                    <Text style={styles.roleText}>{item.role}</Text>
                                </View>
                                <View style={styles.avatarContainer}>
                                    <Ionicons name="person" size={36} color="#059669" />
                                </View>
                            </View>

                            <View style={styles.infoLine}>
                                <Text style={styles.infoValue}>{item.email}</Text>
                                <Ionicons name="mail" size={20} color="#059669" />
                            </View>

                            <View style={styles.infoLine}>
                                <View style={styles.extBadge}>
                                    <Text style={styles.extText}>تحويلة {item.extension}</Text>
                                </View>
                                <Text style={styles.infoValue}>{item.phone}</Text>
                                <MaterialCommunityIcons name="cellphone" size={20} color="#059669" />
                            </View>

                            <View style={styles.buttonRow}>
                                <TouchableOpacity 
                                    style={styles.filledButton} 
                                    onPress={() => handleCall(item.phone)}
                                >
                                    <Ionicons name="call" size={18} color="#fff" />
                                    <Text style={styles.filledButtonText}>اتصال الآن</Text>
                                </TouchableOpacity>

                                <TouchableOpacity 
                                    style={styles.outlineButton}
                                    onPress={() => handleEmail(item.email)}
                                >
                                    <MaterialCommunityIcons name="at" size={20} color="#059669" />
                                    <Text style={styles.outlineButtonText}>إرسال بريد</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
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
    backgroundColor: '#F8F9FA',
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
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'right',
    lineHeight: 22,
  },
  listContainer: {
    gap: 16,
  },
  accordionItem: {
    backgroundColor: '#fff',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  expandedItem: {
    borderColor: '#059669',
    borderWidth: 1.5,
  },
  accordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#334155',
  },
  activeHeaderText: {
    color: '#059669',
  },
  miniIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  accordionContent: {
    paddingHorizontal: 12,
    paddingBottom: 16,
    paddingTop: 0,
  },
  contactCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    overflow: 'hidden',
  },
  contactHeader: {
    backgroundColor: '#064E3B',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  contactHeaderTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  contactInfoSection: {
    padding: 16,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: 24,
  },
  profileDetails: {
    flex: 1,
    marginRight: 16,
    alignItems: 'flex-end',
  },
  avatarContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#D1FAE5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  officialName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  roleText: {
    fontSize: 14,
    color: '#64748B',
  },
  infoLine: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'flex-end',
    marginBottom: 16,
    gap: 12,
  },
  infoValue: {
    flex: 1,
    fontSize: 14,
    color: '#334155',
    fontWeight: '500',
    textAlign: 'right',
  },
  extBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 8,
  },
  extText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: 'bold',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
  },
  filledButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#10B981',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  filledButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  outlineButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#10B981',
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  outlineButtonText: {
    color: '#10B981',
    fontSize: 15,
    fontWeight: 'bold',
  },
});
