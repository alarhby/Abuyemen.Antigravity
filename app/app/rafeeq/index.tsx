import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';


export default function RafeeqDashboard() {
  const router = useRouter();
  const [mode, setMode] = useState<'PASSENGER' | 'DRIVER'>('PASSENGER');

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={{ height: 40 }} />
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-forward" size={24} color="#203044" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>رفيق الدرب</Text>
        <TouchableOpacity style={styles.profileButton}>
            <Ionicons name="person-circle-outline" size={32} color="#203044" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Mode Switcher */}
        <View style={styles.modeSwitcher}>
            <TouchableOpacity 
                style={[styles.modeButton, mode === 'PASSENGER' && styles.activeMode]}
                onPress={() => setMode('PASSENGER')}
            >
                <Ionicons name="person" size={20} color={mode === 'PASSENGER' ? '#fff' : '#4D5D73'} />
                <Text style={[styles.modeText, mode === 'PASSENGER' && styles.activeModeText]}>مسافر (راكب)</Text>
            </TouchableOpacity>
            <TouchableOpacity 
                style={[styles.modeButton, mode === 'DRIVER' && styles.activeDriverMode]}
                onPress={() => setMode('DRIVER')}
            >
                <Ionicons name="car" size={20} color={mode === 'DRIVER' ? '#fff' : '#4D5D73'} />
                <Text style={[styles.modeText, mode === 'DRIVER' && styles.activeModeText]}>سائق (كابتن)</Text>
            </TouchableOpacity>
        </View>

        {/* Welcome Banner */}
        <LinearGradient
            colors={mode === 'DRIVER' ? ['#006945', '#006945'] : ['#0050D4', '#0050D4']}
            style={styles.banner}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
        >
            <View>
                <Text style={styles.bannerTitle}>مرحباً بك في رفيق</Text>
                <Text style={styles.bannerSubtitle}>
                    {mode === 'DRIVER' 
                        ? 'أهلاً بك كشريك سائق، تصفح طلبات الشحن والركاب.'
                        : 'إلى أين تريد الذهاب اليوم؟ رفيقك في كل رحلة.'}
                </Text>
            </View>
            <Ionicons name={mode === 'DRIVER' ? "car-sport" : "map"} size={80} color="rgba(255,255,255,0.2)" style={styles.bannerIcon} />
        </LinearGradient>

        <View style={styles.actionsGrid}>
            {mode === 'PASSENGER' ? (
                <>
                    <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/rafeeq/search-trips')}>
                        <View style={[styles.iconContainer, { backgroundColor: '#EAF1FF' }]}>
                            <Ionicons name="search" size={32} color="#0050D4" />
                        </View>
                        <Text style={styles.actionTitle}>حجز رحلة</Text>
                        <Text style={styles.actionDesc}>ابحث عن مقعد شاغر</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/rafeeq/create-shipment')}>
                        <View style={[styles.iconContainer, { backgroundColor: '#E6FFF5' }]}>
                            <MaterialCommunityIcons name="package-variant" size={32} color="#006945" />
                        </View>
                        <Text style={styles.actionTitle}>إرسال طرد</Text>
                        <Text style={styles.actionDesc}>اشحن أماناتك بأمان</Text>
                    </TouchableOpacity>
                </>
            ) : (
                <>
                    <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/rafeeq/create-trip')}>
                        <View style={[styles.iconContainer, { backgroundColor: '#E6FFF5' }]}>
                            <Ionicons name="add-circle" size={32} color="#006945" />
                        </View>
                        <Text style={styles.actionTitle}>إضافة رحلة</Text>
                        <Text style={styles.actionDesc}>اعرض مقاعدك الشاغرة</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/rafeeq/shipments')}>
                        <View style={[styles.iconContainer, { backgroundColor: '#EAF1FF' }]}>
                            <MaterialCommunityIcons name="truck-delivery" size={32} color="#0050D4" />
                        </View>
                        <Text style={styles.actionTitle}>طلبات الشحن</Text>
                        <Text style={styles.actionDesc}>تصفح الشحنات المتاحة</Text>
                    </TouchableOpacity>
                </>
            )}
        </View>

        {/* Recent Activity Placeholder */}
        <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>النشاط الأخير</Text>
        </View>
        <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>لا يوجد نشاط حديث</Text>
        </View>

        <View style={{height: 40}} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6FF' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 15, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#DCE9FF' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#203044' },
  backButton: { padding: 8 },
  profileButton: { padding: 8 },
  content: { flex: 1, padding: 20 },
  
  modeSwitcher: { flexDirection: 'row', backgroundColor: '#EAF1FF', borderRadius: 16, padding: 4, marginBottom: 20 },
  modeButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 12, gap: 8 },
  activeMode: { backgroundColor: '#0050D4', shadowColor: '#0050D4', shadowOpacity: 0.2, shadowRadius: 4, elevation: 4 },
  activeDriverMode: { backgroundColor: '#006945', shadowColor: '#006945', shadowOpacity: 0.2, shadowRadius: 4, elevation: 4 },
  modeText: { fontSize: 14, fontWeight: '600', color: '#4D5D73' },
  activeModeText: { color: '#fff' },

  banner: { padding: 24, borderRadius: 24, marginBottom: 24, overflow: 'hidden', position: 'relative' },
  bannerTitle: { fontSize: 22, fontWeight: 'bold', color: '#fff', marginBottom: 8, textAlign: 'right' },
  bannerSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.9)', lineHeight: 20, textAlign: 'right' },
  bannerIcon: { position: 'absolute', left: -20, bottom: -20 },

  actionsGrid: { flexDirection: 'row', gap: 16, marginBottom: 24 },
  actionCard: { flex: 1, backgroundColor: '#fff', padding: 16, borderRadius: 20, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  iconContainer: { width: 56, height: 56, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  actionTitle: { fontSize: 16, fontWeight: 'bold', color: '#203044', marginBottom: 4 },
  actionDesc: { fontSize: 12, color: '#68788F', textAlign: 'center' },

  sectionHeader: { marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#203044', textAlign: 'right' },
  emptyState: { alignItems: 'center', padding: 40, backgroundColor: '#fff', borderRadius: 16, borderStyle: 'dashed', borderWidth: 1, borderColor: '#ddd' },
  emptyStateText: { color: '#68788F' }
});
