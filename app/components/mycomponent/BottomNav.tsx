import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import { oasisColors } from '../../theme';

export const BottomNav = () => {
  const router = useRouter();
  const pathname = usePathname();

  const navItems = [
    { id: 'home', label: 'الرئيسية', icon: 'home-outline', activeIcon: 'home', route: '/' },
    { id: 'news', label: 'الأخبار', icon: 'newspaper-outline', activeIcon: 'newspaper', route: '/news' },
    { id: 'sources', label: 'المصادر', icon: 'grid-outline', activeIcon: 'grid', route: '/news/sources' },
    { id: 'services', label: 'إعلانات', icon: 'megaphone-outline', activeIcon: 'megaphone', route: '/ads' },
    { id: 'orders', label: 'سوق الملح', icon: 'storefront-outline', activeIcon: 'storefront', route: '/shein/souq-almalah' },
    { id: 'account', label: 'حسابي', icon: 'person-outline', activeIcon: 'person', route: '/account' },
  ];

  const isActive = (route: string) => {
    if (route === '/' && pathname === '/') return true;
    if (route !== '/') {
      if (route === '/news') {
        return pathname === '/news' || (pathname.startsWith('/news/') && !pathname.startsWith('/news/sources'));
      }
      return pathname.startsWith(route);
    }
    return false;
  };

  return (
    <View style={styles.bottomNav}>
      {navItems.map((item) => {
        const active = isActive(item.route);
        return (
          <TouchableOpacity
            key={item.id}
            style={styles.navItem}
            activeOpacity={0.75}
            onPress={() => router.push(item.route as any)}
          >
            <View style={[styles.iconPill, active && styles.iconPillActive]}>
              <Ionicons
                name={(active ? item.activeIcon : item.icon) as any}
                size={21}
                color={active ? oasisColors.onPrimaryContainer : oasisColors.onSurfaceVariant}
              />
            </View>
            <Text style={[styles.navText, active && styles.navTextActive]} numberOfLines={1}>
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: oasisColors.surfaceLowest,
    paddingTop: 8,
    paddingBottom: 10,
    paddingHorizontal: 6,
    borderTopWidth: 1,
    borderTopColor: oasisColors.outlineVariant,
    elevation: 6,
    shadowColor: oasisColors.inverseSurface,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPillActive: {
    backgroundColor: oasisColors.primaryContainer,
  },
  navText: {
    fontSize: 11,
    color: oasisColors.onSurfaceVariant,
    marginTop: 3,
    fontWeight: '500',
  },
  navTextActive: {
    color: oasisColors.primary,
    fontWeight: '700',
  },
});
