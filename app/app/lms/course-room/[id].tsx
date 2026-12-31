import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Linking, FlatList, TextInput } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../../src/services/api';
import { authService } from '../../../src/services/auth';

export default function LmsCourseRoom() {
  const { id, paymentStatus } = useLocalSearchParams();
  const router = useRouter();
  
  const [course, setCourse] = useState<any>(null);
  const [chats, setChats] = useState<any[]>([]);
  const [message, setMessage] = useState('');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('overview'); // overview, materials, chat
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRoomData = async () => {
      try {
        const user = await authService.getCurrentUser();
        setCurrentUser(user);

        const resCourse = await api.get(`/v1/courses/${id}`);
        setCourse(resCourse.data);
        
        // Only fetch chats if Paid, otherwise it will fail with 400
        const userId = user?.id || 'dummy-user-id';
        if (paymentStatus === 'Paid') {
          const resChats = await api.get(`/v1/chats/${id}?userId=${userId}`);
          setChats(resChats.data);
        }
      } catch (err) {
        console.error('Failed to fetch room data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRoomData();
  }, [id, paymentStatus]);

  const handleJoinMeeting = () => {
    if (course?.meetingLink) {
      Linking.openURL(course.meetingLink);
    }
  };

  const handleSendMessage = async () => {
    if (!message.trim()) return;
    const userId = currentUser?.id || 'dummy-user-id';
    try {
      const res = await api.post(`/v1/chats/${id}`, { userId, message });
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
              <Ionicons name="time-outline" size={24} color="#0050D4" />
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
            {!course?.meetingLink && paymentStatus === 'Paid' && (
              <Text style={styles.helperText}>Meeting link will be available soon.</Text>
            )}
            {paymentStatus !== 'Paid' && (
              <Text style={[styles.helperText, { color: '#BA0012' }]}>
                Meeting link is locked. Your booking status is: {paymentStatus?.toString().replace('_', ' ')}.
              </Text>
            )}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Teacher & Institute</Text>
            {(course?.teacherName || course?.teacher?.name) && (
              <Text style={styles.infoText}>Teacher: <Text style={styles.boldText}>{course.teacherName || course?.teacher?.name}</Text></Text>
            )}
            {course?.institute?.name && (
              <Text style={styles.infoText}>Institute: <Text style={styles.boldText}>{course.institute.name}</Text></Text>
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
      if (paymentStatus !== 'Paid') {
        return (
          <View style={styles.center}>
            <Ionicons name="lock-closed" size={48} color="#68788F" />
            <Text style={styles.emptyText}>Materials are locked.</Text>
            <Text style={styles.helperText}>Please complete payment to access materials.</Text>
          </View>
        );
      }
      return (
        <View style={styles.tabContent}>
          {course?.materials?.length === 0 ? (
            <Text style={styles.emptyText}>No materials uploaded yet.</Text>
          ) : (
            course?.materials?.map((mat: any, idx: number) => (
              <TouchableOpacity key={idx} style={styles.materialCard} onPress={() => Linking.openURL(mat.fileUrl)}>
                <Ionicons 
                  name={mat.fileType === 'PDF' ? 'document-text' : mat.fileType === 'Video' ? 'play-circle' : 'link'} 
                  size={24} color="#0050D4" 
                />
                <View style={styles.materialInfo}>
                  <Text style={styles.materialTitle}>{mat.title}</Text>
                  <Text style={styles.materialType}>{mat.fileType}</Text>
                </View>
                <Ionicons name="download-outline" size={20} color="#4D5D73" />
              </TouchableOpacity>
            ))
          )}
        </View>
      );
    }

    if (activeTab === 'chat') {
      if (paymentStatus !== 'Paid') {
        return (
          <View style={styles.center}>
            <Ionicons name="lock-closed" size={48} color="#68788F" />
            <Text style={styles.emptyText}>Discussion group is locked.</Text>
            <Text style={styles.helperText}>Please complete payment to join the chat.</Text>
          </View>
        );
      }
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
        <ActivityIndicator size="large" color="#0050D4" />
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
  container: { flex: 1, backgroundColor: '#F4F6FF' },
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
    color: '#203044',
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
    color: '#203044',
  },
  joinBtn: {
    flexDirection: 'row',
    backgroundColor: '#0050D4',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  disabledBtn: {
    backgroundColor: '#68788F',
  },
  joinBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  helperText: {
    textAlign: 'center',
    color: '#4D5D73',
    fontSize: 12,
    marginTop: 8,
  },
  statusText: {
    fontSize: 16,
    color: '#006945',
    fontWeight: 'bold',
  },
  infoText: {
    fontSize: 14,
    color: '#203044',
    marginBottom: 4,
  },
  boldText: {
    fontWeight: 'bold',
    color: '#203044',
  },
  materialCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#C9DEFF',
  },
  materialInfo: {
    flex: 1,
    marginLeft: 12,
  },
  materialTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#203044',
  },
  materialType: {
    fontSize: 12,
    color: '#4D5D73',
    marginTop: 4,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    color: '#4D5D73',
  },
  
  // Chat
  chatContainer: {
    flex: 1,
    backgroundColor: '#EAF1FF',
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
    backgroundColor: '#0050D4',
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
    color: '#4D5D73',
    marginBottom: 4,
  },
  myMessageText: {
    color: '#FFF',
    fontSize: 15,
  },
  otherMessageText: {
    color: '#203044',
    fontSize: 15,
  },
  chatTime: {
    fontSize: 10,
    color: '#68788F',
    alignSelf: 'flex-end',
    marginTop: 4,
  },
  chatInputRow: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#FFF',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#C9DEFF',
  },
  chatInput: {
    flex: 1,
    backgroundColor: '#F4F6FF',
    borderWidth: 1,
    borderColor: '#C9DEFF',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 12,
  },
  sendBtn: {
    backgroundColor: '#0050D4',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
