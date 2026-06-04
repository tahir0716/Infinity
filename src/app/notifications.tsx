import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

// Mock notifications based on recent feature interactions
const NOTIFICATIONS = [
  { id: '1', type: 'tag', text: 'alex_dev tagged you in a comment: "@me check this out!"', time: 'Just now', read: false, avatar: 'https://i.pravatar.cc/150?u=alex' },
  { id: '2', type: 'follow_request', text: 'stranger_danger requested to follow you.', time: '5m ago', read: false, avatar: 'https://i.pravatar.cc/150?u=stranger' },
  { id: '3', type: 'like', text: 'sarah_codes liked your recent post.', time: '1h ago', read: false, avatar: 'https://i.pravatar.cc/150?u=sarah' },
  { id: '4', type: 'follow', text: 'mike_99 started following you.', time: '2h ago', read: true, avatar: 'https://i.pravatar.cc/150?u=mike' },
  { id: '5', type: 'comment', text: 'peer_gift replied to your comment on a post.', time: '1d ago', read: true, avatar: 'https://i.pravatar.cc/150?u=peer' },
  { id: '6', type: 'share', text: 'design_guru shared your post to the AI Enthusiasts community.', time: '1d ago', read: true, avatar: 'https://i.pravatar.cc/150?u=design' },
  { id: '7', type: 'login', text: 'New login detected on a Mac device in New York, USA.', time: '2d ago', read: true, avatar: 'https://ui-avatars.com/api/?name=Security&background=ef4444&color=fff' },
  { id: '8', type: 'system', text: 'Your Community Score (CS) increased by 5 points!', time: '3d ago', read: true, avatar: 'https://ui-avatars.com/api/?name=CS&background=fbbf24&color=fff' },
];

export default function NotificationsScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Notifications</Text>
        </View>
        <FlatList
          data={NOTIFICATIONS}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={[styles.notificationCard, !item.read && styles.unreadCard]}
              onPress={() => router.push(`/notification/${item.id}`)}
            >
              <Image source={{ uri: item.avatar }} style={styles.avatar} />
              <View style={styles.textContainer}>
                <Text style={styles.notificationText}>{item.text}</Text>
                <Text style={styles.timeText}>{item.time}</Text>
              </View>
              {!item.read && <View style={styles.unreadDot} />}
            </TouchableOpacity>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0B1020' },
  container: { flex: 1, backgroundColor: '#0B1020' },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 16, 
    borderBottomWidth: 1, 
    borderBottomColor: '#151D34', 
    backgroundColor: '#0B1020'
  },
  backButton: { marginRight: 16, padding: 4 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  listContent: { padding: 16 },
  notificationCard: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 16, 
    backgroundColor: '#0B1020', 
    borderRadius: 12, 
    marginBottom: 12, 
    borderWidth: 1, 
    borderColor: '#151D34' 
  },
  unreadCard: { borderColor: '#233056', backgroundColor: '#151D34' },
  avatar: { width: 48, height: 48, borderRadius: 24, marginRight: 16 },
  textContainer: { flex: 1 },
  notificationText: { color: '#e2e8f0', fontSize: 15, marginBottom: 6, lineHeight: 20 },
  timeText: { color: '#8193B2', fontSize: 13, fontWeight: '600' },
  unreadDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#4F7CFF', marginLeft: 12 }
});
