import React, { useState, useRef, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, PanResponder, Image, Modal, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useJoinedCommunities } from '../joinedCommunitiesState';
import { useUserInterests } from '../recommendationEngine';

const CATEGORY_LABELS: Record<string, string> = {
  'AI/Research': 'AI & Research',
  'Coding/Development': 'Coding & Dev',
  'Design/UI': 'UI/UX Design',
  'Databases/Engineering': 'Databases',
};

const COMMUNITY_DETAILS: Record<string, { role: string; rank: number }> = {
  'gift university': { role: 'Student', rank: 12 },
  'ai enthusiasts': { role: 'Member', rank: 45 },
  'react native devs': { role: 'Contributor', rank: 120 },
  'react native developers': { role: 'Contributor', rank: 120 },
};

const MOCK_ACCOUNTS = [
  {
    username: 'tahir_k',
    name: 'Tahir Khokhar',
    avatar: 'https://i.pravatar.cc/150?u=tahir_k',
    isLoggedIn: true,
    stats: {
      posts: 14,
      followers: 1240,
      following: 350,
      cs: 1245.5,
      communityRank: 12,
      worldRank: 489,
      rating: 4.8,
    },
    correctPassword: '',
  },
  {
    username: 'alex_dev',
    name: 'Alex Johnson',
    avatar: 'https://i.pravatar.cc/150?u=alex_dev',
    isLoggedIn: false,
    stats: {
      posts: 28,
      followers: 4310,
      following: 180,
      cs: 920.0,
      communityRank: 45,
      worldRank: 1205,
      rating: 4.5,
    },
    correctPassword: 'password123',
  },
  {
    username: 'sarah_codes',
    name: 'Sarah Lee',
    avatar: 'https://i.pravatar.cc/150?u=sarah_codes',
    isLoggedIn: true,
    stats: {
      posts: 42,
      followers: 8920,
      following: 420,
      cs: 2150.0,
      communityRank: 4,
      worldRank: 88,
      rating: 4.9,
    },
    correctPassword: '',
  }
];

const { width } = Dimensions.get('window');
const squareSize = (width - 32 - 4) / 3; // 3 columns, 2px gap, 16px padding on sides

export default function ProfileScreen() {
  const [activeTab, setActiveTab] = useState<'profile' | 'community'>('profile');
  const [postTab, setPostTab] = useState<'pictures' | 'videos' | 'descriptive'>('pictures');
  const joinedCommunities = useJoinedCommunities();
  const [showInterests, setShowInterests] = useState(true);
  const interests = useUserInterests();

  const [isSwitchModalVisible, setIsSwitchModalVisible] = useState(false);
  const [accounts, setAccounts] = useState(MOCK_ACCOUNTS);
  const [activeUsername, setActiveUsername] = useState('tahir_k');

  // Password prompt state
  const [unlockAccount, setUnlockAccount] = useState<typeof MOCK_ACCOUNTS[0] | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const activeAccount = accounts.find(acc => acc.username === activeUsername) || accounts[0];

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      const newUri = result.assets[0].uri;
      setAccounts(prev => prev.map(acc => acc.username === activeUsername ? { ...acc, avatar: newUri } : acc));
    }
  };

  const profileScrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (profileScrollViewRef.current) {
      const index = activeTab === 'profile' ? 0 : 1;
      profileScrollViewRef.current.scrollTo({
        x: index * Dimensions.get('window').width,
        animated: true,
      });
    }
  }, [activeTab]);

  // Visibility toggles state
  const [showPosts, setShowPosts] = useState(true);
  const [showFollowers, setShowFollowers] = useState(true);
  const [showFollowing, setShowFollowing] = useState(true);
  const [showCS, setShowCS] = useState(true);
  const [showCommRank, setShowCommRank] = useState(true);
  const [showWorldRank, setShowWorldRank] = useState(true);

  const stats = activeAccount.stats;

  const [mockPosts, setMockPosts] = useState(
    Array.from({length: 12}).map((_, i) => ({ id: i.toString(), isPrivate: false }))
  );

  const togglePostPrivacy = (id: string) => {
    setMockPosts(posts => posts.map(p => p.id === id ? { ...p, isPrivate: !p.isPrivate } : p));
  };

  const renderStatBox = (value: number | string, label: string, isVisible: boolean, toggleVisible: () => void) => (
    <View style={styles.statBox}>
      <View style={styles.statNumberRow}>
        <Text style={styles.statNumber}>{isVisible ? value : '***'}</Text>
        <TouchableOpacity onPress={toggleVisible} style={styles.eyeIconContainer}>
          <Ionicons name={isVisible ? "eye-outline" : "eye-off-outline"} size={14} color="#8193B2" />
        </TouchableOpacity>
      </View>
      <Text style={styles.statLabel} numberOfLines={1}>{label}</Text>
    </View>
  );

  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      let iconName = "star-outline";
      if (i <= rating) {
        iconName = "star";
      } else if (i - 0.5 <= rating) {
        iconName = "star-half";
      }
      stars.push(<Ionicons key={i} name={iconName as any} size={14} color="#F59E0B" />);
    }
    return <View style={styles.starsContainer}>{stars}</View>;
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Custom Header */}
      <View style={styles.customHeader}>
        <View style={styles.headerTabs}>
          <TouchableOpacity onPress={() => setActiveTab('profile')}>
            <Text style={[styles.headerTab, activeTab === 'profile' && styles.headerTabActive]}>Profile</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setActiveTab('community')}>
            <Text style={[styles.headerTab, activeTab === 'community' && styles.headerTabActive]}>Community</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => setIsSwitchModalVisible(true)} style={styles.switchAccountBtn}>
            <Text style={styles.switchAccountText}>@{activeAccount.username}</Text>
            <Ionicons name="chevron-down" size={14} color="#9AA7C0" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/settings')} style={styles.menuBtn}>
            <Ionicons name="menu" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        ref={profileScrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          const contentOffset = e.nativeEvent.contentOffset.x;
          const pageWidth = e.nativeEvent.layoutMeasurement.width || Dimensions.get('window').width;
          const page = Math.round(contentOffset / pageWidth);
          if (page === 0) {
            setActiveTab('profile');
          } else {
            setActiveTab('community');
          }
        }}
        style={{ flex: 1 }}
      >
        {/* Slide 1: Profile */}
        <View style={{ width: Dimensions.get('window').width }}>
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.topSection}>
              <View style={styles.leftCol}>
                <TouchableOpacity onPress={pickImage} style={styles.avatarContainer}>
                  <Image source={{ uri: activeAccount.avatar || 'https://i.pravatar.cc/150?u=tahir_k' }} style={styles.avatarImage} />
                  <View style={styles.editAvatarBadge}>
                    <Ionicons name="camera" size={14} color="#fff" />
                  </View>
                </TouchableOpacity>
                <Text style={styles.name}>{activeAccount.name}</Text>
                <Text style={styles.handle}>@{activeAccount.username}</Text>
              </View>

              <View style={styles.rightCol}>
                <View style={styles.statsRow}>
                  {renderStatBox(stats.posts, 'Posts', showPosts, () => setShowPosts(!showPosts))}
                  {renderStatBox(stats.followers, 'Followers', showFollowers, () => setShowFollowers(!showFollowers))}
                  {renderStatBox(stats.following, 'Following', showFollowing, () => setShowFollowing(!showFollowing))}
                </View>
                <View style={styles.statsRow}>
                  {renderStatBox(stats.cs.toFixed(1), 'Total CP', showCS, () => setShowCS(!showCS))}
                  {renderStatBox(stats.communityRank, 'Comm Rank', showCommRank, () => setShowCommRank(!showCommRank))}
                  {renderStatBox(stats.worldRank, 'World Rank', showWorldRank, () => setShowWorldRank(!showWorldRank))}
                </View>
              </View>

            </View>

            {/* Bio / Extra Info Section */}
            <View style={styles.bioSection}>
              {/* Interests Section */}
              <View style={styles.interestsContainer}>
                <View style={styles.interestsHeader}>
                  <Text style={styles.interestsTitle}>Assigned Interests</Text>
                  <TouchableOpacity onPress={() => setShowInterests(!showInterests)} style={styles.eyeIconContainer}>
                    <Ionicons name={showInterests ? "eye-outline" : "eye-off-outline"} size={16} color="#8193B2" />
                  </TouchableOpacity>
                </View>
                <View style={styles.interestsBadgesRow}>
                  {showInterests ? (
                    Object.entries(interests)
                      .sort((a, b) => b[1] - a[1])
                      .filter(([_, score]) => score >= 1.0)
                      .map(([category]) => (
                        <View key={category} style={styles.interestBadge}>
                          <Text style={styles.interestBadgeText}>{CATEGORY_LABELS[category] || category}</Text>
                        </View>
                      ))
                  ) : (
                    <Text style={styles.hiddenInterestsText}>Interests Hidden (Private)</Text>
                  )}
                </View>
              </View>

              <View style={styles.ratingContainer}>
                {renderStars(stats.rating)}
                <Text style={styles.ratingText}>{stats.rating.toFixed(1)} Rating</Text>
              </View>

              <View style={styles.badgesContainer}>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>GIFT University</Text>
                </View>
                <View style={[styles.badge, styles.tkcBadge]}>
                  <Text style={styles.tkcBadgeText}>Top #{stats.communityRank} Contributor</Text>
                </View>
              </View>
            </View>

            {/* Post Type Tabs */}
            <View style={styles.postTypeTabs}>
              <TouchableOpacity onPress={() => setPostTab('pictures')} style={[styles.postTypeTab, postTab === 'pictures' && styles.postTypeTabActive]}>
                <Ionicons name="images" size={20} color={postTab === 'pictures' ? "#fff" : "#8193B2"} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setPostTab('videos')} style={[styles.postTypeTab, postTab === 'videos' && styles.postTypeTabActive]}>
                <Ionicons name="play-circle" size={20} color={postTab === 'videos' ? "#fff" : "#8193B2"} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setPostTab('descriptive')} style={[styles.postTypeTab, postTab === 'descriptive' && styles.postTypeTabActive]}>
                <Ionicons name="document-text" size={20} color={postTab === 'descriptive' ? "#fff" : "#8193B2"} />
              </TouchableOpacity>
            </View>

            {/* Posts Grid (Instagram style) */}
            <View style={styles.postsGrid}>
              {mockPosts.map(post => (
                <View key={post.id} style={styles.postSquare}>
                  <Image 
                    source={{ uri: `https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=200&auto=format&fit=crop&sig=${post.id}` }} 
                    style={styles.postImage} 
                  />
                  
                  <TouchableOpacity style={styles.postEyeButton} onPress={() => togglePostPrivacy(post.id)}>
                    <Ionicons name={post.isPrivate ? "eye-off" : "eye"} size={20} color="rgba(255,255,255,0.8)" />
                  </TouchableOpacity>
                  
                  {post.isPrivate && (
                    <View style={styles.favoritesOverlay}>
                      <Ionicons name="star" size={12} color="#F59E0B" />
                      <Text style={styles.favoritesText}>Favorites</Text>
                    </View>
                  )}
                </View>
              ))}
            </View>

          </ScrollView>
        </View>
        
        {/* Slide 2: Community */}
        <View style={{ width: Dimensions.get('window').width }}>
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.bioSection}>
              <Text style={styles.communitySectionTitle}>My Communities</Text>
              <Text style={styles.communitySectionDesc}>You are actively contributing to the following communities.</Text>
              
              {joinedCommunities.map((communityName) => {
                const details = COMMUNITY_DETAILS[communityName.toLowerCase().trim()] || { role: 'Member', rank: 250 };
                return (
                  <TouchableOpacity 
                    key={communityName} 
                    style={styles.communityCard} 
                    onPress={() => router.push(`/community/${communityName}`)}
                  >
                    <Text style={styles.communityCardTitle}>{communityName}</Text>
                    <Text style={styles.communityCardDesc}>Role: {details.role} • Comm Rank: {details.rank}</Text>
                  </TouchableOpacity>
                );
              })}

              {joinedCommunities.length === 0 && (
                <Text style={{ color: '#9AA7C0', textAlign: 'center', marginTop: 24, fontSize: 14, fontStyle: 'italic' }}>
                  You have not joined any communities yet.
                </Text>
              )}
            </View>
          </ScrollView>
        </View>
      </ScrollView>

      {/* Switch Account Bottom Sheet Modal */}
      <Modal visible={isSwitchModalVisible} transparent animationType="slide" onRequestClose={() => setIsSwitchModalVisible(false)}>
        <View style={styles.switchModalOverlay}>
          <View style={styles.switchModalContent}>
            <View style={styles.switchModalHeader}>
              <Text style={styles.switchModalTitle}>Switch Account</Text>
              <TouchableOpacity onPress={() => setIsSwitchModalVisible(false)}>
                <Ionicons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.accountsList}>
              {accounts.map((acc) => {
                const isActive = acc.username === activeUsername;
                return (
                  <TouchableOpacity 
                    key={acc.username} 
                    style={[styles.accountItem, isActive && styles.accountItemActive]}
                    onPress={() => {
                      if (acc.isLoggedIn) {
                        setActiveUsername(acc.username);
                        setIsSwitchModalVisible(false);
                      } else {
                        setUnlockAccount(acc);
                        setPasswordInput('');
                        setPasswordError('');
                      }
                    }}
                  >
                    <Image source={{ uri: acc.avatar }} style={styles.accountAvatar} />
                    <View style={styles.accountInfo}>
                      <Text style={styles.accountName}>{acc.name}</Text>
                      <Text style={styles.accountHandle}>@{acc.username}</Text>
                    </View>
                    <View style={styles.accountStatus}>
                      {isActive ? (
                        <Ionicons name="checkmark-circle" size={24} color="#4F7CFF" />
                      ) : acc.isLoggedIn ? (
                        <Text style={styles.accountStatusText}>Logged In</Text>
                      ) : (
                        <View style={styles.lockedBadge}>
                          <Ionicons name="lock-closed" size={12} color="#F59E0B" style={{ marginRight: 4 }} />
                          <Text style={styles.lockedText}>Locked</Text>
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <TouchableOpacity 
              style={styles.addAccountBtn}
              onPress={() => {
                setIsSwitchModalVisible(false);
                router.push('/(auth)/login');
              }}
            >
              <Ionicons name="add-circle-outline" size={20} color="#F59E0B" />
              <Text style={styles.addAccountBtnText}>Log in with another Account</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Password Prompt Modal */}
      <Modal visible={!!unlockAccount} transparent animationType="fade" onRequestClose={() => setUnlockAccount(null)}>
        <View style={styles.passwordModalOverlay}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.passwordModalContent}>
            <Text style={styles.passwordModalTitle}>Enter Password</Text>
            <Text style={styles.passwordModalSub}>Enter password to unlock @{unlockAccount?.username}</Text>

            <TextInput
              style={styles.passwordInput}
              placeholder="Password"
              placeholderTextColor="#8193B2"
              secureTextEntry
              value={passwordInput}
              onChangeText={(txt) => {
                setPasswordInput(txt);
                setPasswordError('');
              }}
              autoFocus
            />

            {passwordError ? <Text style={styles.passwordErrorText}>{passwordError}</Text> : null}

            <View style={styles.passwordModalActions}>
              <TouchableOpacity 
                style={[styles.passwordBtn, styles.passwordCancelBtn]} 
                onPress={() => setUnlockAccount(null)}
              >
                <Text style={styles.passwordBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.passwordBtn, styles.passwordSubmitBtn]}
                onPress={() => {
                  if (unlockAccount && passwordInput === unlockAccount.correctPassword) {
                    setAccounts(prev => prev.map(a => a.username === unlockAccount.username ? { ...a, isLoggedIn: true } : a));
                    setActiveUsername(unlockAccount.username);
                    setUnlockAccount(null);
                    setIsSwitchModalVisible(false);
                  } else {
                    setPasswordError('Incorrect password. Please try again.');
                  }
                }}
              >
                <Text style={styles.passwordBtnText}>Unlock & Login</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B1020',
  },
  customHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#151D34',
    backgroundColor: '#0B1020',
  },
  headerTabs: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  headerTab: {
    color: '#8193B2',
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerTabActive: {
    color: '#fff',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  switchAccountBtn: {
    flexDirection: 'row', 
    alignItems: 'center', 
    marginRight: 12, 
    backgroundColor: '#151D34', 
    paddingHorizontal: 10, 
    paddingVertical: 4, 
    borderRadius: 16, 
    borderWidth: 1, 
    borderColor: '#233056'
  },
  switchAccountText: {
    color: '#fff', 
    fontSize: 12, 
    marginRight: 4, 
    fontWeight: 'bold'
  },
  menuBtn: {
    padding: 4,
  },
  content: {
    paddingTop: 16,
  },
  topSection: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  leftCol: {
    alignItems: 'center',
    marginRight: 16,
    width: 90,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 8,
  },
  avatarImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2,
    borderColor: '#233056',
  },
  editAvatarBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#4F7CFF',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#0B1020',
  },
  name: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  handle: {
    fontSize: 12,
    color: '#9AA7C0',
    textAlign: 'center',
  },
  rightCol: {
    flex: 1,
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statNumberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  eyeIconContainer: {
    marginLeft: 4,
    padding: 2,
  },
  statLabel: {
    fontSize: 10,
    color: '#9AA7C0',
    marginTop: 2,
    textAlign: 'center',
  },
  bioSection: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: '#151D34',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#233056',
  },
  starsContainer: {
    flexDirection: 'row',
    marginRight: 8,
  },
  ratingText: {
    color: '#e2e8f0',
    fontSize: 12,
    fontWeight: 'bold',
  },
  badgesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badge: {
    backgroundColor: '#151D34',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#233056',
  },
  badgeText: {
    color: '#e2e8f0',
    fontSize: 12,
    fontWeight: '600',
  },
  tkcBadge: {
    backgroundColor: '#F59E0B',
    borderColor: '#F59E0B',
  },
  tkcBadgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  postTypeTabs: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderBottomWidth: 1,
    borderBottomColor: '#151D34',
    marginBottom: 16,
  },
  postTypeTab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
  },
  postTypeTabActive: {
    borderBottomWidth: 2,
    borderBottomColor: '#4F7CFF',
  },
  postsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 2,
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  postSquare: {
    width: squareSize,
    height: squareSize,
    backgroundColor: '#151D34',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 4,
    position: 'relative',
    overflow: 'hidden',
  },
  postImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  postEyeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 12,
    padding: 4,
  },
  favoritesOverlay: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.8)', // Dark gold tint
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    gap: 4,
  },
  favoritesText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  communitySectionTitle: {
    color: '#fff', 
    fontSize: 18, 
    fontWeight: 'bold', 
    marginBottom: 8
  },
  communitySectionDesc: {
    color: '#9AA7C0', 
    fontSize: 14, 
    marginBottom: 24
  },
  communityCard: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 6,
    backgroundColor: '#151D34', 
    padding: 16, 
    borderRadius: 12, 
    borderWidth: 1, 
    borderColor: '#233056', 
    marginBottom: 12
  },
  communityCardTitle: {
    color: '#fff', 
    fontSize: 16, 
    fontWeight: 'bold'
  },
  communityCardDesc: {
    color: '#9AA7C0', 
    fontSize: 14, 
    marginTop: 6
  },
  interestsContainer: {
    marginBottom: 16,
    backgroundColor: '#151D34',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#233056',
  },
  interestsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  interestsTitle: {
    color: '#8193B2',
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  interestsBadgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
  },
  interestBadge: {
    backgroundColor: '#4F7CFF',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  interestBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  hiddenInterestsText: {
    color: '#8193B2',
    fontSize: 12,
    fontStyle: 'italic',
  },
  switchModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  switchModalContent: {
    backgroundColor: '#0B1020',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    borderColor: '#233056',
    maxHeight: '60%',
    padding: 16,
  },
  switchModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#151D34',
  },
  switchModalTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  accountsList: {
    marginBottom: 16,
  },
  accountItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#151D34',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#233056',
  },
  accountItemActive: {
    borderColor: '#4F7CFF',
    backgroundColor: '#1d2a4e',
  },
  accountAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  accountInfo: {
    flex: 1,
  },
  accountName: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  accountHandle: {
    color: '#9AA7C0',
    fontSize: 12,
    marginTop: 2,
  },
  accountStatus: {
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  accountStatusText: {
    color: '#4F7CFF',
    fontSize: 12,
    fontWeight: '600',
  },
  lockedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  lockedText: {
    color: '#F59E0B',
    fontSize: 12,
    fontWeight: 'bold',
  },
  addAccountBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#151D34',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#F59E0B',
    marginBottom: 8,
    gap: 8,
  },
  addAccountBtnText: {
    color: '#F59E0B',
    fontWeight: 'bold',
    fontSize: 14,
  },

  passwordModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  passwordModalContent: {
    backgroundColor: '#151D34',
    width: '100%',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#233056',
    padding: 20,
    alignItems: 'center',
  },
  passwordModalTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  passwordModalSub: {
    color: '#9AA7C0',
    fontSize: 13,
    marginBottom: 20,
    textAlign: 'center',
  },
  passwordInput: {
    backgroundColor: '#0B1020',
    color: '#fff',
    width: '100%',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#233056',
    marginBottom: 12,
  },
  passwordErrorText: {
    color: '#ef4444',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  passwordModalActions: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  passwordBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  passwordCancelBtn: {
    backgroundColor: '#0B1020',
    borderWidth: 1,
    borderColor: '#233056',
  },
  passwordSubmitBtn: {
    backgroundColor: '#4F7CFF',
  },
  passwordBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  }
});

