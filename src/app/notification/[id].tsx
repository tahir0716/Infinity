import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

// We reuse the same mock data to find the specific notification details
const NOTIFICATIONS = [
  { id: '1', type: 'tag', text: 'alex_dev tagged you in a comment: "@me check this out!"', time: 'Just now', read: false, avatar: 'https://i.pravatar.cc/150?u=alex', detail: 'This is the full context of the comment you were tagged in. You can reply directly from the post.' },
  { id: '2', type: 'follow_request', text: 'stranger_danger requested to follow you.', time: '5m ago', read: false, avatar: 'https://i.pravatar.cc/150?u=stranger', detail: 'Your account is private. Approve or ignore this follow request.' },
  { id: '3', type: 'like', text: 'sarah_codes liked your recent post.', time: '1h ago', read: false, avatar: 'https://i.pravatar.cc/150?u=sarah', detail: 'Your post "Understanding React Native" reached 500 likes!' },
  { id: '4', type: 'follow', text: 'mike_99 started following you.', time: '2h ago', read: true, avatar: 'https://i.pravatar.cc/150?u=mike', detail: 'mike_99 has 1.2k followers. Follow them back to connect.' },
  { id: '5', type: 'comment', text: 'peer_gift replied to your comment on a post.', time: '1d ago', read: true, avatar: 'https://i.pravatar.cc/150?u=peer', detail: 'peer_gift said: "I completely agree with your thoughts on this!"' },
  { id: '6', type: 'share', text: 'design_guru shared your post to the AI Enthusiasts community.', time: '1d ago', read: true, avatar: 'https://i.pravatar.cc/150?u=design', detail: 'Your post is gaining traction! It was shared to a community with 10k members.' },
  { id: '7', type: 'login', text: 'New login detected on a Mac device in New York, USA.', time: '2d ago', read: true, avatar: 'https://ui-avatars.com/api/?name=Security&background=ef4444&color=fff', detail: 'If this was you, you can ignore this alert. If not, please change your password immediately.' },
  { id: '8', type: 'system', text: 'Your Contribution Points (CP) increased by 5 points!', time: '3d ago', read: true, avatar: 'https://ui-avatars.com/api/?name=CP&background=fbbf24&color=fff', detail: 'Congratulations! Your recent contributions have earned you an increase in your CP. Keep it up!' },
];

export default function NotificationDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const notification = NOTIFICATIONS.find(n => n.id === id);

  if (!notification) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Notification</Text>
        </View>
        <View style={styles.content}>
          <Text style={styles.errorText}>Notification not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notification Detail</Text>
        <View style={{ width: 24 }} />
      </View>
      
      <View style={styles.content}>
        <Image source={{ uri: notification.avatar }} style={styles.largeAvatar} />
        <Text style={styles.notificationText}>{notification.text}</Text>
        <Text style={styles.timeText}>{notification.time}</Text>
        
        <View style={styles.detailCard}>
          <Text style={styles.detailText}>{notification.detail}</Text>
        </View>

        <TouchableOpacity style={styles.actionButton} onPress={() => {
          if (notification.type === 'follow' || notification.type === 'follow_request') {
            router.push(`/user/${notification.text.split(' ')[0]}`);
          } else if (notification.type === 'login' || notification.type === 'system') {
            router.push('/(tabs)/profile');
          } else {
            router.push('/(tabs)');
          }
        }}>
          <Text style={styles.actionButtonText}>
            {notification.type === 'follow' ? 'View Profile' : 
             notification.type === 'follow_request' ? 'Review Request' : 
             notification.type === 'login' ? 'Security Settings' : 
             notification.type === 'system' ? 'View Dashboard' : 
             'View Post'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B1020' },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between',
    padding: 16, 
    borderBottomWidth: 1, 
    borderBottomColor: '#151D34'
  },
  backButton: { padding: 4 },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  content: { flex: 1, padding: 24, alignItems: 'center' },
  largeAvatar: { width: 100, height: 100, borderRadius: 50, marginBottom: 24 },
  notificationText: { color: '#fff', fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 8 },
  timeText: { color: '#8193B2', fontSize: 14, marginBottom: 32 },
  detailCard: { 
    backgroundColor: '#151D34', 
    padding: 20, 
    borderRadius: 12, 
    width: '100%', 
    borderWidth: 1, 
    borderColor: '#233056',
    marginBottom: 32
  },
  detailText: { color: '#e2e8f0', fontSize: 16, lineHeight: 24, textAlign: 'center' },
  actionButton: { 
    backgroundColor: '#4F7CFF', 
    paddingVertical: 14, 
    paddingHorizontal: 32, 
    borderRadius: 24,
    width: '100%',
    alignItems: 'center'
  },
  actionButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  errorText: { color: '#ef4444', fontSize: 18, marginTop: 40 }
});
