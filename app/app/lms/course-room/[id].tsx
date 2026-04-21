import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Linking, FlatList, TextInput } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../../src/services/api';

export default function LmsCourseRoom() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  
  const [course, setCourse] = useState<any>(null);
  const [chats, setChats] = useState<any[]>([]);
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState('overview'); // overview, materials, chat
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRoomData = async () => {
      try {
        const resCourse = await api.get(`/v1/courses/${id}`);
        setCourse(resCourse.data);
        
        // Fetch chats
        const resChats = await api.get(`/v1/chats/${id}?userId=dummy-user-id`);
        setChats(resChats.data);
      } catch (err) {
        console.error('Failed to fetch room data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRoomData();
  }, [id]);

  const handleJoinMeeting = () => {
    if (course?.meetingLink) {
      Linking.openURL(course.meetingLink);
    }
  };

  const handleSendMessage = async () => {
    if (!message.trim()) return;
    try {
      const res = await api.post(`/v1/chats/${id}`, { userId: 'dummy-user-id', message });
      setChats([...chats, { ...res.data, user: { name: 'Me' } }]);
      setMessage('');
    } catch (err) {
      console.error('Failed to send message', err);
    }
  };

  const renderTabContent = () => {
    if (activeTab === 'overview') {
      return (
        <View style={styles.tabContent}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Next Session</Text>
            <View style={styles.meetingInfo}>
              <Ionicons name="time-outline" size={24} color="#3B82F6" />
              <Text style={styles.meetingTime}>
                {course?.startDate ? new Date(course.startDate).toLocaleString() : 'TBA'}
              </Text>
            </View>
            <TouchableOpacity 
              style={[styles.joinBtn, !course?.meetingLink && styles.disabledBtn]} 
              onPress={handleJoinMeeting}
              disabled={!course?.meetingLink}
            >
              <Ionicons name="videocam" size={20} color="#FFF" />
              <Text style={styles.joinBtnText}>Join Live Meeting</Text>
            </TouchableOpacity>
            {!course?.meetingLink && (
              <Text style={styles.helperText}>Meeting link will be available soon.</Text>
            )}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Course Status</Text>
            <Text style={styles.statusText}>{course?.status}</Text>
          </View>
        </View>
      );
    }

    if (activeTab === 'materials') {
      return (
        <View style={styles.tabContent}>
          {course?.materials?.length === 0 ? (
            <Text style={styles.emptyText}>No materials uploaded yet.</Text>
          ) : (
            course?.materials?.map((mat: any, idx: number) => (
              <TouchableOpacity key={idx} style={styles.materialCard} onPress={() => Linking.openURL(mat.fileUrl)}>
                <Ionicons 
                  name={mat.fileType === 'PDF' ? 'document-text' : mat.fileType === 'Video' ? 'play-circle' : 'link'} 
                  size={24} color="#3B82F6" 
                />
                <View style={styles.materialInfo}>
                  <Text style={styles.materialTitle}>{mat.title}</Text>
                  <Text style={styles.materialType}>{mat.fileType}</Text>
                </View>
                <Ionicons name="download-outline" size={20} color="#6B7280" />
              </TouchableOpacity>
            ))
          )}
        </View>
      );
    }

    if (activeTab === 'chat') {
      return (
        <View style={styles.chatContainer}>
          <FlatList
            data={chats}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={[styles.chatMessage, item.user.name === 'Me' ? styles.myMessage : styles.otherMessage]}>
                {item.user.name !== 'Me' && <Text style={styles.chatSender}>{item.user.name}</Text>}
                <Text style={item.user.name === 'Me' ? styles.myMessageText : styles.otherMessageText}>
                  {item.message}
                </Text>
                <Text style={styles.chatTime}>{new Date(item.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</Text>
              </View>
            )}
            contentContainerStyle={styles.chatList}
          />
          <View style={styles.chatInputRow}>
            <TextInput
              style={styles.chatInput}
              placeholder="Type a message..."
              value={message}
              onChangeText={setMessage}
            />
            <TouchableOpacity style={styles.sendBtn} onPress={handleSendMessage}>
              <Ionicons name="send" size={20} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
      );
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{course?.title}</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'overview' && styles.activeTab]}
          onPress={() => setActiveTab('overview')}
        >
          <Text style={[styles.tabText, activeTab === 'overview' && styles.activeTabText]}>Overview</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'materials' && styles.activeTab]}
          onPress={() => setActiveTab('materials')}
        >
          <Text style={[styles.tabText, activeTab === 'materials' && styles.activeTabText]}>Materials</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'chat' && styles.activeTab]}
          onPress={() => setActiveTab('chat')}
        >
          <Text style={[styles.tabText, activeTab === 'chat' && styles.activeTabText]}>Chat</Text>
        </TouchableOpacity>
      </View>

      {renderTabContent()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#1E3A8A', // Dark blue for academy room
  },
  backButton: { padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#FFF', flex: 1, textAlign: 'center' },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#1E3A8A',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#60A5FA',
  },
  tabText: {
    color: '#93C5FD',
    fontWeight: '600',
  },
  activeTabText: {
    color: '#FFF',
  },
  tabContent: {
    padding: 16,
    flex: 1,
  },
  card: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 12,
  },
  meetingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  meetingTime: {
    fontSize: 16,
    color: '#374151',
  },
  joinBtn: {
    flexDirection: 'row',
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  disabledBtn: {
    backgroundColor: '#9CA3AF',
  },
  joinBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  helperText: {
    textAlign: 'center',
    color: '#6B7280',
    fontSize: 12,
    marginTop: 8,
  },
  statusText: {
    fontSize: 16,
    color: '#059669',
    fontWeight: 'bold',
  },
  materialCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  materialInfo: {
    flex: 1,
    marginLeft: 12,
  },
  materialTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  materialType: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    color: '#6B7280',
  },
  
  // Chat
  chatContainer: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  chatList: {
    padding: 16,
  },
  chatMessage: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  myMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#3B82F6',
    borderBottomRightRadius: 4,
  },
  otherMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFF',
    borderBottomLeftRadius: 4,
  },
  chatSender: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#6B7280',
    marginBottom: 4,
  },
  myMessageText: {
    color: '#FFF',
    fontSize: 15,
  },
  otherMessageText: {
    color: '#111827',
    fontSize: 15,
  },
  chatTime: {
    fontSize: 10,
    color: '#9CA3AF',
    alignSelf: 'flex-end',
    marginTop: 4,
  },
  chatInputRow: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#FFF',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  chatInput: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 12,
  },
  sendBtn: {
    backgroundColor: '#3B82F6',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
