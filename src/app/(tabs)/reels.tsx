import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, FlatList, TouchableOpacity, Image, Modal, ScrollView, TextInput, KeyboardAvoidingView, Platform, Pressable, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { 
  trackCategoryInteraction, 
  getEntityCategory, 
  getPersonalizedList, 
  useUserInterests 
} from '../recommendationEngine';

const MY_USER = { username: 'me', avatar: 'https://i.pravatar.cc/150?u=me' };

// Mock friends for share menu and tagging
const MOCK_FRIENDS = [
  { id: 'f1', username: 'alex_dev', name: 'Alex Johnson', avatar: 'https://i.pravatar.cc/150?u=alex' },
  { id: 'f2', username: 'mike_99', name: 'Mike Smith', avatar: 'https://i.pravatar.cc/150?u=mike' },
  { id: 'f3', username: 'sarah_codes', name: 'Sarah Lee', avatar: 'https://i.pravatar.cc/150?u=sarah' },
  { id: 'f4', username: 'peer_gift', name: 'Gift Peer', avatar: 'https://i.pravatar.cc/150?u=peer' },
];

const INITIAL_REELS = [
  {
    id: '1',
    user: { id: 'u1', username: 'tahir_k', avatar: 'https://i.pravatar.cc/150?u=tahir' },
    description: 'Exploring the new Infinity reels! 🚀 #coding #app',
    likes: 120, dislikes: 10, shares: 45, isSaved: false,
    isAnonymous: false,
    community: 'React Native Devs',
    comments: [
      { id: 'c1', username: 'user_123', avatar: 'https://i.pravatar.cc/150?u=user1', text: 'This is amazing! How did you build this?', time: '2h', isMine: false, likes: 5, likedByMe: false, replies: [
        { id: 'r1', username: 'tahir_k', avatar: 'https://i.pravatar.cc/150?u=tahir', text: 'Using React Native and Expo! 🙌', time: '1h', isMine: false, likes: 2, likedByMe: false }
      ]}
    ]
  },
  {
    id: '2',
    user: { id: 'u2', username: 'alex_dev', avatar: 'https://i.pravatar.cc/150?u=alex' },
    description: 'Beautiful UI patterns in React Native 💅',
    likes: 50, dislikes: 60, shares: 12, isSaved: true,
    isAnonymous: true,
    community: 'Design Masters',
    comments: []
  },
  {
    id: '3',
    user: { id: 'u3', username: 'sarah_codes', avatar: 'https://i.pravatar.cc/150?u=sarah' },
    description: 'Late night debugging session ☕️',
    likes: 200, dislikes: 50, shares: 3, isSaved: false,
    isAnonymous: false,
    community: null,
    comments: []
  }
];

const ReelItem = ({ item, height, onOpenComments, onOpenShare }: any) => {
  const [isLiked, setIsLiked] = useState(false);
  const [isDisliked, setIsDisliked] = useState(false);
  const [isSaved, setIsSaved] = useState(item.isSaved);
  const [isFollowing, setIsFollowing] = useState(false);

  const lastTap = useRef<number | null>(null);

  const handleDoubleTap = () => {
    const now = Date.now();
    if (lastTap.current && (now - lastTap.current) < 300) {
      handleLike();
    } else {
      lastTap.current = now;
    }
  };

  const handleLike = () => {
    setIsLiked(!isLiked);
    if (!isLiked) {
      setIsDisliked(false);
      // Track interest interaction on heart
      const category = getEntityCategory(item.community || '', item.description);
      trackCategoryInteraction(category, 1.2);
    }
  };

  const handleDislike = () => {
    setIsDisliked(!isDisliked);
    if (!isDisliked) setIsLiked(false);
  };

  const navigateToProfile = () => {
    if (item.isAnonymous) return;
    const category = getEntityCategory(item.user.username, '');
    trackCategoryInteraction(category, 0.8);
    router.push(`/user/${item.user.username}`);
  };

  const navigateToCommunity = () => {
    if (item.community) {
      const category = getEntityCategory(item.community, '');
      trackCategoryInteraction(category, 0.8);
      router.push(`/community/${item.community}`);
    }
  };

  const currentLikes = item.likes + (isLiked ? 1 : 0);
  const currentDislikes = item.dislikes + (isDisliked ? 1 : 0);
  const netScore = currentLikes - currentDislikes;
  const displayLikes = netScore >= 0 ? netScore.toString() : "Like";
  const displayDislikes = netScore < 0 ? Math.abs(netScore).toString() : "Dislike";
  const total = currentLikes + currentDislikes;
  
  let csValue = 0;
  if (total > 0) {
    const ratio = currentLikes / total;
    if (ratio >= 0.90) {
      csValue = currentLikes * 0.15;
    } else if (ratio >= 0.50) {
      csValue = (currentLikes * 0.15) - (currentDislikes * 0.15);
    } else {
      csValue = 0;
    }
  }

  const displayCS = csValue > 0 ? csValue.toFixed(1) : '0';
  const totalComments = item.comments.reduce((total: number, c: any) => total + 1 + (c.replies?.length || 0), 0);

  return (
    <View style={[styles.reelContainer, { height }]}>
      <Pressable style={styles.videoPlaceholder} onPress={handleDoubleTap}>
        <Image source={{ uri: `https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=600&auto=format&fit=crop&sig=${item.id}` }} style={[StyleSheet.absoluteFillObject, {opacity: 0.6}]} blurRadius={3} />
        <Ionicons name="play-circle" size={80} color="rgba(255,255,255,0.6)" />
        <Text style={styles.videoPlaceholderText}>Video Content Here</Text>
      </Pressable>

      <View style={styles.rightBar}>
        <TouchableOpacity style={styles.actionButton} onPress={handleLike}>
          <Ionicons name={isLiked ? "heart" : "heart-outline"} size={32} color={isLiked ? "#ef4444" : "#fff"} />
          <Text style={styles.actionText}>{displayLikes}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={handleDislike}>
          <Ionicons name={isDisliked ? "heart-dislike" : "heart-dislike-outline"} size={32} color={isDisliked ? "#9AA7C0" : "#fff"} />
          <Text style={styles.actionText}>{displayDislikes}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={onOpenComments}>
          <Ionicons name="chatbubble-outline" size={30} color="#fff" />
          <Text style={styles.actionText}>{totalComments}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={onOpenShare}>
          <Ionicons name="paper-plane-outline" size={30} color="#fff" />
          <Text style={styles.actionText}>{item.shares}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={() => setIsSaved(!isSaved)}>
          <Ionicons name={isSaved ? "bookmark" : "bookmark-outline"} size={30} color={isSaved ? "#F59E0B" : "#fff"} />
          <Text style={styles.actionText}>Save</Text>
        </TouchableOpacity>

        {item.community && (
          <TouchableOpacity style={styles.communityAvatarBtn} onPress={navigateToCommunity}>
            <Image source={{ uri: `https://i.pravatar.cc/150?u=${item.community.replace(/\s+/g, '')}` }} style={styles.communityAvatarImage} />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.bottomInfo}>
        <View style={styles.userInfo}>
          <TouchableOpacity onPress={navigateToProfile} disabled={item.isAnonymous}>
            <Image source={{ uri: item.isAnonymous ? 'https://i.pravatar.cc/150?u=anonymous' : item.user.avatar }} style={styles.avatar} />
          </TouchableOpacity>
          <TouchableOpacity onPress={navigateToProfile} disabled={item.isAnonymous}>
            <Text style={styles.username}>{item.isAnonymous ? 'Anonymous' : item.user.username}</Text>
          </TouchableOpacity>
          {!item.isAnonymous && (
            <TouchableOpacity style={[styles.followButton, isFollowing && styles.followingButton]} onPress={() => setIsFollowing(!isFollowing)}>
              <Text style={styles.followText}>{isFollowing ? 'Following' : 'Follow'}</Text>
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.description}>{item.description}</Text>
        <View style={styles.audioInfo}>
          <Ionicons name="musical-notes" size={14} color="#fff" style={{ marginRight: 6 }} />
          <Text style={styles.audioText}>Original Audio - {item.user.username}</Text>
        </View>
      </View>
    </View>
  );
};

export default function ReelsScreen() {
  const [reels, setReels] = useState<any[]>(INITIAL_REELS);
  const [containerHeight, setContainerHeight] = useState(0);
  const [activeReelId, setActiveReelId] = useState<string | null>(null);
  const [showShare, setShowShare] = useState(false);
  
  // Hook to subscribe to user interest changes
  const interests = useUserInterests();
  
  // Comments state
  const [commentText, setCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState<{commentId: string, username: string} | null>(null);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingReplyId, setEditingReplyId] = useState<{parentId: string, replyId: string} | null>(null);
  
  // Tagging state
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [tagFilter, setTagFilter] = useState('');

  const activeReel = reels.find(r => r.id === activeReelId);

  const handleOpenComments = (id: string) => setActiveReelId(id);
  const handleCloseComments = () => {
    setActiveReelId(null);
    resetCommentState();
  };

  const resetCommentState = () => {
    setCommentText('');
    setReplyingTo(null);
    setEditingCommentId(null);
    setEditingReplyId(null);
    setShowSuggestions(false);
  };

  const handleTextChange = (text: string) => {
    setCommentText(text);
    
    // Simple tag detection: check if last word starts with @
    const words = text.split(' ');
    const lastWord = words[words.length - 1];
    if (lastWord.startsWith('@')) {
      const filter = lastWord.slice(1).toLowerCase();
      setTagFilter(filter);
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };

  const insertTag = (username: string) => {
    const words = commentText.split(' ');
    words.pop(); // Remove the partial @tag
    const newText = words.join(' ') + (words.length > 0 ? ' ' : '') + `@${username} `;
    setCommentText(newText);
    setShowSuggestions(false);
    
    // Simulate notification
    console.log(`Notification sent to @${username}`);
  };

  const handlePostComment = () => {
    if (!commentText.trim() || !activeReel) return;

    // Track interest interaction on comment
    const category = getEntityCategory(activeReel.community || '', activeReel.description || '');
    trackCategoryInteraction(category, 1.5);

    // Check for tags to notify
    const mentions = commentText.match(/@\w+/g) || [];
    mentions.forEach(m => console.log(`Notification: You were tagged by me ${m}`));

    setReels(prevReels => prevReels.map(reel => {
      if (reel.id !== activeReelId) return reel;
      
      const newCommentData = {
        id: Date.now().toString(),
        username: MY_USER.username,
        avatar: MY_USER.avatar,
        text: commentText.trim(),
        time: 'Just now',
        isMine: true,
        likes: 0,
        likedByMe: false,
        replies: []
      };

      let newComments = [...reel.comments];

      if (editingCommentId) {
        newComments = newComments.map(c => c.id === editingCommentId ? { ...c, text: commentText.trim() } : c);
      } else if (editingReplyId) {
        newComments = newComments.map(c => c.id === editingReplyId.parentId ? {
          ...c,
          replies: c.replies.map((r: any) => r.id === editingReplyId.replyId ? { ...r, text: commentText.trim() } : r)
        } : c);
      } else if (replyingTo) {
        newComments = newComments.map(c => c.id === replyingTo.commentId ? {
          ...c,
          replies: [...(c.replies || []), newCommentData]
        } : c);
      } else {
        newComments = [...newComments, newCommentData];
      }

      return { ...reel, comments: newComments };
    }));

    resetCommentState();
  };

  const deleteComment = (commentId: string, isReply = false, parentId: string | null = null) => {
    Alert.alert("Delete Comment", "Are you sure you want to delete this?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => {
        setReels(prevReels => prevReels.map(reel => {
          if (reel.id !== activeReelId) return reel;
          let newComments = [...reel.comments];
          if (isReply) {
            newComments = newComments.map(c => c.id === parentId ? { ...c, replies: c.replies.filter((r: any) => r.id !== commentId) } : c);
          } else {
            newComments = newComments.filter(c => c.id !== commentId);
          }
          return { ...reel, comments: newComments };
        }));
      }}
    ]);
  };

  const startEditComment = (commentId: string, text: string, isReply = false, parentId: string | null = null) => {
    setCommentText(text);
    if (isReply) {
      setEditingReplyId({ parentId: parentId as string, replyId: commentId });
    } else {
      setEditingCommentId(commentId);
    }
  };

  const toggleCommentLike = (commentId: string, isReply = false, parentId: string | null = null) => {
    setReels(prevReels => prevReels.map(reel => {
      if (reel.id !== activeReelId) return reel;
      let newComments = [...reel.comments];
      
      const toggle = (c: any) => ({
        ...c,
        likedByMe: !c.likedByMe,
        likes: c.likedByMe ? c.likes - 1 : c.likes + 1
      });

      if (isReply) {
        newComments = newComments.map(c => c.id === parentId ? { ...c, replies: c.replies.map((r: any) => r.id === commentId ? toggle(r) : r) } : c);
      } else {
        newComments = newComments.map(c => c.id === commentId ? toggle(c) : c);
      }
      return { ...reel, comments: newComments };
    }));
  };

  const renderCommentText = (text: string) => {
    const parts = text.split(/(@\w+)/g);
    return parts.map((part, i) => {
      if (part.startsWith('@')) {
        return <Text key={i} style={{ color: '#4F7CFF' }} onPress={() => router.push(`/user/${part.slice(1)}`)}>{part}</Text>;
      }
      return <Text key={i}>{part}</Text>;
    });
  };

  const personalizedReels = getPersonalizedList(
    reels,
    (r) => r.community || '',
    (r) => r.description || ''
  );

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems && viewableItems.length > 0) {
      const activeItem = viewableItems[0].item;
      const category = getEntityCategory(activeItem.community || '', activeItem.description || '');
      trackCategoryInteraction(category, 0.4); // smaller weight for viewing
    }
  }).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50
  }).current;

  const filteredSuggestions = MOCK_FRIENDS.filter(f => f.username.toLowerCase().includes(tagFilter));

  return (
    <View style={styles.container} onLayout={(e) => setContainerHeight(e.nativeEvent.layout.height)}>
      {containerHeight > 0 && (
        <FlatList
          data={personalizedReels}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ReelItem 
              item={item} 
              height={containerHeight} 
              onOpenComments={() => handleOpenComments(item.id)}
              onOpenShare={() => setShowShare(true)}
            />
          )}
          pagingEnabled
          showsVerticalScrollIndicator={false}
          snapToInterval={containerHeight}
          snapToAlignment="start"
          decelerationRate="fast"
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
        />
      )}

      {/* COMMENTS MODAL */}
      <Modal visible={!!activeReelId} animationType="slide" transparent={true} onRequestClose={handleCloseComments}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Comments</Text>
              <TouchableOpacity onPress={handleCloseComments}>
                <Ionicons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.commentsList}>
              {activeReel?.comments.map((comment: any) => (
                <View key={comment.id} style={styles.commentRow}>
                  <TouchableOpacity onPress={() => router.push(`/user/${comment.username}`)}>
                    <Image source={{ uri: comment.avatar }} style={styles.commentAvatar} />
                  </TouchableOpacity>
                  <View style={styles.commentBody}>
                    <TouchableOpacity onPress={() => router.push(`/user/${comment.username}`)}>
                      <Text style={styles.commentUser}>{comment.username} <Text style={styles.commentTime}>{comment.time}</Text></Text>
                    </TouchableOpacity>
                    <Text style={styles.commentText}>{renderCommentText(comment.text)}</Text>
                    <View style={styles.commentActions}>
                      <TouchableOpacity onPress={() => setReplyingTo({ commentId: comment.id, username: comment.username })}>
                        <Text style={styles.commentActionText}>Reply</Text>
                      </TouchableOpacity>
                      {comment.isMine && (
                        <>
                          <TouchableOpacity onPress={() => startEditComment(comment.id, comment.text)}>
                            <Text style={styles.commentActionText}>Edit</Text>
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => deleteComment(comment.id)}>
                            <Text style={styles.commentActionText}>Delete</Text>
                          </TouchableOpacity>
                        </>
                      )}
                    </View>
                    
                    {/* Nested Replies */}
                    {comment.replies?.map((reply: any) => (
                      <View key={reply.id} style={styles.replyRow}>
                        <TouchableOpacity onPress={() => router.push(`/user/${reply.username}`)}>
                          <Image source={{ uri: reply.avatar }} style={styles.commentAvatarSmall} />
                        </TouchableOpacity>
                        <View style={styles.commentBody}>
                          <TouchableOpacity onPress={() => router.push(`/user/${reply.username}`)}>
                            <Text style={styles.commentUser}>{reply.username} <Text style={styles.commentTime}>{reply.time}</Text></Text>
                          </TouchableOpacity>
                          <Text style={styles.commentText}>{renderCommentText(reply.text)}</Text>
                          <View style={styles.commentActions}>
                            <TouchableOpacity onPress={() => setReplyingTo({ commentId: comment.id, username: reply.username })}>
                              <Text style={styles.commentActionText}>Reply</Text>
                            </TouchableOpacity>
                            {reply.isMine && (
                              <>
                                <TouchableOpacity onPress={() => startEditComment(reply.id, reply.text, true, comment.id)}>
                                  <Text style={styles.commentActionText}>Edit</Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => deleteComment(reply.id, true, comment.id)}>
                                  <Text style={styles.commentActionText}>Delete</Text>
                                </TouchableOpacity>
                              </>
                            )}
                          </View>
                        </View>
                        <TouchableOpacity onPress={() => toggleCommentLike(reply.id, true, comment.id)} style={{ paddingLeft: 10 }}>
                          <Ionicons name={reply.likedByMe ? "heart" : "heart-outline"} size={14} color={reply.likedByMe ? "#ef4444" : "#8193B2"} />
                        </TouchableOpacity>
                      </View>
                    ))}

                  </View>
                  <TouchableOpacity onPress={() => toggleCommentLike(comment.id)}>
                    <Ionicons name={comment.likedByMe ? "heart" : "heart-outline"} size={16} color={comment.likedByMe ? "#ef4444" : "#8193B2"} />
                  </TouchableOpacity>
                </View>
              ))}
              {activeReel?.comments.length === 0 && (
                <Text style={{color: '#9AA7C0', textAlign: 'center', marginTop: 20}}>No comments yet.</Text>
              )}
            </ScrollView>
            
            {/* Tag Suggestions */}
            {showSuggestions && filteredSuggestions.length > 0 && (
              <View style={styles.suggestionsContainer}>
                {filteredSuggestions.map(friend => (
                  <TouchableOpacity key={friend.id} style={styles.suggestionRow} onPress={() => insertTag(friend.username)}>
                    <Image source={{uri: friend.avatar}} style={styles.suggestionAvatar} />
                    <Text style={styles.suggestionText}>{friend.username}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Input Section */}
            <View style={styles.commentInputWrapper}>
              {(replyingTo || editingCommentId || editingReplyId) && (
                <View style={styles.replyingIndicator}>
                  <Text style={styles.replyingText}>
                    {editingCommentId || editingReplyId ? 'Editing comment' : `Replying to ${replyingTo?.username}`}
                  </Text>
                  <TouchableOpacity onPress={resetCommentState}>
                    <Ionicons name="close-circle" size={16} color="#9AA7C0" />
                  </TouchableOpacity>
                </View>
              )}
              <View style={styles.commentInputContainer}>
                <Image source={{ uri: MY_USER.avatar }} style={styles.commentAvatar} />
                <TextInput 
                  style={styles.commentInput} 
                  placeholder={replyingTo ? `Reply to ${replyingTo.username}...` : "Add a comment..."} 
                  placeholderTextColor="#8193B2" 
                  value={commentText}
                  onChangeText={handleTextChange}
                />
                <TouchableOpacity 
                  style={[styles.postButton, !commentText.trim() && styles.postButtonDisabled]} 
                  onPress={handlePostComment}
                  disabled={!commentText.trim()}
                >
                  <Ionicons name="arrow-up-circle" size={32} color={commentText.trim() ? "#4F7CFF" : "#233056"} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* SHARE MODAL */}
      <Modal visible={showShare} animationType="slide" transparent={true} onRequestClose={() => setShowShare(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { height: '60%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Share to...</Text>
              <TouchableOpacity onPress={() => setShowShare(false)}>
                <Ionicons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
            <View style={styles.shareSearchContainer}>
              <Ionicons name="search" size={18} color="#8193B2" />
              <TextInput style={styles.shareSearchInput} placeholder="Search friends..." placeholderTextColor="#8193B2" />
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.shareSectionTitle}>Suggested (Most Frequent)</Text>
              {MOCK_FRIENDS.map(friend => (
                <TouchableOpacity key={friend.id} style={styles.shareFriendRow}>
                  <Image source={{ uri: friend.avatar }} style={styles.shareFriendAvatar} />
                  <View style={styles.shareFriendInfo}>
                    <Text style={styles.shareFriendName}>{friend.name}</Text>
                    <Text style={styles.shareFriendUsername}>@{friend.username}</Text>
                  </View>
                  <TouchableOpacity style={styles.sendButton}>
                    <Text style={styles.sendButtonText}>Send</Text>
                  </TouchableOpacity>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B1020' },
  reelContainer: { width: '100%', position: 'relative', backgroundColor: '#0B1020', borderBottomWidth: 1, borderBottomColor: '#0B1020' },
  videoPlaceholder: { ...StyleSheet.absoluteFillObject, backgroundColor: '#151D34', justifyContent: 'center', alignItems: 'center' },
  videoPlaceholderText: { color: 'rgba(255,255,255,0.4)', marginTop: 12, fontSize: 16, fontWeight: 'bold' },
  rightBar: { position: 'absolute', right: 8, bottom: 80, alignItems: 'center', gap: 16 },
  actionButton: { alignItems: 'center' },
  actionText: { color: '#fff', fontSize: 12, fontWeight: 'bold', marginTop: 4, textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2 },
  communityAvatarBtn: { marginTop: 10, borderWidth: 2, borderColor: '#F59E0B', borderRadius: 8, padding: 2 },
  communityAvatarImage: { width: 30, height: 30, borderRadius: 6 },
  bottomInfo: { position: 'absolute', left: 16, bottom: 24, right: 80 },
  userInfo: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatar: { width: 36, height: 36, borderRadius: 18, marginRight: 10, borderWidth: 1, borderColor: '#fff' },
  username: { color: '#fff', fontWeight: 'bold', fontSize: 15, marginRight: 12 },
  followButton: { borderWidth: 1, borderColor: '#fff', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 16 },
  followingButton: { backgroundColor: '#233056', borderColor: '#233056' },
  followText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  description: { color: '#fff', fontSize: 14, marginBottom: 12, lineHeight: 20 },
  audioInfo: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.3)', alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  audioText: { color: '#fff', fontSize: 12 },
  
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#0B1020', borderTopLeftRadius: 20, borderTopRightRadius: 20, height: '75%', padding: 16 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#151D34' },
  modalTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  
  commentsList: { flex: 1 },
  commentRow: { flexDirection: 'row', marginBottom: 20 },
  commentAvatar: { width: 36, height: 36, borderRadius: 18, marginRight: 12 },
  commentAvatarSmall: { width: 24, height: 24, borderRadius: 12, marginRight: 8 },
  commentBody: { flex: 1 },
  commentUser: { color: '#9AA7C0', fontSize: 13, fontWeight: 'bold', marginBottom: 4 },
  commentTime: { fontWeight: 'normal', color: '#8193B2' },
  commentText: { color: '#e2e8f0', fontSize: 14, marginBottom: 6 },
  commentActions: { flexDirection: 'row', marginBottom: 12, gap: 12 },
  commentActionText: { color: '#8193B2', fontSize: 12, fontWeight: 'bold' },
  replyRow: { flexDirection: 'row', marginTop: 8 },
  
  suggestionsContainer: { backgroundColor: '#151D34', borderRadius: 8, padding: 8, marginBottom: 8, maxHeight: 150 },
  suggestionRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#233056' },
  suggestionAvatar: { width: 24, height: 24, borderRadius: 12, marginRight: 8 },
  suggestionText: { color: '#fff', fontSize: 14 },

  commentInputWrapper: { paddingTop: 16, borderTopWidth: 1, borderTopColor: '#151D34', backgroundColor: '#0B1020' },
  replyingIndicator: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#151D34', padding: 8, borderRadius: 8, marginBottom: 8 },
  replyingText: { color: '#9AA7C0', fontSize: 12 },
  commentInputContainer: { flexDirection: 'row', alignItems: 'center' },
  commentInput: { flex: 1, backgroundColor: '#151D34', color: '#fff', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, marginRight: 8 },
  postButton: { justifyContent: 'center', alignItems: 'center' },
  postButtonDisabled: { opacity: 0.5 },

  shareSearchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#151D34', borderRadius: 12, paddingHorizontal: 12, marginBottom: 16 },
  shareSearchInput: { flex: 1, color: '#fff', paddingVertical: 12, paddingHorizontal: 8 },
  shareSectionTitle: { color: '#9AA7C0', fontSize: 14, fontWeight: 'bold', marginBottom: 16 },
  shareFriendRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  shareFriendAvatar: { width: 48, height: 48, borderRadius: 24, marginRight: 12 },
  shareFriendInfo: { flex: 1 },
  shareFriendName: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  shareFriendUsername: { color: '#9AA7C0', fontSize: 13 },
  sendButton: { backgroundColor: '#4F7CFF', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  sendButtonText: { color: '#fff', fontWeight: 'bold' },
});
