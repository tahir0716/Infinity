import React, { useState, useRef, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Share, Modal, TextInput, KeyboardAvoidingView, Platform, ScrollView, Image, Alert, Dimensions, Keyboard, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { 
  trackCategoryInteraction, 
  trackSearchQuery, 
  getEntityCategory, 
  getEntityInterestScore, 
  getPersonalizedList, 
  useUserInterests 
} from '../recommendationEngine';

// Define the scoring system as requested
const CS_RULES = {
  POST_LIKE: 0.25,
  POST_DISLIKE: -0.25,
  POST_COMMENT: 0.25,
  COMMENT_LIKE: 0.05,
  COMMENT_DISLIKE: -0.05,
  COMMENT_REPLY: 0.1,
  SHARE_ACTION_BASE: 0.2, 
};

const INITIAL_POSTS: any[] = [
  {
    id: '1',
    author: 'tahir_khokhar',
    authorName: 'Tahir Khokhar',
    community: 'GIFT University',
    title: 'AI Moderation Systems Research',
    content: 'Just published my new research paper on AI moderation systems! This paper explores the intricacies of handling false positives in real-time content moderation using advanced LLM pipelines. We also discuss scaling strategies for large communities and edge cases encountered during testing.',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=800&auto=format&fit=crop',
    likes: 145,
    dislikes: 10,
    authorCS: 150.75,
    userVote: null as 'up' | 'down' | null,
    isAnonymous: false,
    timestamp: '2h ago',
    comments: [
      { id: 'c1', author: 'peer@gift.edu.pk', content: 'Amazing work! Looking forward to reading it.', likes: 5, dislikes: 0, userVote: null, replies: [] }
    ]
  },
  {
    id: 's1',
    isSuggested: true,
    suggestions: [
      { id: 'su1', author: 'alex_dev', authorName: 'Alex Johnson', followers: '2.4k' },
      { id: 'su2', author: 'mike_99', authorName: 'Mike Smith', followers: '1.2k' },
      { id: 'su3', author: 'sarah_codes', authorName: 'Sarah Lee', followers: '890' }
    ],
    author: '',
    authorName: '',
    community: '',
    title: '',
    content: '',
    mediaType: null,
    mediaUrl: null,
    likes: 0, dislikes: 0, authorCS: 0, userVote: null as 'up' | 'down' | null, isAnonymous: false, timestamp: '', comments: []
  },
  {
    id: '2',
    author: 'Anonymous',
    authorName: 'Anonymous',
    community: '',
    title: 'Best frameworks for 2026?',
    content: 'What are the best frameworks for building cross-platform apps in 2026? I have been looking into React Native, Flutter, and some of the newer web-based wrappers. Would love to hear some thoughts from experienced developers.',
    mediaType: null,
    mediaUrl: null,
    likes: 35,
    dislikes: 40,
    authorCS: 42.5,
    userVote: null as 'up' | 'down' | null,
    isAnonymous: true,
    timestamp: '4h ago',
    comments: []
  },
  {
    id: '3',
    author: 'scholar_sarah',
    authorName: 'Dr. Sarah Connor',
    community: 'Cross-Community Post',
    title: 'Distributed Systems Real-time Demo',
    content: 'Check out this quick demo of the distributed system running in real-time! The architecture handles failovers gracefully and scales dynamically based on load. Very proud of what the team has accomplished this week.',
    mediaType: 'video',
    mediaUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=800&auto=format&fit=crop',
    likes: 890,
    dislikes: 25,
    authorCS: 1205.5,
    userVote: null as 'up' | 'down' | null,
    isAnonymous: false,
    timestamp: '1d ago',
    comments: []
  },
  {
    id: '4',
    author: 'prof_smith',
    authorName: 'Prof. Alan Smith',
    community: 'Computer Science',
    title: 'Lecture 4: Database Normalization',
    content: 'Please find the attached presentation slides and notes for today\'s lecture. Make sure to review the 3NF examples before the quiz next week.',
    mediaType: 'document',
    mediaUrl: 'Lecture_4_Normalization.pdf',
    likes: 112,
    dislikes: 2,
    authorCS: 340.5,
    userVote: null as 'up' | 'down' | null,
    isAnonymous: false,
    timestamp: '2h ago',
    comments: []
  }
];

const MOCK_FRIENDS = [
  { id: 'f1', username: 'alex_dev', name: 'Alex Johnson', avatar: 'https://i.pravatar.cc/150?u=alex' },
  { id: 'f2', username: 'mike_99', name: 'Mike Smith', avatar: 'https://i.pravatar.cc/150?u=mike' },
  { id: 'f3', username: 'sarah_codes', name: 'Sarah Lee', avatar: 'https://i.pravatar.cc/150?u=sarah' },
  { id: 'f4', username: 'peer_gift', name: 'Gift Peer', avatar: 'https://i.pravatar.cc/150?u=peer' },
];
const SEARCHABLE_ITEMS = [
  { id: 'u1', name: 'Tahir Khokhar', handle: 'tahir_khokhar', type: 'user', avatar: 'https://i.pravatar.cc/150?u=tahir_khokhar' },
  { id: 'u2', name: 'Alex Johnson', handle: 'alex_dev', type: 'user', avatar: 'https://i.pravatar.cc/150?u=alex_dev' },
  { id: 'u3', name: 'Mike Smith', handle: 'mike_99', type: 'user', avatar: 'https://i.pravatar.cc/150?u=mike_99' },
  { id: 'u4', name: 'Sarah Lee', handle: 'sarah_codes', type: 'user', avatar: 'https://i.pravatar.cc/150?u=sarah_codes' },
  { id: 'u5', name: 'Dr. Sarah Connor', handle: 'scholar_sarah', type: 'user', avatar: 'https://i.pravatar.cc/150?u=scholar_sarah' },
  { id: 'u6', name: 'Prof. Alan Smith', handle: 'prof_smith', type: 'user', avatar: 'https://i.pravatar.cc/150?u=prof_smith' },
  { id: 'c1', name: 'GIFT University', members: '12k', type: 'community' },
  { id: 'c2', name: 'Computer Science', members: '4.5k', type: 'community' },
  { id: 'c3', name: 'Cross-Community Post', members: '8k', type: 'community' },
  { id: 'c4', name: 'React Native Devs', members: '120k', type: 'community' },
];

const MOCK_REELS = [
  {
    id: '1',
    user: { id: 'u1', username: 'tahir_k', avatar: 'https://i.pravatar.cc/150?u=tahir' },
    description: 'Exploring the new Infinity reels! 🚀 #coding #app',
    likes: 120, dislikes: 10, shares: 45, isSaved: false,
    isAnonymous: false,
    community: 'React Native Devs',
  },
  {
    id: '2',
    user: { id: 'u2', username: 'alex_dev', avatar: 'https://i.pravatar.cc/150?u=alex' },
    description: 'Beautiful UI patterns in React Native 💅 #design #ui',
    likes: 50, dislikes: 60, shares: 12, isSaved: true,
    isAnonymous: true,
    community: 'Design Masters',
  },
  {
    id: '3',
    user: { id: 'u3', username: 'sarah_codes', avatar: 'https://i.pravatar.cc/150?u=sarah' },
    description: 'Late night debugging session ☕️ #coding #debugging',
    likes: 200, dislikes: 50, shares: 3, isSaved: false,
    isAnonymous: false,
    community: null,
  }
];

const levenshtein = (a: string, b: string) => {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  const matrix = Array(b.length + 1).fill(null).map(() => Array(a.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) matrix[0][i] = i;
  for (let j = 0; j <= b.length; j++) matrix[j][0] = j;
  for (let j = 1; j <= b.length; j++) {
    for (let i = 1; i <= a.length; i++) {
      const indicator = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[j][i] = Math.min(
        matrix[j][i - 1] + 1,
        matrix[j - 1][i] + 1,
        matrix[j - 1][i - 1] + indicator
      );
    }
  }
  return matrix[b.length][a.length];
};

const NEW_POSTS: any[] = [
  {
    id: 'new_1',
    author: 'elizabeth_p',
    authorName: 'Elizabeth Parker',
    community: 'AI Enthusiasts',
    title: 'GPT-5 Capabilities Revealed',
    content: 'Just read the pre-print paper discussing the reasoning capabilities of GPT-5! It showcases a huge leap in multi-step problem solving, math logic, and code generation speed. Truly an exciting time to be building in tech.',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=800&auto=format&fit=crop',
    likes: 312,
    dislikes: 8,
    authorCS: 95.50,
    userVote: null,
    isAnonymous: false,
    timestamp: 'Just now',
    comments: []
  },
  {
    id: 'new_2',
    author: 'codemaster_j',
    authorName: 'Jacob Miller',
    community: 'React Native Devs',
    title: 'React Native 0.78 is out!',
    content: 'The new release has completely revamped the architecture by default. Startup times on older Android devices are down by 40% and bridging calls are completely synchronous. Upgrading my production app tonight!',
    mediaType: null,
    mediaUrl: null,
    likes: 89,
    dislikes: 2,
    authorCS: 14.20,
    userVote: null,
    isAnonymous: false,
    timestamp: '1m ago',
    comments: []
  }
];

const calculateMatchScore = (query: string, target: string) => {
  if (!query || !target) return 0;
  const q = query.toLowerCase().trim();
  const t = target.toLowerCase().trim();
  
  if (t === q) return 100;
  if (levenshtein(q, t) <= 1) return 90;
  if (t.includes(q)) return 50 + (q.length / t.length) * 10;
  
  const qWords = q.split(/\s+/).filter(Boolean);
  const tWords = t.split(/\s+/).filter(Boolean);
  
  let score = 0;
  let matchedCount = 0;
  for (const qw of qWords) {
    let bestWordScore = 0;
    for (const tw of tWords) {
      if (tw === qw) {
        bestWordScore = Math.max(bestWordScore, 20);
      } else if (tw.includes(qw) || qw.includes(tw)) {
        bestWordScore = Math.max(bestWordScore, 10);
      } else if (levenshtein(qw, tw) <= 1) {
        bestWordScore = Math.max(bestWordScore, 15);
      }
    }
    if (bestWordScore > 0) {
      score += bestWordScore;
      matchedCount++;
    }
  }
  return matchedCount > 0 ? score : 0;
};

export default function FeedScreen() {
  const router = useRouter();
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [activeSharePostId, setActiveSharePostId] = useState<string | null>(null);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<{id: string, author: string} | null>(null);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingReplyId, setEditingReplyId] = useState<{ parentId: string, replyId: string } | null>(null);
  const [followedUsers, setFollowedUsers] = useState<string[]>([]);
  const [expandedPosts, setExpandedPosts] = useState<Record<string, boolean>>({});
  const [searchTab, setSearchTab] = useState<'users' | 'communities' | 'posts' | 'reels'>('users');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setPosts((prev) => {
        const hasNew = prev.some(p => p.id === 'new_1');
        if (hasNew) {
          return [...prev].sort(() => Math.random() - 0.5);
        } else {
          return [...NEW_POSTS, ...prev];
        }
      });
      setRefreshing(false);
    }, 1200);
  }, []);

  // Hook to subscribe to user interests updates
  const interests = useUserInterests();

  const searchScrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (searchScrollViewRef.current) {
      const tabOrder: ('users' | 'communities' | 'posts' | 'reels')[] = ['users', 'communities', 'posts', 'reels'];
      const index = tabOrder.indexOf(searchTab);
      if (index !== -1) {
        searchScrollViewRef.current.scrollTo({
          x: index * Dimensions.get('window').width,
          animated: true,
        });
      }
    }
  }, [searchTab]);

  const sq = searchQuery.toLowerCase().trim();

  const filteredUsers = SEARCHABLE_ITEMS
    .filter(item => item.type === 'user')
    .map(item => {
      const interestScore = getEntityInterestScore(item.name, item.handle || '');
      if (!sq) {
        // Show recommended users when search query is empty
        return { ...item, _score: interestScore };
      }
      const nameScore = calculateMatchScore(sq, item.name);
      const handleScore = calculateMatchScore(sq, item.handle || '');
      const matchScore = Math.max(nameScore, handleScore);
      // Boost match score based on user interest
      const finalScore = matchScore > 0 ? matchScore + interestScore * 0.15 : 0;
      return { ...item, _score: finalScore };
    })
    .filter(item => item._score > 0)
    .sort((a, b) => b._score - a._score);
  
  const filteredCommunities = SEARCHABLE_ITEMS
    .filter(item => item.type === 'community')
    .map(item => {
      const interestScore = getEntityInterestScore(item.name, '');
      if (!sq) {
        // Show recommended communities when search query is empty
        return { ...item, _score: interestScore };
      }
      const nameScore = calculateMatchScore(sq, item.name);
      // Boost match score based on user interest
      const finalScore = nameScore > 0 ? nameScore + interestScore * 0.15 : 0;
      return { ...item, _score: finalScore };
    })
    .filter(item => item._score > 0)
    .sort((a, b) => b._score - a._score);

  const filteredPosts = posts
    .filter(post => post.title)
    .map(post => {
      const interestScore = getEntityInterestScore(post.title, post.content || '');
      if (!sq) {
        // Show recommended posts when search query is empty
        return { ...post, _score: interestScore };
      }
      const matchScore = calculateMatchScore(sq, post.title);
      // Boost match score based on user interest
      const finalScore = matchScore > 0 ? matchScore + interestScore * 0.15 : 0;
      return { ...post, _score: finalScore };
    })
    .filter(post => post._score > 0)
    .sort((a, b) => b._score - a._score);

  const filteredReels = MOCK_REELS
    .map(reel => {
      const interestScore = getEntityInterestScore(reel.community || '', reel.description || '');
      if (!sq) {
        // Show recommended reels when search query is empty
        return { ...reel, _score: interestScore };
      }
      const descLower = (reel.description || '').toLowerCase();
      let matchScore = 0;
      if (sq.startsWith('#')) {
        const tag = sq.slice(1);
        matchScore = descLower.includes(`#${tag}`) ? 100 : 0;
      } else {
        matchScore = calculateMatchScore(sq, reel.description || '') + 
                     (reel.community ? calculateMatchScore(sq, reel.community) : 0);
      }
      // Boost match score based on user interest
      const finalScore = matchScore > 0 ? matchScore + interestScore * 0.15 : 0;
      return { ...reel, _score: finalScore };
    })
    .filter(reel => reel._score > 0)
    .sort((a, b) => b._score - a._score);

  const getPersonalizedFeed = () => {
    // Separate actual posts from suggested cards
    const actualPosts = posts.filter(p => !p.isSuggested);
    const suggestedCards = posts.filter(p => p.isSuggested);

    // Sort actual posts by personalization score
    const sortedPosts = getPersonalizedList(
      actualPosts,
      (p) => p.title || '',
      (p) => p.content || ''
    );

    // Re-insert suggested card under the first post if available
    const result = [...sortedPosts];
    if (suggestedCards.length > 0) {
      result.splice(1, 0, ...suggestedCards);
    }
    return result;
  };

  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    trackSearchQuery(text);
  };

  const toggleExpand = (id: string) => {
    setExpandedPosts(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleVote = (postId: string, type: 'up' | 'down') => {
    // Track interest interaction on upvote
    if (type === 'up') {
      const post = posts.find(p => p.id === postId);
      if (post) {
        trackCategoryInteraction(getEntityCategory(post.title, post.content), 1.2);
      }
    }

    setPosts(currentPosts => currentPosts.map(post => {
      if (post.id !== postId) return post;
      
      let newLikes = post.likes;
      let newDislikes = post.dislikes;
      let csChange = 0;

      if (post.userVote === type) {
        if (type === 'up') { newLikes -= 1; csChange -= CS_RULES.POST_LIKE; } 
        else { newDislikes -= 1; csChange -= CS_RULES.POST_DISLIKE; }
        return { ...post, likes: newLikes, dislikes: newDislikes, userVote: null, authorCS: post.authorCS + csChange };
      }

      if (type === 'up') {
        newLikes += 1; csChange += CS_RULES.POST_LIKE;
        if (post.userVote === 'down') { newDislikes -= 1; csChange -= CS_RULES.POST_DISLIKE; }
      } else {
        newDislikes += 1; csChange += CS_RULES.POST_DISLIKE;
        if (post.userVote === 'up') { newLikes -= 1; csChange -= CS_RULES.POST_LIKE; }
      }

      return { ...post, likes: newLikes, dislikes: newDislikes, userVote: type, authorCS: post.authorCS + csChange };
    }));
  };

  const handleShare = (postId: string) => {
    setActiveSharePostId(postId);
  };

  const shareToOtherApps = async () => {
    if (!activeSharePostId) return;
    
    // Track interest interaction on share
    const post = posts.find(p => p.id === activeSharePostId);
    if (post) {
      trackCategoryInteraction(getEntityCategory(post.title, post.content), 1.0);
    }

    try {
      const result = await Share.share({ message: `Check out this post on Infinity! https://infinity.app/post/${activeSharePostId}` });
      if (result.action === Share.sharedAction) {
        setPosts(currentPosts => currentPosts.map(post => {
          if (post.id === activeSharePostId) {
            const simulatedShareCS = CS_RULES.SHARE_ACTION_BASE + CS_RULES.POST_LIKE;
            return { ...post, authorCS: post.authorCS + simulatedShareCS };
          }
          return post;
        }));
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleCommentVote = (postId: string, commentId: string, type: 'up' | 'down', isReply = false, parentId: string | null = null) => {
    setPosts(currentPosts => currentPosts.map(post => {
      if (post.id !== postId) return post;
      
      const updateVoteLogic = (c: any) => {
        let nL = c.likes, nD = c.dislikes, uV = c.userVote;
        if (c.userVote === type) {
          if (type === 'up') nL--; else nD--;
          uV = null;
        } else {
          if (type === 'up') { nL++; if (uV === 'down') nD--; } 
          else { nD++; if (uV === 'up') nL--; }
          uV = type;
        }
        return { ...c, likes: nL, dislikes: nD, userVote: uV };
      };

      if (isReply && parentId) {
        return {
          ...post,
          comments: post.comments.map((c: any) => c.id === parentId ? { ...c, replies: c.replies.map((r: any) => r.id === commentId ? updateVoteLogic(r) : r) } : c)
        };
      }

      return { ...post, comments: post.comments.map((c: any) => c.id === commentId ? updateVoteLogic(c) : c) };
    }));
  };

  const submitComment = () => {
    if (!newComment.trim() || !activePostId) return;

    // Track interest interaction on comment
    const post = posts.find(p => p.id === activePostId);
    if (post) {
      trackCategoryInteraction(getEntityCategory(post.title, post.content), 1.5);
    }

    setPosts(currentPosts => currentPosts.map(post => {
      if (post.id !== activePostId) return post;
      
      let newComments = [...post.comments];

      if (editingCommentId) {
        newComments = newComments.map((c: any) => c.id === editingCommentId ? { ...c, content: newComment } : c);
      } else if (editingReplyId) {
        newComments = newComments.map((c: any) => c.id === editingReplyId.parentId ? {
          ...c,
          replies: c.replies.map((r: any) => r.id === editingReplyId.replyId ? { ...r, content: newComment } : r)
        } : c);
      } else if (replyingTo) {
        const newCommentObj = { id: Date.now().toString(), author: 'me@infinity.app', content: `@${replyingTo.author} ${newComment}`, likes: 0, dislikes: 0, userVote: null, replies: [] };
        newComments = newComments.map((c: any) => c.id === replyingTo.id ? { ...c, replies: [...c.replies, newCommentObj] } : c);
      } else {
        const newCommentObj = { id: Date.now().toString(), author: 'me@infinity.app', content: newComment, likes: 0, dislikes: 0, userVote: null, replies: [] };
        newComments = [...newComments, newCommentObj];
      }

      return { ...post, comments: newComments, authorCS: (!editingCommentId && !editingReplyId) ? post.authorCS + CS_RULES.POST_COMMENT : post.authorCS };
    }));
    
    setNewComment('');
    setReplyingTo(null);
    setEditingCommentId(null);
    setEditingReplyId(null);
  };

  const deleteComment = (postId: string, commentId: string, isReply = false, parentId: string | null = null) => {
    Alert.alert("Delete", "Are you sure you want to delete this?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => {
        setPosts(currentPosts => currentPosts.map(post => {
          if (post.id !== postId) return post;
          let newComments = [...post.comments];
          if (isReply && parentId) {
            newComments = newComments.map((c: any) => c.id === parentId ? { ...c, replies: c.replies.filter((r: any) => r.id !== commentId) } : c);
          } else {
            newComments = newComments.filter((c: any) => c.id !== commentId);
          }
          return { ...post, comments: newComments };
        }));
      }}
    ]);
  };

  const renderComment = (comment: any, postId: string, isReply = false, parentId: string | null = null) => {
    const net = comment.likes - comment.dislikes;
    return (
      <View key={comment.id} style={[styles.commentContainer, isReply && styles.replyContainer]}>
        <View style={styles.commentHeader}>
          <Image source={{ uri: `https://i.pravatar.cc/150?u=${comment.author}` }} style={styles.commentAvatar} />
          <Text style={styles.commentAuthor}>{comment.author}</Text>
        </View>
        <Text style={styles.commentContent}>{comment.content}</Text>
        <View style={styles.commentActions}>
          <View style={styles.commentKarma}>
            <TouchableOpacity onPress={() => handleCommentVote(postId, comment.id, 'up', isReply, parentId)}>
              <Ionicons name={comment.userVote === 'up' ? "arrow-up" : "arrow-up-outline"} size={16} color={comment.userVote === 'up' ? "#4F7CFF" : "#9AA7C0"} />
            </TouchableOpacity>
            <Text style={[styles.commentKarmaScore, net > 0 ? styles.karmaPositive : net < 0 ? styles.karmaNegative : null]}>{net}</Text>
            <TouchableOpacity onPress={() => handleCommentVote(postId, comment.id, 'down', isReply, parentId)}>
              <Ionicons name={comment.userVote === 'down' ? "arrow-down" : "arrow-down-outline"} size={16} color={comment.userVote === 'down' ? "#ef4444" : "#9AA7C0"} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity onPress={() => setReplyingTo({ id: parentId || comment.id, author: comment.author })}>
            <Text style={styles.replyText}>Reply</Text>
          </TouchableOpacity>
          {comment.author === 'me@infinity.app' && (
            <>
              <TouchableOpacity onPress={() => {
                setNewComment(comment.content.replace(/^@\w+ /, ''));
                if (isReply && parentId) setEditingReplyId({ parentId, replyId: comment.id });
                else setEditingCommentId(comment.id);
              }}>
                <Text style={styles.replyText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => deleteComment(postId, comment.id, isReply, parentId)}>
                <Text style={[styles.replyText, {color: '#ef4444'}]}>Delete</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
        {!isReply && comment.replies && comment.replies.map((r: any) => renderComment(r, postId, true, comment.id))}
      </View>
    );
  };

  const renderItem = ({ item }: { item: typeof INITIAL_POSTS[0] }) => {
    
    if (item.isSuggested && item.suggestions) {
      const cardWidth = Dimensions.get('window').width - 48; // Leave a bit of the next card peeking out
      return (
        <View style={{ marginBottom: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 }}>
            <Ionicons name="sparkles" size={16} color="#F59E0B" />
            <Text style={styles.suggestedTitle}>Suggested Profiles</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={cardWidth + 16} decelerationRate="fast" style={{ marginHorizontal: -16 }} contentContainerStyle={{ paddingHorizontal: 16 }}>
            {item.suggestions.map((s: any) => {
              const isFollowed = followedUsers.includes(s.author);
              return (
                <View key={s.id} style={[styles.suggestedCard, { width: cardWidth, marginRight: 16, marginBottom: 4 }]}>
                  <View style={styles.suggestedProfileRow}>
                    <Image source={{ uri: `https://i.pravatar.cc/150?u=${s.author}` }} style={styles.suggestedAvatarImage} />
                    <View style={styles.suggestedInfo}>
                      <TouchableOpacity onPress={() => router.push(`/user/${s.author}`)}>
                        <Text style={styles.suggestedName}>{s.authorName}</Text>
                      </TouchableOpacity>
                      <Text style={styles.suggestedSub}>@{s.author}</Text>
                    </View>
                    {!isFollowed ? (
                      <TouchableOpacity style={styles.followButton} onPress={() => setFollowedUsers([...followedUsers, s.author])}>
                        <Text style={styles.followButtonText}>Follow</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity style={styles.messageButton} onPress={() => router.push(`/chat/${s.author}`)}>
                        <Text style={styles.messageButtonText}>Message</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              );
            })}
          </ScrollView>
        </View>
      );
    }

    const netKarma = item.likes - item.dislikes;
    const totalComments = item.comments.length + item.comments.reduce((acc: number, c: any) => acc + c.replies.length, 0);

    return (
      <View style={styles.postCard}>
        <View style={styles.postHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
            <View style={styles.postHeaderAvatar}>
              <Image source={{ uri: item.isAnonymous ? 'https://i.pravatar.cc/150?u=anonymous' : `https://i.pravatar.cc/150?u=${item.author}` }} style={styles.avatarImage} />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <TouchableOpacity 
                disabled={item.isAnonymous}
                onPress={() => router.push(`/user/${item.author}`)}
              >
                <Text style={styles.author} numberOfLines={1}>
                  {item.isAnonymous ? 'Anonymous Author' : (item.authorName || item.author)}
                </Text>
              </TouchableOpacity>
              
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
                {item.community ? (
                  <>
                    <TouchableOpacity onPress={() => router.push(`/community/${item.community}`)}>
                      <Text style={styles.communityName} numberOfLines={1}>
                        {item.community}
                      </Text>
                    </TouchableOpacity>
                    <Text style={styles.timestamp}> • {item.timestamp}</Text>
                  </>
                ) : (
                  <Text style={[styles.timestamp, { marginTop: 0 }]}>{item.timestamp}</Text>
                )}
              </View>
            </View>
          </View>
        </View>
        
        {item.title ? <Text style={styles.postTitle}>{item.title}</Text> : null}
        
        <TouchableOpacity 
          activeOpacity={0.8} 
          onPress={() => {
            if (item.mediaType === 'image' || item.mediaType === 'video') {
              toggleExpand(item.id);
            }
          }}
        >
          <Text 
            style={styles.content}
            numberOfLines={(item.mediaType === 'image' || item.mediaType === 'video') && !expandedPosts[item.id] ? 2 : undefined}
          >
            {item.content}
          </Text>
        </TouchableOpacity>
        {item.mediaType === 'image' && item.mediaUrl && (
          <Image source={{ uri: item.mediaUrl }} style={styles.postMedia} resizeMode="cover" />
        )}
        {item.mediaType === 'video' && item.mediaUrl && (
          <View style={styles.videoContainer}>
            <Image source={{ uri: item.mediaUrl }} style={styles.postMedia} resizeMode="cover" blurRadius={2} />
            <View style={styles.playOverlay}>
              <Ionicons name="play-circle" size={60} color="rgba(255,255,255,0.8)" />
            </View>
          </View>
        )}
        {item.mediaType === 'document' && item.mediaUrl && (
          <TouchableOpacity style={styles.documentContainer}>
            <View style={styles.documentIconBox}>
              <Ionicons name="document-text" size={32} color="#fff" />
            </View>
            <View style={styles.documentInfo}>
              <Text style={styles.documentName}>{item.mediaUrl}</Text>
              <Text style={styles.documentSize}>PDF • 2.4 MB</Text>
            </View>
            <Ionicons name="download-outline" size={24} color="#4F7CFF" />
          </TouchableOpacity>
        )}
        <View style={styles.postFooter}>
          <View style={styles.karmaContainer}>
            <TouchableOpacity onPress={() => handleVote(item.id, 'up')} style={styles.voteButton}>
              <Ionicons name={item.userVote === 'up' ? "arrow-up-circle" : "arrow-up-circle-outline"} size={24} color={item.userVote === 'up' ? "#4F7CFF" : "#9AA7C0"} />
            </TouchableOpacity>
            <Text style={[styles.karmaScore, netKarma > 0 ? styles.karmaPositive : netKarma < 0 ? styles.karmaNegative : null]}>{netKarma}</Text>
            <TouchableOpacity onPress={() => handleVote(item.id, 'down')} style={styles.voteButton}>
              <Ionicons name={item.userVote === 'down' ? "arrow-down-circle" : "arrow-down-circle-outline"} size={24} color={item.userVote === 'down' ? "#ef4444" : "#9AA7C0"} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.actionButton} onPress={() => setActivePostId(item.id)}>
            <Ionicons name="chatbubble-outline" size={20} color="#9AA7C0" />
            <Text style={styles.actionText}>{totalComments}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={() => handleShare(item.id)}>
            <Ionicons name="share-outline" size={20} color="#9AA7C0" />
            <Text style={styles.actionText}>Share</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const activePost = posts.find(p => p.id === activePostId);

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <View style={styles.searchContainer}>
        {isSearchFocused && (
          <TouchableOpacity 
            onPress={() => { 
              setIsSearchFocused(false); 
              setSearchQuery(''); 
              Keyboard.dismiss(); 
            }} 
            style={{ marginRight: 8, padding: 4 }}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
        )}
        <TextInput
          style={styles.searchInput}
          placeholder="Search feed..."
          placeholderTextColor="#8193B2"
          value={searchQuery}
          onChangeText={handleSearchChange}
          onFocus={() => setIsSearchFocused(true)}
          onSubmitEditing={() => Keyboard.dismiss()}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity 
            onPress={() => {
              setSearchQuery('');
              handleSearchChange('');
            }} 
            style={styles.searchActionButton}
          >
            <Ionicons name="close-circle" size={20} color="#8193B2" />
          </TouchableOpacity>
        )}
      </View>
      {(isSearchFocused || searchQuery.length > 0) ? (
        <View style={styles.searchOverlay}>
          <View style={styles.searchTabs}>
            <TouchableOpacity onPress={() => setSearchTab('users')} style={[styles.searchTab, searchTab === 'users' && styles.searchTabActive]}>
              <Text style={[styles.searchTabText, searchTab === 'users' && styles.searchTabTextActive]}>Users</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setSearchTab('communities')} style={[styles.searchTab, searchTab === 'communities' && styles.searchTabActive]}>
              <Text style={[styles.searchTabText, searchTab === 'communities' && styles.searchTabTextActive]}>Communities</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setSearchTab('posts')} style={[styles.searchTab, searchTab === 'posts' && styles.searchTabActive]}>
              <Text style={[styles.searchTabText, searchTab === 'posts' && styles.searchTabTextActive]}>Posts</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setSearchTab('reels')} style={[styles.searchTab, searchTab === 'reels' && styles.searchTabActive]}>
              <Text style={[styles.searchTabText, searchTab === 'reels' && styles.searchTabTextActive]}>Reels</Text>
            </TouchableOpacity>
          </View>
          <ScrollView 
            ref={searchScrollViewRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const contentOffset = e.nativeEvent.contentOffset.x;
              const width = e.nativeEvent.layoutMeasurement.width || Dimensions.get('window').width;
              const page = Math.round(contentOffset / width);
              const tabOrder: ('users' | 'communities' | 'posts' | 'reels')[] = ['users', 'communities', 'posts', 'reels'];
              if (page >= 0 && page < tabOrder.length) {
                setSearchTab(tabOrder[page]);
              }
            }}
            style={{ flex: 1 }}
          >
            {/* Tab 1: Users */}
            <View style={{ width: Dimensions.get('window').width }}>
              <ScrollView style={styles.searchResultsContainer} keyboardShouldPersistTaps="handled">
                {searchQuery.length === 0 && (
                  <Text style={styles.suggestionTitle}>Suggested for You</Text>
                )}
                {filteredUsers.map(item => (
                  <TouchableOpacity 
                    key={item.id} 
                    style={styles.searchResultItem} 
                    onPress={() => { 
                      trackCategoryInteraction(getEntityCategory(item.name, item.handle || ''), 0.8);
                      setSearchQuery(''); 
                      setIsSearchFocused(false);
                      router.push(`/user/${item.handle}`); 
                    }}
                  >
                    <Image source={{ uri: item.avatar }} style={styles.searchAvatar} />
                    <View style={styles.searchResultInfo}>
                      <Text style={styles.searchResultName}>{item.name}</Text>
                      <Text style={styles.searchResultSub}>@{item.handle} • User</Text>
                    </View>
                  </TouchableOpacity>
                ))}
                {filteredUsers.length === 0 && <Text style={styles.noResultsText}>No users found.</Text>}
              </ScrollView>
            </View>

            {/* Tab 2: Communities */}
            <View style={{ width: Dimensions.get('window').width }}>
              <ScrollView style={styles.searchResultsContainer} keyboardShouldPersistTaps="handled">
                {searchQuery.length === 0 && (
                  <Text style={styles.suggestionTitle}>Suggested for You</Text>
                )}
                {filteredCommunities.map(item => (
                  <TouchableOpacity 
                    key={item.id} 
                    style={styles.searchResultItem} 
                    onPress={() => { 
                      trackCategoryInteraction(getEntityCategory(item.name, ''), 0.8);
                      setSearchQuery(''); 
                      setIsSearchFocused(false);
                      router.push(`/community/${item.name}`); 
                    }}
                  >
                    <View style={styles.searchCommunityIcon}><Ionicons name="people" size={20} color="#fff" /></View>
                    <View style={styles.searchResultInfo}>
                      <Text style={styles.searchResultName}>{item.name}</Text>
                      <Text style={styles.searchResultSub}>{item.members} Members • Community</Text>
                    </View>
                  </TouchableOpacity>
                ))}
                {filteredCommunities.length === 0 && <Text style={styles.noResultsText}>No communities found.</Text>}
              </ScrollView>
            </View>

            {/* Tab 3: Posts */}
            <View style={{ width: Dimensions.get('window').width }}>
              <ScrollView style={styles.searchResultsContainer} keyboardShouldPersistTaps="handled">
                {searchQuery.length === 0 && (
                  <Text style={styles.suggestionTitle}>Suggested for You</Text>
                )}
                {filteredPosts.map(post => (
                  <TouchableOpacity 
                    key={post.id}
                    onPress={() => {
                      trackCategoryInteraction(getEntityCategory(post.title, post.content || ''), 1.0);
                    }}
                  >
                    {renderItem({item: post})}
                  </TouchableOpacity>
                ))}
                {filteredPosts.length === 0 && <Text style={styles.noResultsText}>No posts found.</Text>}
              </ScrollView>
            </View>

            {/* Tab 4: Reels */}
            <View style={{ width: Dimensions.get('window').width }}>
              <ScrollView style={styles.searchResultsContainer} keyboardShouldPersistTaps="handled">
                {searchQuery.length === 0 && (
                  <Text style={styles.suggestionTitle}>Suggested for You</Text>
                )}
                <View style={styles.reelsGrid}>
                  {filteredReels.map(reel => (
                    <TouchableOpacity 
                      key={reel.id} 
                      style={styles.reelGridItem}
                      onPress={() => {
                        trackCategoryInteraction(getEntityCategory(reel.community || '', reel.description || ''), 1.0);
                        setSearchQuery('');
                        setIsSearchFocused(false);
                        router.push('/reels');
                      }}
                    >
                      <Image source={{ uri: `https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=200&auto=format&fit=crop&sig=${reel.id}` }} style={styles.reelGridImage} />
                      <View style={styles.reelGridOverlay}>
                        <Ionicons name="play" size={12} color="#fff" />
                        <Text style={styles.reelGridLikes}>{reel.likes}</Text>
                      </View>
                      <View style={styles.reelGridTextContainer}>
                        <Text style={styles.reelGridText} numberOfLines={2}>{reel.description}</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
                {filteredReels.length === 0 && <Text style={styles.noResultsText}>No reels found.</Text>}
              </ScrollView>
            </View>

          </ScrollView>
        </View>
      ) : (
        <FlatList 
          data={getPersonalizedFeed()} 
          renderItem={renderItem} 
          keyExtractor={item => item.id} 
          contentContainerStyle={styles.listContainer} 
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#4F7CFF"
              colors={["#4F7CFF"]}
            />
          }
        />
      )}
      
      <Modal visible={!!activePostId} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => { setActivePostId(null); setReplyingTo(null); setEditingCommentId(null); setEditingReplyId(null); setNewComment(''); }}>
        <KeyboardAvoidingView style={styles.modalContainer} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Comments</Text>
            <TouchableOpacity onPress={() => { setActivePostId(null); setReplyingTo(null); setEditingCommentId(null); setEditingReplyId(null); setNewComment(''); }}>
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.commentsList}>
            {activePost?.comments.map((c: any) => renderComment(c, activePost.id))}
            {activePost?.comments.length === 0 && (
              <Text style={styles.noCommentsText}>No comments yet. Be the first!</Text>
            )}
          </ScrollView>
          <View style={styles.commentInputContainer}>
            {(replyingTo || editingCommentId || editingReplyId) && (
              <View style={styles.replyingToHeader}>
                <Text style={styles.replyingToText}>
                  {editingCommentId || editingReplyId ? 'Editing comment' : `Replying to ${replyingTo?.author}`}
                </Text>
                <TouchableOpacity onPress={() => { setReplyingTo(null); setEditingCommentId(null); setEditingReplyId(null); setNewComment(''); }}>
                  <Ionicons name="close-circle" size={16} color="#9AA7C0" />
                </TouchableOpacity>
              </View>
            )}
            <View style={styles.inputRow}>
              <TextInput 
                style={styles.commentInput} 
                placeholder="Write a comment..." 
                placeholderTextColor="#8193B2"
                value={newComment}
                onChangeText={setNewComment}
              />
              <TouchableOpacity style={styles.sendButton} onPress={submitComment}>
                <Ionicons name="send" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={!!activeSharePostId} animationType="slide" transparent={true} onRequestClose={() => setActiveSharePostId(null)}>
        <View style={styles.shareModalOverlay}>
          <View style={styles.shareModalContent}>
            <View style={styles.shareModalHeader}>
              <Text style={styles.shareModalTitle}>Share to...</Text>
              <TouchableOpacity onPress={() => setActiveSharePostId(null)}>
                <Ionicons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
            <View style={styles.shareSearchContainer}>
              <Ionicons name="search" size={18} color="#8193B2" />
              <TextInput style={styles.shareSearchInput} placeholder="Search friends..." placeholderTextColor="#8193B2" />
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.shareSectionTitle}>Infinity Friends</Text>
              {MOCK_FRIENDS.map(friend => (
                <TouchableOpacity key={friend.id} style={styles.shareFriendRow}>
                  <Image source={{ uri: friend.avatar }} style={styles.shareFriendAvatar} />
                  <View style={styles.shareFriendInfo}>
                    <Text style={styles.shareFriendName}>{friend.name}</Text>
                    <Text style={styles.shareFriendUsername}>@{friend.username}</Text>
                  </View>
                  <TouchableOpacity style={styles.shareSendButton}>
                    <Text style={styles.shareSendButtonText}>Send</Text>
                  </TouchableOpacity>
                </TouchableOpacity>
              ))}
              
              <TouchableOpacity style={styles.otherAppsButton} onPress={shareToOtherApps}>
                <Ionicons name="share-social" size={24} color="#fff" />
                <Text style={styles.otherAppsText}>Share via other apps...</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B1020' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#151D34', marginHorizontal: 16, marginTop: 8, marginBottom: 0, borderRadius: 12, paddingHorizontal: 12, borderWidth: 1, borderColor: '#233056' },
  searchActionButton: { padding: 4, marginLeft: 8 },
  searchInput: { flex: 1, color: '#fff', fontSize: 16, paddingVertical: 10 },
  searchOverlay: { flex: 1 },
  searchTabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#233056', marginHorizontal: 16, marginTop: 8 },
  searchTab: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  searchTabActive: { borderBottomWidth: 2, borderBottomColor: '#4F7CFF' },
  searchTabText: { color: '#8193B2', fontSize: 14, fontWeight: 'bold' },
  searchTabTextActive: { color: '#fff' },
  searchResultsContainer: { flex: 1, padding: 16 },
  searchResultItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#151D34', padding: 12, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: '#233056' },
  searchAvatar: { width: 40, height: 40, borderRadius: 20, marginRight: 12, backgroundColor: '#233056' },
  searchCommunityIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#4F7CFF', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  searchResultInfo: { flex: 1 },
  searchResultName: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  searchResultSub: { color: '#9AA7C0', fontSize: 12, marginTop: 2 },
  noResultsText: { color: '#9AA7C0', textAlign: 'center', marginTop: 32 },
  listContainer: { padding: 16 },
  postCard: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 6, backgroundColor: '#151D34', borderRadius: 12, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#233056' },
  postHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  postHeaderAvatar: { width: 40, height: 40, borderRadius: 20, overflow: 'hidden', backgroundColor: '#233056' },
  avatarImage: { width: '100%', height: '100%' },
  authorRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  author: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  communityName: { color: '#4F7CFF', fontSize: 13, fontWeight: '600' },
  authorCommunity: { color: '#e2e8f0', fontWeight: 'bold', fontSize: 14 },
  timestamp: { color: '#9AA7C0', fontSize: 12, marginTop: 4 },
  csBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#233056', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 12, gap: 4 },
  csText: { color: '#F59E0B', fontSize: 12, fontWeight: 'bold' },
  community: { color: '#4F7CFF', fontSize: 12, marginTop: 4, fontWeight: '500' },
  postTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 6 },
  content: { color: '#e2e8f0', fontSize: 15, lineHeight: 22, marginBottom: 16 },
  postFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#233056', paddingTop: 12 },
  karmaContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0B1020', borderRadius: 20, paddingHorizontal: 4, paddingVertical: 4 },
  voteButton: { paddingHorizontal: 8 },
  karmaScore: { color: '#fff', fontWeight: 'bold', fontSize: 15, marginHorizontal: 4, minWidth: 24, textAlign: 'center' },
  karmaPositive: { color: '#4F7CFF' },
  karmaNegative: { color: '#ef4444' },
  actionButton: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actionText: { color: '#9AA7C0', fontWeight: '600', fontSize: 15 },
  postMedia: { width: '100%', height: 200, borderRadius: 8, marginTop: 12, backgroundColor: '#0B1020' },
  videoContainer: { position: 'relative', width: '100%', height: 212, marginTop: 0, borderRadius: 8, overflow: 'hidden' },
  playOverlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.3)', marginTop: 12, borderRadius: 8 },
  documentContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0B1020', borderRadius: 8, padding: 12, marginTop: 12, borderWidth: 1, borderColor: '#233056' },
  documentIconBox: { width: 48, height: 48, borderRadius: 8, backgroundColor: '#ef4444', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  documentInfo: { flex: 1 },
  documentName: { color: '#fff', fontSize: 14, fontWeight: 'bold', marginBottom: 4 },
  documentSize: { color: '#9AA7C0', fontSize: 12 },
  
  suggestedCard: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 6, backgroundColor: '#151D34', borderRadius: 12, marginBottom: 16, borderWidth: 1, borderColor: '#F59E0B', overflow: 'hidden' },
  suggestedHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 16, paddingBottom: 12 },
  suggestedTitle: { color: '#F59E0B', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase' },
  suggestionTitle: { color: '#F59E0B', fontSize: 13, fontWeight: 'bold', textTransform: 'uppercase', paddingHorizontal: 16, marginTop: 16, marginBottom: 8 },
  suggestedProfileRow: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  suggestedAvatarImage: { width: 48, height: 48, borderRadius: 24, marginRight: 12, backgroundColor: '#233056' },
  suggestedInfo: { flex: 1 },
  suggestedName: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  suggestedSub: { color: '#9AA7C0', fontSize: 12, marginTop: 2 },
  followButton: { backgroundColor: '#4F7CFF', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  followButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  messageButton: { backgroundColor: '#F59E0B', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20 },
  messageButtonText: { color: '#ffffff', fontWeight: 'bold', fontSize: 14 },

  modalContainer: { flex: 1, backgroundColor: '#0B1020' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#233056' },
  modalTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  commentsList: { flex: 1, padding: 16 },
  noCommentsText: { color: '#9AA7C0', textAlign: 'center', marginTop: 32 },
  commentContainer: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 2, backgroundColor: '#151D34', padding: 12, borderRadius: 8, marginBottom: 12 },
  replyContainer: { marginLeft: 24, marginTop: 8, backgroundColor: '#0B1020', borderLeftWidth: 2, borderLeftColor: '#233056' },
  commentHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  commentAvatar: { width: 24, height: 24, borderRadius: 12, marginRight: 8, backgroundColor: '#233056' },
  commentAuthor: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  commentContent: { color: '#e2e8f0', fontSize: 14, marginBottom: 8, paddingLeft: 32 },
  commentActions: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  commentKarma: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  commentKarmaScore: { color: '#9AA7C0', fontSize: 12, fontWeight: 'bold' },
  replyText: { color: '#4F7CFF', fontSize: 12, fontWeight: '600' },
  commentInputContainer: { padding: 16, borderTopWidth: 1, borderTopColor: '#233056', backgroundColor: '#151D34' },
  replyingToHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, paddingHorizontal: 4 },
  replyingToText: { color: '#9AA7C0', fontSize: 12 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  commentInput: { flex: 1, backgroundColor: '#0B1020', color: '#fff', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, fontSize: 14 },
  sendButton: { backgroundColor: '#4F7CFF', width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  
  shareModalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  shareModalContent: { backgroundColor: '#0B1020', borderTopLeftRadius: 20, borderTopRightRadius: 20, height: '60%', padding: 16 },
  shareModalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#151D34' },
  shareModalTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  shareSearchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#151D34', borderRadius: 12, paddingHorizontal: 12, marginBottom: 16 },
  shareSearchInput: { flex: 1, color: '#fff', paddingVertical: 12, paddingHorizontal: 8 },
  shareSectionTitle: { color: '#9AA7C0', fontSize: 14, fontWeight: 'bold', marginBottom: 16 },
  shareFriendRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  shareFriendAvatar: { width: 48, height: 48, borderRadius: 24, marginRight: 12 },
  shareFriendInfo: { flex: 1 },
  shareFriendName: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  shareFriendUsername: { color: '#9AA7C0', fontSize: 13 },
  shareSendButton: { backgroundColor: '#4F7CFF', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  shareSendButtonText: { color: '#fff', fontWeight: 'bold' },
  otherAppsButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#151D34', padding: 16, borderRadius: 12, marginTop: 16 },
  otherAppsText: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginLeft: 12 },

  reelsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 4,
    justifyContent: 'flex-start',
  },
  reelGridItem: {
    width: (Dimensions.get('window').width - 24) / 3,
    height: ((Dimensions.get('window').width - 24) / 3) * 1.5,
    margin: 4,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#151D34',
    position: 'relative',
  },
  reelGridImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    opacity: 0.7,
  },
  reelGridOverlay: {
    position: 'absolute',
    top: 6,
    left: 6,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    gap: 3,
  },
  reelGridLikes: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  reelGridTextContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 6,
  },
  reelGridText: {
    color: '#fff',
    fontSize: 10,
    lineHeight: 12,
  }
});
