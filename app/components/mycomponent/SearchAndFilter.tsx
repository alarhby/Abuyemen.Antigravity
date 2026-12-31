import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  Modal, 
  ScrollView, 
  Keyboard,
  Platform,
  KeyboardAvoidingView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface SearchAndFilterProps {
  searchQuery: string;
  onSearchChange: (text: string) => void;
  onSearchSubmit: () => void;
  placeholder?: string;
  filterVisible: boolean;
  setFilterVisible: (visible: boolean) => void;
  onReset: () => void;
  onApply: () => void;
  children: React.ReactNode;
  additionalAction?: React.ReactNode;
}

export const SearchAndFilter: React.FC<SearchAndFilterProps> = ({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  placeholder = "بحث...",
  filterVisible,
  setFilterVisible,
  onReset,
  onApply,
  children,
  additionalAction
}) => {
  return (
    <>
      {/* Search Bar & Filter Button */}
      <View style={styles.searchContainer}>
        {additionalAction}
        <TouchableOpacity style={styles.filterButton} onPress={() => {
            setFilterVisible(true);
            Keyboard.dismiss();
        }}>
          <Ionicons name="options" size={20} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.searchWrapper}>
          <TouchableOpacity style={styles.searchIconButton} onPress={onSearchSubmit}>
            <Ionicons name="search" size={20} color="#006945" />
          </TouchableOpacity>
          <TextInput
            style={styles.searchInput}
            placeholder={placeholder}
            placeholderTextColor="#68788F"
            value={searchQuery}
            onChangeText={onSearchChange}
            onSubmitEditing={onSearchSubmit}
            textAlign="right"
          />
        </View>
      </View>

      {/* Filter Modal */}
      <Modal
        visible={filterVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setFilterVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalContent}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>تصفية النتائج</Text>
              <TouchableOpacity style={styles.closeBtn} onPress={() => setFilterVisible(false)}>
                <Ionicons name="close" size={20} color="#203044" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {children}
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.applyButton} onPress={onApply}>
                <Text style={styles.applyButtonText}>تطبيق الفلتر</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.resetButton} onPress={onReset}>
                <Text style={styles.resetButtonText}>إعادة تعيين</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#F4F6FF',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
  },
  searchWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    borderWidth: 1,
    borderColor: '#C9DEFF',
  },
  searchIconButton: {
    padding: 6,
    marginLeft: 4,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#203044',
    paddingVertical: 0,
    height: '100%',
    textAlign: 'right',
  },
  filterButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#006945',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 15, 33, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#F4F6FF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '72%',
    padding: 20,
    borderTopWidth: 1,
    borderColor: '#C9DEFF',
  },
  modalHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#C9DEFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#203044',
    textAlign: 'right',
  },
  modalBody: {
    flex: 1,
  },
  modalFooter: {
    flexDirection: 'row-reverse',
    gap: 10,
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#C9DEFF',
  },
  applyButton: {
    flex: 2,
    backgroundColor: '#006945',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  applyButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  resetButton: {
    flex: 1,
    backgroundColor: '#EAF1FF',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C9DEFF',
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#203044',
    fontSize: 14,
    fontWeight: '700',
  },
});
