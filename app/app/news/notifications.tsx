import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, Alert, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { theme } from '../../theme';
import { useNotificationStore, AppNotification } from '../../src/services/notificationStore';
import { BottomNavNews } from '../../components/mycomponent/BottomNavNews';
import { LinearGradient } from 'expo-linear-gradient';

export default function NotificationsScreen() {
  const router = useRouter();
  const { notifications, markAsRead, markAllAsRead, clearNotifications } = useNotificationStore();

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleNotificationPress = (notification: AppNotification) => {
    // Mark as read
    markAsRead(notification.id);

    // Redirect to news article if newsId is available
    if (notification.data?.newsId) {
      router.push(`/news/${notification.data.newsId}`);
    }
  };

  const handleMarkAllRead = () => {
    if (unreadCount === 0) return;
    markAllAsRead();
  };

  const handleClearAll = () => {
    if (notifications.length === 0) return;

    Alert.alert(
      'مسح الإشعارات',
      'هل أنت متأكد من مسح جميع الإشعارات؟ لا يمكن التراجع عن هذا الإجراء.',
      [
        { text: 'إلغاء', style: 'cancel' },
        { text: 'مسح الكل', style: 'destructive', onPress: () => clearNotifications() }
      ],
      { cancelable: true }
    );
  };

  // Arabic relative time formatter
  const formatArabicTime = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);

      if (diffMins < 1) return 'الآن';
      if (diffMins === 1) return 'منذ دقيقة';
      if (diffMins === 2) return 'منذ دقيقتين';
      if (diffMins < 11) return `منذ ${diffMins} دقائق`;
      if (diffMins < 60) return `منذ ${diffMins} دقيقة`;
      
      if (diffHours === 1) return 'منذ ساعة';
      if (diffHours === 2) return 'منذ ساعتين';
      if (diffHours < 11) return `منذ ${diffHours} ساعات`;
      if (diffHours < 24) return `منذ ${diffHours} ساعة`;

      if (diffDays === 1) return 'أمس';
      if (diffDays === 2) return 'منذ يومين';
      if (diffDays < 11) return `منذ ${diffDays} أيام`;
      return date.toLocaleDateString('ar-YE', { day: 'numeric', month: 'long' });
    } catch (e) {
      return '';
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <LinearGradient
        colors={['#F9FAFB', '#F3F4F6']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-forward" size={24} color="#374151" />
          </TouchableOpacity>
          
          <Text style={styles.headerTitle}>الإشعارات</Text>
          
          <View style={{ width: 40 }} /> {/* Spacer to align title in center */}
        </View>

        {/* Info & Actions bar */}
        <View style={styles.actionBar}>
          <Text style={styles.unreadCountText}>
            {unreadCount > 0 ? `لديك ${unreadCount} إشعار غير مقروء` : 'لا توجد إشعارات جديدة'}
          </Text>
          
          <View style={styles.actionButtons}>
            {unreadCount > 0 && (
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={handleMarkAllRead}
              >
                <Ionicons name="checkmark-done-outline" size={16} color="#10B981" />
                <Text style={styles.actionBtnTextGreen}>تحديد كمقروء</Text>
              </TouchableOpacity>
            )}
            
            {notifications.length > 0 && (
              <TouchableOpacity
                style={[styles.actionBtn, styles.deleteBtn]}
                onPress={handleClearAll}
              >
                <Ionicons name="trash-outline" size={16} color="#EF4444" />
                <Text style={styles.actionBtnTextRed}>مسح الكل</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </LinearGradient>

      {/* Main List */}
      <ScrollView 
        contentContainerStyle={[
          styles.listContainer, 
          notifications.length === 0 && styles.emptyListContainer
        ]}
        showsVerticalScrollIndicator={false}
      >
        {notifications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconBg}>
              <Ionicons name="notifications-off-outline" size={48} color="#D1D5DB" />
            </View>
            <Text style={styles.emptyTitle}>لا توجد إشعارات</Text>
            <Text style={styles.emptySubtitle}>
              ستظهر هنا آخر الأخبار العاجلة والإشعارات العامة فور إرسالها
            </Text>
          </View>
        ) : (
          notifications.map((notification) => {
            const isUnread = !notification.read;
            const hasLink = !!notification.data?.newsId;

            return (
              <TouchableOpacity
                key={notification.id}
                style={[
                  styles.notificationCard,
                  isUnread && styles.unreadCard,
                ]}
                onPress={() => handleNotificationPress(notification)}
                activeOpacity={0.8}
              >
                <View style={styles.cardContent}>
                  {/* Indicator & Icon */}
                  <View style={styles.iconWrapper}>
                    <View style={[
                      styles.iconBg,
                      isUnread ? styles.unreadIconBg : styles.readIconBg
                    ]}>
                      <Ionicons 
                        name={isUnread ? "flash-sharp" : "notifications-outline"} 
                        size={20} 
                        color={isUnread ? "#FFF" : "#9CA3AF"} 
                      />
                    </View>
                    {isUnread && <View style={styles.unreadDot} />}
                  </View>

                  {/* Body Text */}
                  <View style={styles.textWrapper}>
                    <Text style={[
                      styles.notificationTitle,
                      isUnread && styles.unreadTitle
                    ]}>
                      {notification.title}
                    </Text>
                    <Text style={styles.notificationBody}>
                      {notification.body}
                    </Text>
                    
                    <View style={styles.metaRow}>
                      <Text style={styles.timeText}>
                        {formatArabicTime(notification.receivedAt)}
                      </Text>
                      {hasLink && (
                        <View style={styles.linkBadge}>
                          <Ionicons name="open-outline" size={10} color="#10B981" />
                          <Text style={styles.linkBadgeText}>عرض الخبر</Text>
                        </View>
                      )}
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      {/* Bottom Nav */}
      <BottomNavNews />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    direction: 'rtl',
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 54 : 44,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
    zIndex: 10,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
  },
  actionBar: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 16,
  },
  unreadCountText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row-reverse',
    gap: 8,
  },
  actionBtn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 15,
    gap: 4,
  },
  deleteBtn: {
    borderColor: '#FEE2E2',
  },
  actionBtnTextGreen: {
    fontSize: 11,
    color: '#10B981',
    fontWeight: 'bold',
  },
  actionBtnTextRed: {
    fontSize: 11,
    color: '#EF4444',
    fontWeight: 'bold',
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 110, // Extra space for absolute bottom nav
  },
  emptyListContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 40,
  },
  emptyIconBg: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    paddingHorizontal: 32,
    lineHeight: 22,
  },
  notificationCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 6,
    elevation: 1,
  },
  unreadCard: {
    backgroundColor: '#FFF',
    borderColor: 'rgba(16, 185, 129, 0.3)',
    shadowColor: '#10B981',
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  cardContent: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconWrapper: {
    position: 'relative',
  },
  iconBg: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadIconBg: {
    backgroundColor: '#10B981',
  },
  readIconBg: {
    backgroundColor: '#F3F4F6',
  },
  unreadDot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#EF4444',
    borderWidth: 1.5,
    borderColor: '#FFF',
  },
  textWrapper: {
    flex: 1,
    alignItems: 'flex-start',
  },
  notificationTitle: {
    fontSize: 15,
    color: '#4B5563',
    fontWeight: '500',
    textAlign: 'right',
    marginBottom: 4,
  },
  unreadTitle: {
    color: '#111827',
    fontWeight: 'bold',
  },
  notificationBody: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
    textAlign: 'right',
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    width: '100%',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  linkBadge: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  linkBadgeText: {
    fontSize: 10,
    color: '#10B981',
    fontWeight: 'bold',
  },
});
