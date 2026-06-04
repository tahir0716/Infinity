import React, { useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';

export default function CallScreen() {
  const { id, type } = useLocalSearchParams();
  const router = useRouter();
  const [callDuration, setCallDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(type === 'video');

  const displayName = typeof id === 'string' ? id.split('@')[0] : 'User';

  useEffect(() => {
    const timer = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleEndCall = () => {
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Background for Video Call vs Audio Call */}
      {isVideoEnabled ? (
        <View style={styles.videoBackground}>
          <Text style={styles.videoPlaceholderText}>Camera Feed Placeholder</Text>
        </View>
      ) : (
        <View style={styles.audioBackground} />
      )}

      {/* Top Section */}
      <View style={styles.topSection}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-down" size={32} color="#fff" />
        </TouchableOpacity>
        
        <View style={styles.callerInfo}>
          <Text style={styles.callerName}>{displayName}</Text>
          <Text style={styles.callStatus}>{formatTime(callDuration)}</Text>
        </View>
      </View>

      {/* Center DP (Audio Only) */}
      {!isVideoEnabled && (
        <View style={styles.centerAvatarContainer}>
          <View style={styles.avatarLarge}>
            <Text style={styles.avatarLargeText}>{displayName.charAt(0).toUpperCase()}</Text>
          </View>
        </View>
      )}

      {/* Controls Container */}
      <View style={styles.controlsWrapper}>
        <View style={styles.controlsRow}>
          <TouchableOpacity 
            style={[styles.controlButton, isMuted && styles.controlButtonActive]} 
            onPress={() => setIsMuted(!isMuted)}
          >
            <Ionicons name={isMuted ? "mic-off" : "mic"} size={28} color="#fff" />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.controlButton, isVideoEnabled && styles.controlButtonActive]} 
            onPress={() => setIsVideoEnabled(!isVideoEnabled)}
          >
            <Ionicons name={isVideoEnabled ? "videocam" : "videocam-off"} size={28} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.controlButton, isSpeaker && styles.controlButtonActive]} 
            onPress={() => setIsSpeaker(!isSpeaker)}
          >
            <Ionicons name={isSpeaker ? "volume-high" : "volume-medium"} size={28} color="#fff" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.endCallButton} onPress={handleEndCall}>
          <Ionicons name="call" size={32} color="#fff" style={{ transform: [{ rotate: '135deg' }] }} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B1020', justifyContent: 'space-between' },
  audioBackground: { ...StyleSheet.absoluteFillObject, backgroundColor: '#151D34' },
  videoBackground: { ...StyleSheet.absoluteFillObject, backgroundColor: '#0B1020', justifyContent: 'center', alignItems: 'center' },
  videoPlaceholderText: { color: '#8193B2', fontSize: 18, fontWeight: 'bold' },
  
  topSection: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 16, zIndex: 10 },
  backButton: { padding: 8, marginRight: 16 },
  callerInfo: { flex: 1, alignItems: 'center', marginRight: 48 }, // offset back button
  callerName: { color: '#fff', fontSize: 24, fontWeight: 'bold', marginBottom: 4 },
  callStatus: { color: '#9AA7C0', fontSize: 16 },

  centerAvatarContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', zIndex: 10 },
  avatarLarge: { width: 160, height: 160, borderRadius: 80, backgroundColor: '#4F7CFF', justifyContent: 'center', alignItems: 'center', shadowColor: '#0B1020', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 10 },
  avatarLargeText: { color: '#fff', fontSize: 64, fontWeight: 'bold' },

  controlsWrapper: { paddingBottom: 48, paddingHorizontal: 32, zIndex: 10 },
  controlsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 48, paddingHorizontal: 16 },
  controlButton: { width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255, 255, 255, 0.2)', justifyContent: 'center', alignItems: 'center' },
  controlButtonActive: { backgroundColor: '#fff', opacity: 0.8 },
  
  endCallButton: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#ef4444', justifyContent: 'center', alignItems: 'center', alignSelf: 'center', shadowColor: '#ef4444', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 8 }
});
