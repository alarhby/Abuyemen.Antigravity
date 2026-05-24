import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import { useNotificationStore } from '../../src/services/notificationStore';

export const BottomNavNews = () => {
  const router = useRouter();
  const pathname = usePathname();
  const unreadCount = useNotificationStore((state) => state.getUnreadCount());

  const navItems = [
    { id: 'home', label: 'الرئيسية', icon: 'home-outline', activeIcon: 'home', route: '/' },
    { id: 'sources', label: 'المصادر', icon: 'grid-outline', activeIcon: 'grid', route: '/news/sources' },
    { id: 'notifications', label: 'الإشعارات', icon: 'notifications-outline', activeIcon: 'notifications', route: '/news/notifications', badge: unreadCount },
    { id: 'about', label: 'عن التطبيق', icon: 'information-circle-outline', activeIcon: 'information-circle', route: '/news/about' },
  ];

  const isActive = (route: string) => {
    if (route === '/' && pathname === '/') return true;
    if (route !== '/') {
      if (route === '/news') {
        return pathname === '/news' || (pathname.startsWith('/news/') && !pathname.startsWith('/news/sources') && !pathname.startsWith('/news/notifications'));
      }
      return pathname.startsWith(route);
    }
    return false;
  };

  return (
    <View style={styles.bottomNavContainer}>
      <View style={styles.bottomNav}>
        {navItems.map((item) => {
          const active = isActive(item.route);
          return (
            <TouchableOpacity
              key={item.id}
              style={[styles.navItem, active && styles.navItemActive]}
              onPress={() => router.push(item.route as any)}
              activeOpacity={0.8}
            >
              <View style={styles.iconContainer}>
                <Ionicons
                  name={(active ? item.activeIcon : item.icon) as any}
                  size={18}
                  color={active ? '#fff' : '#6B7280'}
                />
                {!!item.badge && item.badge > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {item.badge > 99 ? '99+' : item.badge}
                    </Text>
                  </View>
                )}
              </View>
              <Text style={[styles.navText, active && styles.navTextActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bottomNavContainer: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 28 : 20,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    zIndex: 100,
  },
  bottomNav: {
    flexDirection: 'row-reverse',
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderRadius: 30,
    width: 360,
    height: 58,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: 'rgba(229, 231, 235, 0.8)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
  },
  navItem: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginHorizontal: 2,
  },
  navItemActive: {
    backgroundColor: '#10B981',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  navText: {
    fontSize: 11,
    color: '#4B5563',
    fontWeight: 'bold',
  },
  navTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  iconContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -8,
    backgroundColor: '#EF4444',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: '#FFF',
  },
  badgeText: {
    color: '#FFF',
    fontSize: 8,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
