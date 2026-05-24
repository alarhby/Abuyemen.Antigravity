import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';

export const BottomNav = () => {
  const router = useRouter();
  const pathname = usePathname();

  const navItems = [
    { id: 'home', label: 'الرئيسية', icon: 'home', route: '/' },
    { id: 'news', label: 'الأخبار', icon: 'newspaper-outline', route: '/news' },
    { id: 'sources', label: 'المصادر', icon: 'grid-outline', route: '/news/sources' },
    { id: 'services', label: 'إعلانات', icon: 'megaphone-outline', route: '/ads' },
    { id: 'orders', label: 'سوق الملح', icon: 'storefront-outline', route: '/shein/souq-almalah' },
    { id: 'account', label: 'حسابي', icon: 'person-outline', route: '/account' },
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
      {navItems.map((item) => (
        <TouchableOpacity 
          key={item.id} 
          style={styles.navItem} 
          onPress={() => router.push(item.route as any)}
        >
          <Ionicons 
            name={isActive(item.route) && item.id === 'home' ? 'home' : item.icon as any} 
            size={24} 
            color={isActive(item.route) ? '#10B981' : '#9CA3AF'} 
          />
          <Text style={[
            styles.navText, 
            isActive(item.route) && styles.navTextActive
          ]}>
            {item.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navText: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 4,
  },
  navTextActive: {
    color: '#10B981',
    fontWeight: '600',
  },
});
