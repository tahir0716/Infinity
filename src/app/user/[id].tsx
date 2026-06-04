import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, Image } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');
const squareSize = (width - 32 - 4) / 3;

export default function UserProfileScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  // Mock simulation state
  const [amIFavorite, setAmIFavorite] = useState(false);
  const [simulateHiddenPostStat, setSimulateHiddenPostStat] = useState(false);

  // Mock data representing their privacy settings
  const privacySettings = {
    showFollowing: false,
    showWorldRank: false,
  };

  const stats = {
    followers: 842,
    following: 150,
    cs: 890.50,
    communityRank: 45,
    worldRank: 1205,
    rating: 4.5,
  };

  const displayName = typeof id === 'string' ? id.split('@')[0] : 'User';

  // Some posts are marked private by them
  const mockPosts = Array.from({length: 12}).map((_, i) => ({ 
    id: i.toString(),
    isPrivate: i % 3 === 0 // every 3rd post is "Favorites Only"
  }));

  // Dynamic Post Count Logic
  const totalPosts = mockPosts.length;
  const publicPostsCount = mockPosts.filter(p => !p.isPrivate).length;
  
  let displayPostCount: number | string = 0;
  if (!simulateHiddenPostStat) {
    // If post stat is public, show total to favorites, and public-only count to others
    displayPostCount = amIFavorite ? totalPosts : publicPostsCount;
  } else {
    // If post stat eye-button is disabled, show 0 to visitors
    displayPostCount = 0;
  }

  const renderStatBox = (value: number | string, label: string, isAllowed: boolean, isPostStat: boolean = false) => (
    <View style={styles.statBox}>
      <View style={styles.statNumberRow}>
        {isAllowed ? (
          <Text style={styles.statNumber}>{value}</Text>
        ) : (
          <Ionicons name="eye-off" size={16} color="#8193B2" style={{ marginTop: 2 }} />
        )}
      </View>
      <Text style={styles.statLabel} numberOfLines={1}>{label}</Text>
    </View>
  );

  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      let iconName = "star-outline";
      if (i <= rating) iconName = "star";
      else if (i - 0.5 <= rating) iconName = "star-half";
      stars.push(<Ionicons key={i} name={iconName as any} size={14} color="#F59E0B" />);
    }
    return <View style={styles.starsContainer}>{stars}</View>;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{displayName}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        
        {/* DEV TOGGLES FOR TESTING */}
        <View style={styles.devControls}>
          <TouchableOpacity 
            style={[styles.devToggle, amIFavorite && styles.devToggleActive]} 
            onPress={() => setAmIFavorite(!amIFavorite)}
          >
            <Ionicons name="star" size={16} color={amIFavorite ? "#fff" : "#F59E0B"} />
            <Text style={[styles.devToggleText, amIFavorite && styles.devToggleTextActive]}>
              {amIFavorite ? "Simulating: You are in their Favorites" : "Simulate: Add me to their Favorites"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.devToggle, simulateHiddenPostStat && styles.devToggleActive]} 
            onPress={() => setSimulateHiddenPostStat(!simulateHiddenPostStat)}
          >
            <Ionicons name={simulateHiddenPostStat ? "eye-off" : "eye"} size={16} color={simulateHiddenPostStat ? "#fff" : "#F59E0B"} />
            <Text style={[styles.devToggleText, simulateHiddenPostStat && styles.devToggleTextActive]}>
              {simulateHiddenPostStat ? "Simulating: They hid Post Count stat" : "Simulate: Hide Post Count stat"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Top Section */}
        <View style={styles.topSection}>
          <View style={styles.leftCol}>
            <Image 
              source={{ uri: `https://i.pravatar.cc/150?u=${displayName}` }} 
              style={styles.avatarImage} 
            />
            <Text style={styles.name}>{displayName}</Text>
            <Text style={styles.handle}>@{displayName.toLowerCase()}</Text>
          </View>

          <View style={styles.rightCol}>
            <View style={styles.statsRow}>
              {renderStatBox(displayPostCount, 'Posts', true, true)}
              {renderStatBox(stats.followers, 'Followers', true)}
              {renderStatBox(stats.following, 'Following', privacySettings.showFollowing)}
            </View>
            <View style={styles.statsRow}>
              {renderStatBox(stats.cs.toFixed(1), 'Total CP', true)}
              {renderStatBox(stats.communityRank, 'Comm Rank', true)}
              {renderStatBox(stats.worldRank, 'World Rank', privacySettings.showWorldRank)}
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.primaryButton}>
            <Text style={styles.buttonText}>Follow</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryButton} onPress={() => router.push(`/chat/${id}`)}>
            <Text style={styles.secondaryButtonText}>Message</Text>
          </TouchableOpacity>
        </View>

        {/* Bio Section */}
        <View style={styles.bioSection}>
          <View style={styles.ratingContainer}>
            {renderStars(stats.rating)}
            <Text style={styles.ratingText}>{stats.rating.toFixed(1)} Rating</Text>
          </View>
          <View style={styles.badgesContainer}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Verified User</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: '#F59E0B', borderColor: '#F59E0B' }]}>
              <Text style={[styles.badgeText, { color: '#ffffff', fontWeight: 'bold' }]}>Top #{stats.communityRank} Contributor</Text>
            </View>
          </View>
        </View>

        {/* Posts Grid */}
        <View style={styles.postsGrid}>
          {mockPosts.map(post => {
            const isLocked = post.isPrivate && !amIFavorite;
            
            return (
              <View key={post.id} style={styles.postSquare}>
                {isLocked ? (
                  <View style={styles.lockedContainer}>
                    <Ionicons name="lock-closed" size={24} color="#8193B2" />
                    <Text style={styles.lockedText}>Favorites</Text>
                  </View>
                ) : (
                  <>
                    <Image 
                      source={{ uri: `https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=200&auto=format&fit=crop&sig=${post.id}` }} 
                      style={styles.postImage} 
                    />
                    {post.isPrivate && (
                      <View style={styles.favoritesOverlay}>
                        <Ionicons name="star" size={12} color="#F59E0B" />
                      </View>
                    )}
                  </>
                )}
              </View>
            );
          })}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B1020' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: '#233056' },
  backButton: { padding: 4 },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  content: { paddingTop: 16 },
  
  devControls: { paddingHorizontal: 16, marginBottom: 16, gap: 8 },
  devToggle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#332701', padding: 12, borderRadius: 8, gap: 8, borderWidth: 1, borderColor: '#F59E0B' },
  devToggleActive: { backgroundColor: '#F59E0B' },
  devToggleText: { color: '#F59E0B', fontWeight: 'bold', fontSize: 12 },
  devToggleTextActive: { color: '#ffffff' },

  topSection: { flexDirection: 'row', paddingHorizontal: 16, marginBottom: 24 },
  leftCol: { alignItems: 'center', marginRight: 16, width: 90 },
  avatarImage: { width: 70, height: 70, borderRadius: 35, marginBottom: 8, borderWidth: 2, borderColor: '#233056' },
  name: { fontSize: 14, fontWeight: 'bold', color: '#fff', textAlign: 'center' },
  handle: { fontSize: 12, color: '#9AA7C0', textAlign: 'center' },
  
  rightCol: { flex: 1, justifyContent: 'center' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  statBox: { flex: 1, alignItems: 'center' },
  statNumberRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 20 },
  statNumber: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  statLabel: { fontSize: 10, color: '#9AA7C0', marginTop: 4, textAlign: 'center' },

  actionButtons: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, marginBottom: 24 },
  primaryButton: { flex: 1, backgroundColor: '#4F7CFF', paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  secondaryButton: { flex: 1, backgroundColor: '#151D34', paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: '#233056', alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  secondaryButtonText: { color: '#e2e8f0', fontWeight: 'bold', fontSize: 14 },

  bioSection: { paddingHorizontal: 16, marginBottom: 24 },
  ratingContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, backgroundColor: '#151D34', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, alignSelf: 'flex-start', borderWidth: 1, borderColor: '#233056' },
  starsContainer: { flexDirection: 'row', marginRight: 8 },
  ratingText: { color: '#e2e8f0', fontSize: 12, fontWeight: 'bold' },
  badgesContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  badge: { backgroundColor: '#151D34', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, borderWidth: 1, borderColor: '#233056' },
  badgeText: { color: '#e2e8f0', fontSize: 12, fontWeight: '600' },

  postsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 2, paddingHorizontal: 16, paddingBottom: 32 },
  postSquare: { width: squareSize, height: squareSize, backgroundColor: '#151D34', justifyContent: 'center', alignItems: 'center', borderRadius: 4, position: 'relative', overflow: 'hidden' },
  postImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  
  lockedContainer: { alignItems: 'center', justifyContent: 'center', gap: 4 },
  lockedText: { color: '#8193B2', fontSize: 10, fontWeight: 'bold' },
  
  favoritesOverlay: { position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(0,0,0,0.5)', padding: 4, borderRadius: 12 },
});
