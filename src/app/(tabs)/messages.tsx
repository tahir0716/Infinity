import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function MessagesScreen() {
  const router = useRouter();

  const requests = [
    { id: '1', user: 'stranger_danger', text: 'Hey I saw your post...', time: '1h' },
  ];

  const [activeChats, setActiveChats] = useState([
    { id: '2', user: 'peer@gift.edu.pk', text: 'Thanks for the help earlier!', time: '2h', unreadCount: 3 },
    { id: '3', user: 'scholar@oxford.ac.uk', text: 'Are we still on for the meeting?', time: '1d', unreadCount: 0 },
  ]);

  const handleOpenChat = (chat: any) => {
    // Clear unread count locally if it's an active chat
    if (chat.unreadCount > 0) {
      setActiveChats(chats => chats.map(c => 
        c.id === chat.id ? { ...c, unreadCount: 0 } : c
      ));
    }
    router.push(`/chat/${chat.user}`);
  };

  const renderChatItem = (chat: any, isRequest: boolean = false) => (
    <TouchableOpacity 
      key={chat.id} 
      style={[styles.chatRow, chat.unreadCount > 0 && styles.unreadChatRow]} 
      onPress={() => handleOpenChat(chat)}
    >
      <Image source={{ uri: `https://i.pravatar.cc/150?u=${chat.user}` }} style={styles.avatarImage} />
      <View style={styles.chatDetails}>
        <Text style={[styles.chatUser, chat.unreadCount > 0 && styles.unreadText]}>{chat.user}</Text>
        <Text style={[styles.chatPreview, chat.unreadCount > 0 && styles.unreadText]} numberOfLines={1}>{chat.text}</Text>
      </View>
      <View style={styles.chatMeta}>
        <Text style={[styles.chatTime, chat.unreadCount > 0 && styles.unreadText]}>{chat.time}</Text>
        {isRequest && <View style={styles.requestDot} />}
        {chat.unreadCount > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadBadgeText}>{chat.unreadCount}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <ScrollView style={styles.content}>
        
        {requests.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Message Requests</Text>
              <Text style={styles.requestCount}>{requests.length}</Text>
            </View>
            {requests.map(req => renderChatItem(req, true))}
          </View>
        )}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Messages</Text>
          </View>
          {activeChats.map(chat => renderChatItem(chat))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B1020' },
  header: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#233056' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  content: { flex: 1 },
  section: { marginTop: 16 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, marginBottom: 8 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#9AA7C0' },
  requestCount: { backgroundColor: '#4F7CFF', color: '#fff', fontSize: 12, fontWeight: 'bold', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12 },
  chatRow: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#151D34' },
  unreadChatRow: { backgroundColor: '#151D34' }, // Slight highlight for unread rows
  avatarImage: { width: 50, height: 50, borderRadius: 25, marginRight: 12, backgroundColor: '#233056' },
  chatDetails: { flex: 1, justifyContent: 'center' },
  chatUser: { fontSize: 16, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  chatPreview: { fontSize: 14, color: '#9AA7C0' },
  unreadText: { color: '#fff', fontWeight: 'bold' },
  chatMeta: { alignItems: 'flex-end', justifyContent: 'center', marginLeft: 8 },
  chatTime: { fontSize: 12, color: '#8193B2', marginBottom: 4 },
  requestDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#4F7CFF' },
  unreadBadge: { backgroundColor: '#ef4444', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 10, marginTop: 4 },
  unreadBadgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' }
});
