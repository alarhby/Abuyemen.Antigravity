import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

interface CustomHeaderProps {
  path: string[];
  onBack?: () => void;
  showHomeIcon?: boolean;
}

export const CustomHeader: React.FC<CustomHeaderProps> = ({
  path = [],
  onBack,
  showHomeIcon = true,
}) => {
  const router = useRouter();

  // For RTL layout with row-reverse:
  // Item 1 (Right): Home icon
  // Item 2 (Middle): Separator + Parent
  // Item 3 (Left): Separator + Current
  const items = [...path];
  const currentItem = items.pop();
  
  return (
    <View style={styles.headerWrapper}>
      <View style={styles.container}>
        <View style={styles.breadcrumbContainer}>
          
          {/* Home Icon (Starts on the right due to row-reverse) */}
          {showHomeIcon && (
            <TouchableOpacity onPress={() => router.push('/')} style={styles.homeButton}>
              <Ionicons name="home" size={18} color="#94A3B8" />
            </TouchableOpacity>
          )}

          {/* Parent Items */}
          {items.map((item, index) => (
            <View key={index} style={styles.itemWrapper}>
              <Ionicons name="chevron-back" size={12} color="#D1D5DB" style={styles.separator} />
              <TouchableOpacity onPress={() => index === 0 ? router.push('/') : router.back()}>
                <Text style={styles.parentText}>{item}</Text>
              </TouchableOpacity>
            </View>
          ))}

          {/* Current Item (Ends on the left due to row-reverse) */}
          {currentItem && (
            <View style={styles.itemWrapper}>
              <Ionicons name="chevron-back" size={12} color="#D1D5DB" style={styles.separator} />
              <Text style={styles.currentText} numberOfLines={1}>{currentItem}</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerWrapper: {
    backgroundColor: '#fff',
    paddingTop: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  container: {
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  breadcrumbContainer: {
    flexDirection: 'row-reverse', // RTL Layout: first child is on the right
    alignItems: 'center',
    justifyContent: 'flex-start', // Pin to the right side of the screen
  },
  itemWrapper: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  currentText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#064E3B',
  },
  parentText: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: '500',
  },
  separator: {
    marginHorizontal: 8,
  },
  homeButton: {
    // No extra margin needed for the first item in row-reverse
  },
});
