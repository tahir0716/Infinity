import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Modal } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useJoinedCommunities, joinCommunity, leaveCommunity } from '../joinedCommunitiesState';

const getMockData = (id: string) => {
  const isEducational = id.toLowerCase().includes('university') || id.toLowerCase().includes('school') || id.toLowerCase().includes('science');
  
  return {
    name: id,
    avatar: `https://i.pravatar.cc/150?u=${id.replace(/\s+/g, '')}`,
    motto: isEducational ? 'Empowering the next generation of thinkers.' : 'Connecting passionate individuals globally.',
    publishedAgo: '2 years ago',
    stats: {
      weeklyVisitors: '12.4K',
      monthlyVisitors: '45.1K',
      totalMembers: '12,450'
    },
    demographics: isEducational ? [
      { label: 'Students', count: '8,200', percentage: 65, color: '#4F7CFF' },
      { label: 'Administrators', count: '50', percentage: 1, color: '#F59E0B' },
      { label: 'Professors', count: '400', percentage: 4, color: '#ef4444' },
      { label: 'Scholars', count: '3,800', percentage: 30, color: '#10b981' }
    ] : [
      { label: 'Enthusiasts', count: '9,000', percentage: 72, color: '#4F7CFF' },
      { label: 'Professionals', count: '2,450', percentage: 20, color: '#10b981' },
      { label: 'Moderators', count: '1,000', percentage: 8, color: '#ef4444' }
    ],
    rules: [
      'Be respectful to all members and moderators.',
      'No spamming, self-promotion, or irrelevant content.',
      'Discussions must remain on-topic and constructive.',
      'Report abusive behavior immediately.'
    ],
    terms: `By joining ${id}, you agree to abide by our community guidelines and policies.\n\n1. Respect others' privacy and personal space.\n2. No hate speech, bullying, or discrimination of any kind.\n3. Violations may result in an immediate ban.\n4. Content shared here may be moderated by our AI systems to maintain safety.\n\nDo you accept these terms?`
  };
};

export default function CommunityProfileScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  
  const communityId = Array.isArray(id) ? id[0] : id;
  const data = getMockData(communityId || 'Unknown');
  
  const [showTerms, setShowTerms] = useState(false);
  const joinedCommunities = useJoinedCommunities();
  const isJoined = joinedCommunities.some(c => c.toLowerCase().trim() === (communityId || '').toLowerCase().trim());

  const handleJoinPress = () => {
    setShowTerms(true);
  };

  const handleAgree = () => {
    if (communityId) {
      joinCommunity(communityId);
    }
    setShowTerms(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Community</Text>
        <View style={{ width: 24 }} />
      </View>
      
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Basic Info */}
        <View style={styles.profileHeader}>
          <Image source={{ uri: data.avatar }} style={styles.avatar} />
          <Text style={styles.communityName}>{data.name}</Text>
          <Text style={styles.motto}>"{data.motto}"</Text>
          <View style={styles.metaRow}>
            <Ionicons name="calendar-outline" size={14} color="#9AA7C0" />
            <Text style={styles.metaText}>Established {data.publishedAgo}</Text>
          </View>
        </View>

        {/* Action Button */}
        <View style={styles.actionRow}>
          {isJoined ? (
            <TouchableOpacity style={styles.joinedButton} onPress={() => communityId && leaveCommunity(communityId)}>
              <Text style={styles.joinedButtonText}>Joined</Text>
              <Ionicons name="checkmark-circle" size={18} color="#4F7CFF" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.joinButton} onPress={handleJoinPress}>
              <Text style={styles.joinButtonText}>Join Community</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{data.stats.totalMembers}</Text>
            <Text style={styles.statLabel}>Members</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{data.stats.weeklyVisitors}</Text>
            <Text style={styles.statLabel}>Weekly Views</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{data.stats.monthlyVisitors}</Text>
            <Text style={styles.statLabel}>Monthly Views</Text>
          </View>
        </View>

        {/* Demographics */}
        <Text style={styles.sectionTitle}>Member Breakdown</Text>
        <View style={styles.cardContainer}>
          {data.demographics.map((demo, idx) => (
            <View key={idx} style={styles.demoRow}>
              <View style={styles.demoHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <View style={[styles.demoDot, { backgroundColor: demo.color }]} />
                  <Text style={styles.demoLabel}>{demo.label}</Text>
                </View>
                <Text style={styles.demoCount}>{demo.count}</Text>
              </View>
              <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, { width: `${demo.percentage}%`, backgroundColor: demo.color }]} />
              </View>
            </View>
          ))}
        </View>

        {/* Rules */}
        <Text style={styles.sectionTitle}>Rules & Regulations</Text>
        <View style={styles.cardContainer}>
          {data.rules.map((rule, idx) => (
            <View key={idx} style={styles.ruleRow}>
              <Text style={styles.ruleNumber}>{idx + 1}.</Text>
              <Text style={styles.ruleText}>{rule}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Terms Modal */}
      <Modal visible={showTerms} transparent animationType="fade" onRequestClose={() => setShowTerms(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Ionicons name="document-text" size={24} color="#4F7CFF" />
              <Text style={styles.modalTitle}>Terms & Policies</Text>
            </View>
            <ScrollView style={styles.modalScroll}>
              <Text style={styles.termsText}>{data.terms}</Text>
            </ScrollView>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setShowTerms(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.agreeButton} onPress={handleAgree}>
                <Text style={styles.agreeButtonText}>I Agree & Join</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B1020' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: '#233056' },
  backButton: { padding: 4 },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  scrollContent: { padding: 16, paddingBottom: 40 },
  
  profileHeader: { alignItems: 'center', marginBottom: 24 },
  avatar: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#233056', marginBottom: 16, borderWidth: 2, borderColor: '#4F7CFF' },
  communityName: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 8, textAlign: 'center' },
  motto: { color: '#9AA7C0', fontSize: 16, fontStyle: 'italic', textAlign: 'center', marginBottom: 12, paddingHorizontal: 16 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { color: '#9AA7C0', fontSize: 13 },
  
  actionRow: { alignItems: 'center', marginBottom: 32 },
  joinButton: { backgroundColor: '#4F7CFF', paddingHorizontal: 32, paddingVertical: 12, borderRadius: 24 },
  joinButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  joinedButton: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(79, 124, 255, 0.1)', borderWidth: 1, borderColor: '#4F7CFF', paddingHorizontal: 32, paddingVertical: 12, borderRadius: 24 },
  joinedButtonText: { color: '#4F7CFF', fontWeight: 'bold', fontSize: 16 },

  statsContainer: { flexDirection: 'row', backgroundColor: '#151D34', borderRadius: 16, padding: 16, marginBottom: 32, borderWidth: 1, borderColor: '#233056' },
  statBox: { flex: 1, alignItems: 'center' },
  statValue: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
  statLabel: { color: '#8193B2', fontSize: 12 },
  statDivider: { width: 1, backgroundColor: '#233056', marginHorizontal: 8 },

  sectionTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  cardContainer: { backgroundColor: '#151D34', borderRadius: 16, padding: 16, marginBottom: 32, borderWidth: 1, borderColor: '#233056' },
  
  demoRow: { marginBottom: 16 },
  demoHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  demoDot: { width: 10, height: 10, borderRadius: 5 },
  demoLabel: { color: '#fff', fontSize: 15, fontWeight: '500' },
  demoCount: { color: '#9AA7C0', fontSize: 14 },
  progressBarBg: { height: 6, backgroundColor: '#0B1020', borderRadius: 3, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 3 },

  ruleRow: { flexDirection: 'row', marginBottom: 12, paddingRight: 8 },
  ruleNumber: { color: '#4F7CFF', fontWeight: 'bold', fontSize: 15, marginRight: 8, width: 20 },
  ruleText: { color: '#e2e8f0', fontSize: 15, lineHeight: 22, flex: 1 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { backgroundColor: '#151D34', borderRadius: 16, width: '100%', maxHeight: '80%', borderWidth: 1, borderColor: '#233056', overflow: 'hidden' },
  modalHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 20, borderBottomWidth: 1, borderBottomColor: '#233056', backgroundColor: '#1C2641' },
  modalTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  modalScroll: { padding: 20 },
  termsText: { color: '#e2e8f0', fontSize: 15, lineHeight: 24 },
  modalActions: { flexDirection: 'row', padding: 20, borderTopWidth: 1, borderTopColor: '#233056', gap: 12 },
  cancelButton: { flex: 1, paddingVertical: 14, alignItems: 'center', borderRadius: 12, backgroundColor: '#233056' },
  cancelButtonText: { color: '#9AA7C0', fontWeight: 'bold', fontSize: 16 },
  agreeButton: { flex: 1, paddingVertical: 14, alignItems: 'center', borderRadius: 12, backgroundColor: '#4F7CFF' },
  agreeButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});
