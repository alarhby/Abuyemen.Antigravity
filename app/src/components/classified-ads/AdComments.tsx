import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  Image,
  Alert,
  Platform,
  KeyboardAvoidingView
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { classifiedAdsService, AdComment } from '../../services/classified-ads';
import { authService } from '../../services/auth';

// Helper function for time ago in Arabic
const timeAgo = (date: string | Date) => {
  const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
  
  let interval = seconds / 31536000;
  if (interval > 1) return `منذ ${Math.floor(interval)} سنة`;
  
  interval = seconds / 2592000;
  if (interval > 1) return `منذ ${Math.floor(interval)} شهر`;
  
  interval = seconds / 86400;
  if (interval > 1) return `منذ ${Math.floor(interval)} يوم`;
  
  interval = seconds / 3600;
  if (interval > 1) return `منذ ${Math.floor(interval)} ساعة`;
  
  interval = seconds / 60;
  if (interval > 1) return `منذ ${Math.floor(interval)} دقيقة`;
  
  return 'الآن';
};

interface AdCommentsProps {
  adId: string;
  ownerId: string;
}

export const AdComments: React.FC<AdCommentsProps> = ({ adId, ownerId }) => {
  const [comments, setComments] = useState<AdComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [userr, setUser] = useState<any>(null); // 'user' might conflict if not careful, but local scope is fine. Using 'userr' to be safe or just currentUser
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<AdComment | null>(null);

  useEffect(() => {
    loadComments();
    checkAuth();
  }, [adId]);

  const checkAuth = async () => {
    const user = await authService.getCurrentUser();
    setCurrentUser(user);
  };

  const loadComments = async () => {
    try {
      const data = await classifiedAdsService.getComments(adId);
      setComments(data);
    } catch (error) {
      console.error('Failed to load comments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!currentUser) {
      if (Platform.OS === 'web') {
        window.alert('يجب عليك تسجيل الدخول للمشاركة');
      } else {
        Alert.alert('تنبيه', 'يجب عليك تسجيل الدخول للمشاركة');
      }
      return;
    }

    if (!newComment.trim()) return;

    try {
      setSubmitting(true);
      await classifiedAdsService.addComment(
        adId,
        currentUser.id,
        newComment,
        replyingTo?.id
      );
      setNewComment('');
      setReplyingTo(null);
      await loadComments();
    } catch (error) {
      console.error('Failed to post comment:', error);
      Alert.alert('خطأ', 'فشل نشر التعليق');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    try {
        await classifiedAdsService.deleteComment(commentId, currentUser.id);
        await loadComments();
    } catch (error) {
        Alert.alert('خطأ', 'فشل حذف التعليق');
    }
  };

  const confirmDelete = (comment: AdComment) => {
      if (Platform.OS === 'web') {
          if(window.confirm('هل أنت متأكد من حذف هذا التعليق؟')) {
              handleDelete(comment.id);
          }
      } else {
          Alert.alert('حذف التعليق', 'هل أنت متأكد من حذف هذا التعليق؟', [
              { text: 'إلغاء', style: 'cancel' },
              { text: 'حذف', style: 'destructive', onPress: () => handleDelete(comment.id) }
          ]);
      }
  }

  const renderComment = ({ item, isReply = false }: { item: AdComment; isReply?: boolean }) => {
    const isOwner = item.userId === ownerId;
    const isMe = currentUser?.id === item.userId;
    const canDelete = isMe || currentUser?.id === ownerId;

    return (
      <View style={[styles.commentContainer, isReply && styles.replyContainer]}>
        <View style={styles.headerRow}>
          <View style={styles.userInfo}>
            <View style={styles.avatarPlaceholder}>
                <Ionicons name="person" size={16} color="#fff" />
            </View>
            <View>
                <View style={{flexDirection: 'row', alignItems: 'center', gap: 4}}>
                    <Text style={styles.userName}>{item.user.name}</Text>
                    {isOwner && (
                        <View style={styles.ownerBadge}>
                            <Text style={styles.ownerBadgeText}>صاحب الإعلان</Text>
                        </View>
                    )}
                </View>
                <Text style={styles.timeText}>
                  {timeAgo(item.createdAt)}
                </Text>
            </View>
          </View>
          {canDelete && (
              <TouchableOpacity onPress={() => confirmDelete(item)} style={styles.deleteButton}>
                  <Ionicons name="trash-outline" size={16} color="#EF4444" />
              </TouchableOpacity>
          )}
        </View>

        <Text style={styles.commentContent}>{item.content}</Text>

        {!isReply && (
          <TouchableOpacity
            style={styles.replyButton}
            onPress={() => setReplyingTo(item)}
          >
            <Ionicons name="arrow-undo-outline" size={16} color="#6B7280" />
            <Text style={styles.replyButtonText}>رد</Text>
          </TouchableOpacity>
        )}

        {item.children && item.children.length > 0 && ( // Should check for 0 logic, but 'children' is array
            <View style={styles.repliesList}>
                {item.children.map(child => (
                    <View key={child.id}>
                        {renderComment({ item: child, isReply: true })}
                    </View>
                ))}
            </View>
        )}
      </View>
    );
  };

  if (loading) {
    return <ActivityIndicator size="small" color="#0da540" />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <Text style={styles.sectionTitle}>الاستفسارات والردود ({comments.length})</Text>
        <Ionicons name="chatbubbles-outline" size={20} color="#0da540" />
      </View>

      <FlatList
        data={comments}
        renderItem={({ item }) => renderComment({ item })}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
            <Text style={styles.emptyText}>لا توجد استفسارات بعد. كن أول من يسأل!</Text>
        }
      />

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
        style={styles.inputContainer}
      >
        {replyingTo && (
          <View style={styles.replyingBar}>
            <Text style={styles.replyingText}>
              الرد على {replyingTo.user.name}
            </Text>
            <TouchableOpacity onPress={() => setReplyingTo(null)}>
              <Ionicons name="close-circle" size={20} color="#EF4444" />
            </TouchableOpacity>
          </View>
        )}
        <View style={styles.inputRow}>
            <TouchableOpacity
                style={[styles.sendButton, (!newComment.trim() || submitting) && styles.sendButtonDisabled]}
                onPress={handleSubmit}
                disabled={!newComment.trim() || submitting}
            >
                {submitting ? (
                    <ActivityIndicator size="small" color="#fff" />
                ) : (
                    <Ionicons name="send" size={18} color="#fff" style={{ transform: [{ rotate: '180deg' }] }} />
                )}
            </TouchableOpacity>
            <TextInput
                style={styles.input}
                placeholder={replyingTo ? "اكتب ردك هنا..." : "أضف استفساراً..."}
                value={newComment}
                onChangeText={setNewComment}
                multiline
                textAlign="right"
            />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 20,
    marginTop: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  listContent: {
    gap: 16,
  },
  commentContainer: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
  },
  replyContainer: {
    marginTop: 12,
    marginRight: 24, // Indent reply
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  headerRow: {
    flexDirection: 'row-reverse', // RTL alignment
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  userInfo: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  avatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'right',
  },
  ownerBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#10B981',
  },
  ownerBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#059669',
  },
  timeText: {
    fontSize: 10,
    color: '#9CA3AF',
    textAlign: 'right',
  },
  deleteButton: {
      padding: 4,
  },
  commentContent: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
    textAlign: 'right',
    marginBottom: 8,
  },
  replyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
  },
  replyButtonText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  repliesList: {
      marginTop: 4,
      borderRightWidth: 2,
      borderRightColor: '#E5E7EB',
      paddingRight: 0,
  },
  inputContainer: {
    marginTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 16,
  },
  replyingBar: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    backgroundColor: '#EFF6FF',
    padding: 8,
    borderRadius: 8,
  },
  replyingText: {
    fontSize: 12,
    color: '#2563EB',
    fontWeight: '500',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 24,
    paddingHorizontal: 6,
    paddingVertical: 6,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 14,
    textAlign: 'right',
    maxHeight: 100,
    paddingHorizontal: 8,
    paddingVertical: 4,
    color: '#1F2937',
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#0da540',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  emptyText: {
      textAlign: 'center',
      color: '#9CA3AF',
      fontStyle: 'italic',
      marginTop: 20,
      marginBottom: 20,
  }
});
