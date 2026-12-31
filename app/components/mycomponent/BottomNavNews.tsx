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
                  color={active ? '#005C3C' : '#4D5D73'}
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
    bottom: Platform.OS === 'ios' ? 24 : 16,
    left: 14,
    right: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    zIndex: 100,
  },
  bottomNav: {
    flexDirection: 'row-reverse',
    backgroundColor: '#FFFFFF',
    borderRadius: 9999,
    width: '100%',
    maxWidth: 400,
    height: 60,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#C9DEFF',
    shadowColor: '#203044',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 6,
  },
  navItem: {
    flex: 1,
    height: 46,
    borderRadius: 9999,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginHorizontal: 2,
  },
  navItemActive: {
    backgroundColor: '#00FEAD',
  },
  navText: {
    fontSize: 11,
    color: '#4D5D73',
    fontWeight: '600',
  },
  navTextActive: {
    color: '#005C3C',
    fontWeight: '700',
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
    backgroundColor: '#B90035',
    borderRadius: 9999,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  badgeText: {
    color: '#FFEFEF',
    fontSize: 8,
    fontWeight: '700',
    textAlign: 'center',
  },
});
