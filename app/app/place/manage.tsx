import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  Image, 
  ActivityIndicator, 
  Alert 
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { placesService, Place } from '../../src/services/places';
import { authService } from '../../src/services/auth';
import { StatusBar } from 'expo-status-bar';

export default function MyPlacesScreen() {
  const router = useRouter();
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMyPlaces();
  }, []);

  const loadMyPlaces = async () => {
    setLoading(true);
    try {
      const user = await authService.getCurrentUser();
      if (!user) {
        router.push('/signin');
        return;
      }
      const data = await placesService.getMyPlaces(user.id);
      setPlaces(data);
    } catch (error) {
      console.error('Load my places error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('حذف المكان', 'هل متأكد أنك تريد حذف هذا المكان من الدليل؟', [
      { text: 'إلغاء', style: 'cancel' },
      { 
        text: 'حذف', 
        style: 'destructive',
        onPress: async () => {
          try {
            const user = await authService.getCurrentUser();
            if (user) {
              await placesService.remove(id, user.id);
              setPlaces(prev => prev.filter(p => p.id !== id));
            }
          } catch (error: any) {
            Alert.alert('خطأ', error.message);
          }
        }
      }
    ]);
  };

  const renderItem = ({ item }: { item: Place }) => {
    const photo = item.metadata?.photos?.[0]?.name;
    const photoUrl = photo 
      ? placesService.getPhotoUrl(photo, 100) 
      : 'https://via.placeholder.com/100x100';

    return (
      <View style={styles.card}>
        <Image source={{ uri: photoUrl }} style={styles.thumbnail} />
        <View style={styles.info}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.address} numberOfLines={1}>{item.address}</Text>
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>نشط</Text>
          </View>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push(`/place/${item.id}`)}
          >
            <Ionicons name="eye-outline" size={20} color="#4D5D73" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => handleDelete(item.id)}
          >
            <Ionicons name="trash-outline" size={20} color="#B90035" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <Stack.Screen 
        options={{ 
          title: 'إدارة أمكنتي',
          headerTitleAlign: 'center',
          headerShadowVisible: false,
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Ionicons name="arrow-forward" size={24} color="#203044" />
            </TouchableOpacity>
          ),
        }} 
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#006945" />
        </View>
      ) : places.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="location-outline" size={64} color="#C9DEFF" />
          <Text style={styles.emptyTitle}>لم تقم بإضافة أي مكان بعد</Text>
          <Text style={styles.emptySubtitle}>أضف نشاطك التجاري الآن لتظهر في دليل أبو يمن</Text>
          <TouchableOpacity 
            style={styles.addButton}
            onPress={() => router.push('/place/add')}
          >
            <Text style={styles.addButtonText}>أضف أول مكان</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={places}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6FF',
  },
  backButton: {
    padding: 8,
    backgroundColor: '#EAF1FF',
    borderRadius: 20,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  list: {
    padding: 20,
  },
  card: {
    flexDirection: 'row-reverse',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  thumbnail: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: '#EAF1FF',
  },
  info: {
    flex: 1,
    marginRight: 12,
    alignItems: 'flex-end',
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: '#203044',
    marginBottom: 2,
  },
  address: {
    fontSize: 13,
    color: '#4D5D73',
    marginBottom: 6,
  },
  statusBadge: {
    backgroundColor: '#E6FFF5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#006945',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EAF1FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#FFEFEF',
  },
  emptyTitle: {
    marginTop: 20,
    fontSize: 18,
    fontWeight: '700',
    color: '#203044',
    textAlign: 'center',
  },
  emptySubtitle: {
    marginTop: 8,
    fontSize: 14,
    color: '#4D5D73',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  addButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#006945',
    borderRadius: 12,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
});
