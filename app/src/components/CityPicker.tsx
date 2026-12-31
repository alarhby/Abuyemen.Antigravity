import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  FlatList, 
  StyleSheet, 
  Modal, 
  SafeAreaView,
  Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

// Sorted by importance (major cities first)
const SAUDI_CITIES = [
  "الرياض", "جدة", "مكة المكرمة", "المدينة المنورة", "الدمام",
  "الخبر", "الظهران", "الهفوف", "المبرز", "الطائف", 
  "تبوك", "بريدة", "خميس مشيط", "أبها", "حائل", 
  "نجران", "حفر الباطن", "الجبيل", "الخرج", "ينبع", 
  "القطيف", "عنيزة", "عرعر", "سكاكا", "جيزان", 
  "القريات", "بيشة", "الرس", "الباحة", "الخفجي",
  "الدوادمي", "الزلفي", "صبيا", "صامطة", "أبو عريش",
  "شرورة", "بيش", "أحد المسارحة", "القنفذة", "رابغ"
];

interface CityPickerProps {
  value: string;
  onSelect: (city: string) => void;
  primaryColor?: string;
  label?: string;
  required?: boolean;
  containerStyle?: any;
  triggerStyle?: any;
}

export default function CityPicker({ 
  value, 
  onSelect, 
  primaryColor = '#904D00', 
  label = 'المدينة',
  required = false,
  containerStyle,
  triggerStyle
}: CityPickerProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredCities, setFilteredCities] = useState(SAUDI_CITIES);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredCities(SAUDI_CITIES);
    } else {
      const filtered = SAUDI_CITIES.filter(city => 
        city.includes(searchQuery) || 
        city.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredCities(filtered);
    }
  }, [searchQuery]);

  const handleSelect = (city: string) => {
    onSelect(city);
    setSearchQuery('');
    setModalVisible(false);
  };

  const handleCustomInput = () => {
    if (searchQuery.trim() !== '') {
      onSelect(searchQuery.trim());
      setSearchQuery('');
      setModalVisible(false);
    }
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <Text style={styles.label}>
          {label} {required && <Text style={{ color: '#B90035' }}>*</Text>}
        </Text>
      ) : null}
      
      <TouchableOpacity 
        style={[styles.inputTrigger, triggerStyle]}
        onPress={() => {
          setSearchQuery(value);
          setModalVisible(true);
        }}
      >
        <Text style={[styles.inputValue, !value && styles.placeholder]}>
          {value || 'اختر المدينة أو اكتبها'}
        </Text>
        <Ionicons name="location-outline" size={20} color="#4D5D73" />
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setModalVisible(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Ionicons name="close" size={28} color="#203044" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>اختر المدينة</Text>
            <View style={{ width: 28 }} />
          </View>

          <View style={styles.searchSection}>
            <View style={[styles.searchInputContainer, { borderColor: primaryColor }]}>
              <TextInput
                style={styles.searchInput}
                placeholder="ابحث عن مدينة أو اكتب مدينة جديدة..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                textAlign="right"
                autoFocus
              />
              <Ionicons name="search" size={20} color="#68788F" />
            </View>
          </View>

          <FlatList
            data={filteredCities}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <TouchableOpacity 
                style={styles.cityItem}
                onPress={() => handleSelect(item)}
              >
                <Text style={[styles.cityText, item === value && { color: primaryColor, fontWeight: 'bold' }]}>
                  {item}
                </Text>
                {item === value && <Ionicons name="checkmark" size={20} color={primaryColor} />}
              </TouchableOpacity>
            )}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>لم يتم العثور على المدينة</Text>
                <TouchableOpacity 
                  style={[styles.addButton, { backgroundColor: primaryColor }]}
                  onPress={handleCustomInput}
                >
                  <Text style={styles.addButtonText}>استخدام "{searchQuery}"</Text>
                </TouchableOpacity>
              </View>
                        }
            ListFooterComponent={
              searchQuery.length > 0 && !filteredCities.includes(searchQuery) ? (
                <TouchableOpacity 
                  style={styles.customInputOption}
                  onPress={handleCustomInput}
                >
                  <Ionicons name="add-circle-outline" size={24} color={primaryColor} />
                  <Text style={styles.customInputText}>استخدام "{searchQuery}" كمدينة جديدة</Text>
                </TouchableOpacity>
              ) : null
            }
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    color: '#203044',
    marginBottom: 8,
    textAlign: 'right',
    fontWeight: '500',
  },
  inputTrigger: {
    backgroundColor: '#F4F6FF',
    borderWidth: 1,
    borderColor: '#C9DEFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 45,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inputValue: {
    fontSize: 14,
    color: '#203044',
    flex: 1,
    textAlign: 'right',
    marginRight: 10,
  },
  placeholder: {
    color: '#68788F',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EAF1FF',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#203044',
  },
  searchSection: {
    padding: 16,
    backgroundColor: '#F4F6FF',
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 50,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    marginRight: 10,
    color: '#203044',
  },
  cityItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EAF1FF',
  },
  cityText: {
    fontSize: 16,
    color: '#203044',
    textAlign: 'right',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#4D5D73',
    marginBottom: 20,
  },
  addButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  customInputOption: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFF3E8',
    borderBottomWidth: 1,
    borderBottomColor: '#FFDCC3',
  },
  customInputText: {
    fontSize: 15,
    color: '#904D00',
    marginRight: 10,
    fontWeight: '500',
  }
});
