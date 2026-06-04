import React, { useState, useEffect, useRef } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, FlatList, KeyboardAvoidingView, Platform, Modal, Image, Alert, Animated, PanResponder } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Audio } from 'expo-av';
import * as ImagePicker from 'expo-image-picker';

export default function ChatScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [isRequestPending, setIsRequestPending] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const ws = useRef<WebSocket | null>(null);

  const pan = useRef(new Animated.ValueXY()).current;
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        return Math.abs(gestureState.dx) > 5 || Math.abs(gestureState.dy) > 5;
      },
      onPanResponderGrant: () => {
        pan.setOffset({
          x: (pan.x as any)._value,
          y: (pan.y as any)._value
        });
      },
      onPanResponderMove: Animated.event(
        [
          null,
          { dx: pan.x, dy: pan.y }
        ],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: () => {
        pan.flattenOffset();
      }
    })
  ).current;

  // Media States
  const [permission, requestPermission] = useCameraPermissions();
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const cameraRef = useRef<any>(null);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);

  const displayName = typeof id === 'string' ? id.split('@')[0] : 'User';

  useEffect(() => {
    const wsUrl = `wss://api.infinity.app/chat?userId=${id}`;
    try {
      ws.current = new WebSocket(wsUrl);
      ws.current.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data);
          setMessages(prev => [...prev, data]);
        } catch (err) {}
      };
    } catch (e) {}

    return () => ws.current?.close();
  }, [id]);

  const sendMessage = (customPayload?: any) => {
    if (!customPayload && !inputText.trim()) return;

    const newMsg = customPayload || { id: Date.now().toString(), text: inputText, sender: 'me' };

    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(newMsg));
    }

    if (messages.length === 0) {
      setMessages([newMsg]);
      setIsRequestPending(true);
      setInputText('');
      return;
    }

    if (isRequestPending) return;

    setMessages([...messages, newMsg]);
    setInputText('');
  };

  const handleBlock = () => {
    Alert.alert(
      "Block User",
      `Are you sure you want to block ${displayName}? They will not be able to send you messages and will be notified.`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Block", 
          style: "destructive", 
          onPress: () => {
            setIsBlocked(true);
            setMessages(prev => [
              ...prev, 
              { id: Date.now().toString(), sender: 'system', text: `You blocked ${displayName}. They have been notified.` }
            ]);
            if (ws.current?.readyState === WebSocket.OPEN) {
               ws.current.send(JSON.stringify({ type: 'block', target: id }));
            }
          } 
        }
      ]
    );
  };

  const handleUnblock = () => {
    setIsBlocked(false);
    setMessages(prev => [
      ...prev, 
      { id: Date.now().toString(), sender: 'system', text: `You unblocked ${displayName}.` }
    ]);
    if (ws.current?.readyState === WebSocket.OPEN) {
       ws.current.send(JSON.stringify({ type: 'unblock', target: id }));
    }
  };

  // --- MEDIA HANDLERS ---
  const handlePickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      sendMessage({ id: Date.now().toString(), sender: 'me', imageUri: result.assets[0].uri });
    }
  };

  const handleCamera = () => {
    if (!permission?.granted) requestPermission();
    setIsCameraOpen(true);
  };

  const takePicture = async () => {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync();
      setIsCameraOpen(false);
      sendMessage({ id: Date.now().toString(), sender: 'me', imageUri: photo.uri });
    }
  };

  const startRecording = async () => {
    try {
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      setRecording(recording);
    } catch (err) {
      console.error('Failed to start recording', err);
    }
  };

  const stopRecording = async () => {
    if (!recording) return;
    await recording.stopAndUnloadAsync();
    const uri = recording.getURI();
    setRecording(null);
    if (uri) {
      sendMessage({ id: Date.now().toString(), sender: 'me', audioUri: uri });
    }
  };

  // --- RENDERERS ---
  const renderListHeader = () => (
    <View style={styles.introHeader}>
      <Image source={{ uri: `https://i.pravatar.cc/150?u=${id}` }} style={styles.introAvatarLargeImage} />
      <Text style={styles.introName}>{displayName}</Text>
      <Text style={styles.introUsername}>Infinity • {id}</Text>
      <TouchableOpacity style={styles.introViewProfile} onPress={() => router.push(`/user/${id}`)}>
        <Text style={styles.introViewProfileText}>View Profile</Text>
      </TouchableOpacity>
    </View>
  );

  const renderMessage = ({ item }: { item: any }) => {
    if (item.sender === 'system') {
      return (
        <View style={styles.systemMessageContainer}>
          <Text style={styles.systemMessageText}>{item.text}</Text>
        </View>
      );
    }
    
    return (
      <View style={[styles.messageBubble, item.sender === 'me' ? styles.myMessage : styles.theirMessage]}>
        {item.imageUri ? (
          <Image source={{ uri: item.imageUri }} style={styles.messageImage} />
        ) : item.audioUri ? (
          <View style={styles.audioMessageRow}>
            <Ionicons name="play" size={20} color="#fff" />
            <View style={styles.audioWaveform} />
            <Text style={styles.audioTime}>0:05</Text>
          </View>
        ) : (
          <Text style={styles.messageText}>{item.text}</Text>
        )}
      </View>
    );
  };

  return (
    <>
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <SafeAreaView style={styles.container}>
        
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.replace('/(tabs)/messages')} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.headerProfileRow} onPress={() => router.push(`/user/${id}`)}>
            <Image source={{ uri: `https://i.pravatar.cc/150?u=${id}` }} style={styles.headerAvatarImage} />
            <View style={styles.headerNameContainer}>
              <Text style={styles.headerName}>{displayName}</Text>
              <Text style={styles.headerUsername}>{id}</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.actionIcon} onPress={() => router.push(`/call/${id}?type=voice`)}>
              <Ionicons name="call-outline" size={24} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionIcon} onPress={() => router.push(`/call/${id}?type=video`)}>
              <Ionicons name="videocam-outline" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        <FlatList
          data={messages}
          renderItem={renderMessage}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.messagesList}
          ListHeaderComponent={renderListHeader}
        />

        {isRequestPending && (
          <View style={styles.pendingWarning}>
            <Ionicons name="information-circle" size={20} color="#F59E0B" />
            <Text style={styles.pendingWarningText}>
              Message sent! You cannot send another message until {displayName} accepts your request.
            </Text>
          </View>
        )}

        <Animated.View
          style={[styles.floatingBlockContainer, { transform: pan.getTranslateTransform() }]}
          {...panResponder.panHandlers}
        >
          <TouchableOpacity 
            style={isBlocked ? styles.floatingUnblockBtn : styles.floatingBlockBtn} 
            onPress={isBlocked ? handleUnblock : handleBlock}
          >
            <Ionicons name={isBlocked ? "shield-checkmark" : "shield-half"} size={16} color={isBlocked ? "#22c55e" : "#ef4444"} />
            <Text style={isBlocked ? styles.floatingUnblockText : styles.floatingBlockText}>
              {isBlocked ? "Unblock" : "Block"}
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {isBlocked ? (
          <View style={styles.blockedContainer}>
            <Text style={styles.blockedText}>You have blocked this user.</Text>
          </View>
        ) : (
          <View style={styles.inputContainer}>
          <TouchableOpacity style={styles.mediaButton} onPress={handleCamera}>
            <Ionicons name="camera" size={24} color="#fff" />
          </TouchableOpacity>
          
          <TextInput
            style={styles.input}
            placeholder={isRequestPending ? "Waiting for approval..." : "Message..."}
            placeholderTextColor="#8193B2"
            value={inputText}
            onChangeText={setInputText}
            editable={!isRequestPending}
          />

          {!inputText.trim() ? (
            <View style={styles.rightActionsRow}>
              <TouchableOpacity 
                style={styles.mediaIconRight}
                onPressIn={startRecording}
                onPressOut={stopRecording}
              >
                <Ionicons name={recording ? "mic" : "mic-outline"} size={24} color={recording ? "#ef4444" : "#fff"} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.mediaIconRight} onPress={handlePickImage}>
                <Ionicons name="image-outline" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity 
              style={[styles.sendButton, isRequestPending && styles.sendButtonDisabled]} 
              onPress={() => sendMessage()}
              disabled={isRequestPending}
            >
              <Text style={styles.sendText}>Send</Text>
            </TouchableOpacity>
          )}
        </View>
        )}
        
      </SafeAreaView>
    </KeyboardAvoidingView>
      <Modal visible={isCameraOpen} animationType="slide">
        <View style={styles.cameraContainer}>
          {permission?.granted ? (
            <CameraView style={styles.camera} ref={cameraRef}>
              <View style={styles.cameraUI}>
                <TouchableOpacity style={styles.cameraClose} onPress={() => setIsCameraOpen(false)}>
                  <Ionicons name="close" size={32} color="#fff" />
                </TouchableOpacity>
                <View style={styles.cameraBottomBar}>
                  <TouchableOpacity style={styles.captureButton} onPress={takePicture}>
                    <View style={styles.captureInner} />
                  </TouchableOpacity>
                </View>
              </View>
            </CameraView>
          ) : (
            <View style={styles.cameraContainer}><Text style={{color:'#fff'}}>No Camera Access</Text></View>
          )}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B1020' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#233056' },
  backButton: { padding: 4 },
  headerProfileRow: { flex: 1, flexDirection: 'row', alignItems: 'center', marginLeft: 8 },
  headerAvatarImage: { width: 36, height: 36, borderRadius: 18, marginRight: 10, backgroundColor: '#233056' },
  headerNameContainer: { flex: 1 },
  headerName: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  headerUsername: { color: '#9AA7C0', fontSize: 12 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  actionIcon: { padding: 4 },

  messagesList: { padding: 16, paddingBottom: 32 },
  
  // List Header Intro
  introHeader: { alignItems: 'center', paddingVertical: 48, marginBottom: 32 },
  introAvatarLargeImage: { width: 120, height: 120, borderRadius: 60, marginBottom: 16, backgroundColor: '#233056' },
  introName: { color: '#fff', fontSize: 24, fontWeight: 'bold', marginBottom: 4 },
  introUsername: { color: '#9AA7C0', fontSize: 16, marginBottom: 16 },
  introViewProfile: { backgroundColor: '#151D34', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#233056' },
  introViewProfileText: { color: '#fff', fontWeight: 'bold' },

  messageBubble: { padding: 12, borderRadius: 16, maxWidth: '80%', marginBottom: 8 },
  myMessage: { backgroundColor: '#4F7CFF', alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  theirMessage: { backgroundColor: '#151D34', alignSelf: 'flex-start', borderBottomLeftRadius: 4, borderWidth: 1, borderColor: '#233056' },
  messageText: { color: '#fff', fontSize: 15 },
  messageImage: { width: 200, height: 250, borderRadius: 8 },
  
  audioMessageRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 4 },
  audioWaveform: { flex: 1, height: 20, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 10, marginHorizontal: 8 },
  audioTime: { color: '#fff', fontSize: 12 },

  pendingWarning: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#332701', padding: 12, marginHorizontal: 16, marginBottom: 16, borderRadius: 8, gap: 8 },
  pendingWarningText: { color: '#F59E0B', flex: 1, fontSize: 12 },
  
  inputContainer: { flexDirection: 'row', padding: 12, borderTopWidth: 1, borderTopColor: '#233056', backgroundColor: '#151D34', alignItems: 'center' },
  mediaButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#4F7CFF', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  input: { flex: 1, backgroundColor: '#0B1020', color: '#fff', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, fontSize: 15, marginRight: 8 },
  rightActionsRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingRight: 4 },
  mediaIconRight: { padding: 4 },
  sendButton: { paddingHorizontal: 12, paddingVertical: 8 },
  sendText: { color: '#4F7CFF', fontWeight: 'bold', fontSize: 16 },
  sendButtonDisabled: { opacity: 0.5 },

  // Camera Modal
  cameraContainer: { flex: 1, backgroundColor: '#0B1020' },
  camera: { flex: 1 },
  cameraUI: { flex: 1, justifyContent: 'space-between', padding: 24, paddingBottom: 48 },
  cameraClose: { alignSelf: 'flex-start', marginTop: 40, padding: 8, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 24 },
  cameraBottomBar: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  captureButton: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.3)', justifyContent: 'center', alignItems: 'center' },
  captureInner: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#fff' },
  
  floatingBlockContainer: { position: 'absolute', top: 72, right: 16, zIndex: 100 },
  floatingBlockBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: '#151D34', borderWidth: 1, borderColor: '#233056', elevation: 5, shadowColor: '#0B1020', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84 },
  floatingUnblockBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: '#151D34', borderWidth: 1, borderColor: '#22c55e', elevation: 5, shadowColor: '#0B1020', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84 },
  floatingBlockText: { color: '#ef4444', fontSize: 12, fontWeight: 'bold', marginLeft: 6 },
  floatingUnblockText: { color: '#22c55e', fontSize: 12, fontWeight: 'bold', marginLeft: 6 },
  blockedContainer: { padding: 20, borderTopWidth: 1, borderTopColor: '#233056', backgroundColor: '#151D34', alignItems: 'center', justifyContent: 'center' },
  blockedText: { color: '#ef4444', fontSize: 15, fontWeight: 'bold' },
  systemMessageContainer: { alignSelf: 'center', backgroundColor: '#233056', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16, marginVertical: 8, maxWidth: '90%' },
  systemMessageText: { color: '#e2e8f0', fontSize: 12, textAlign: 'center' }
});
