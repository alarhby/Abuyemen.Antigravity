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
              <Ionicons name="home-outline" size={17} color="#006945" />
            </TouchableOpacity>
          )}

          {/* Parent Items */}
          {items.map((item, index) => (
            <View key={index} style={styles.itemWrapper}>
              <Ionicons name="chevron-back" size={13} color="#68788F" style={styles.separator} />
              <TouchableOpacity onPress={() => index === 0 ? router.push('/') : router.back()}>
                <Text style={styles.parentText}>{item}</Text>
              </TouchableOpacity>
            </View>
          ))}

          {/* Current Item (Ends on the left due to row-reverse) */}
          {currentItem && (
            <View style={styles.itemWrapper}>
              <Ionicons name="chevron-back" size={13} color="#68788F" style={styles.separator} />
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
    backgroundColor: '#F4F6FF',
    paddingTop: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#C9DEFF',
  },
  container: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  breadcrumbContainer: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  itemWrapper: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  currentText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#203044',
  },
  parentText: {
    fontSize: 13,
    color: '#4D5D73',
    fontWeight: '600',
  },
  separator: {
    marginHorizontal: 6,
  },
  homeButton: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#C9DEFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
