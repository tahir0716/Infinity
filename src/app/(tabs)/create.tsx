import React, { useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Switch, ScrollView, Alert, Platform, KeyboardAvoidingView } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { useJoinedCommunities } from '../joinedCommunitiesState';

// Using global joinedCommunitiesState instead of local USER_COMMUNITIES

export default function CreatePostScreen() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isNominated, setIsNominated] = useState(false);
  const [postType, setPostType] = useState('community'); // 'community' | 'solo'
  const joinedCommunities = useJoinedCommunities();
  const [selectedCommunities, setSelectedCommunities] = useState<string[]>([]);

  useEffect(() => {
    if (selectedCommunities.length === 0 && joinedCommunities.length > 0) {
      setSelectedCommunities([joinedCommunities[0]]);
    }
  }, [joinedCommunities]);
  
  // Real states for file attachments
  const [attachedFile, setAttachedFile] = useState<string | null>(null);
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [allowDownload, setAllowDownload] = useState(false);

  const handleAttachImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: 'images',
        allowsEditing: true,
        quality: 1,
      });

      if (!result.canceled) {
        setAttachedImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const handleAttachFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true
      });

      if (!result.canceled) {
        setAttachedFile(result.assets[0].name);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick document');
    }
  };

  const handlePost = () => {
    if (postType === 'community' && selectedCommunities.length === 0) {
      Alert.alert('Selection Required', 'Please select at least one community to share your post.');
      return;
    }
    
    // Submit post logic goes here
    const message = postType === 'community' 
      ? `Post shared successfully to ${selectedCommunities.length} communit${selectedCommunities.length > 1 ? 'ies' : 'y'}!`
      : 'Solo post published successfully!';
      
    Alert.alert('Success', message);
    setTitle('');
    setContent('');
    setSelectedCommunities(joinedCommunities.length > 0 ? [joinedCommunities[0]] : []);
    setIsAnonymous(false);
    setIsNominated(false);
    setAttachedFile(null);
    setAttachedImage(null);
    setAllowDownload(false);
    router.replace('/(tabs)');
  };

  const toggleCommunity = (community: string) => {
    setSelectedCommunities(prev => 
      prev.includes(community)
        ? prev.filter(c => c !== community)
        : [...prev, community]
    );
  };

  const toggleAllCommunities = () => {
    if (selectedCommunities.length === joinedCommunities.length) {
      setSelectedCommunities([]);
    } else {
      setSelectedCommunities([...joinedCommunities]);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <SafeAreaView style={styles.keyboardAvoidingView} edges={['bottom', 'left', 'right']}>
        <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <Text style={styles.taglineText}>What's on your mind today?</Text>
        
        <View style={styles.typeSelector}>
          <TouchableOpacity 
            style={[styles.typeButton, postType === 'community' && styles.typeButtonActive]}
            onPress={() => setPostType('community')}
          >
            <Text style={[styles.typeText, postType === 'community' && styles.typeTextActive]}>Community Post</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.typeButton, postType === 'solo' && styles.typeButtonActive]}
            onPress={() => setPostType('solo')}
          >
            <Text style={[styles.typeText, postType === 'solo' && styles.typeTextActive]}>Solo Post</Text>
          </TouchableOpacity>
        </View>

        <TextInput
          style={styles.titleInput}
          placeholder="Post Title"
          placeholderTextColor="#9AA7C0"
          value={title}
          onChangeText={setTitle}
        />

        <TextInput
          style={styles.descInput}
          placeholder="Description... What's on your mind? Share ideas, research, or projects..."
          placeholderTextColor="#8193B2"
          multiline
          textAlignVertical="top"
          value={content}
          onChangeText={setContent}
        />

        <View style={styles.mediaContainer}>
          {attachedFile ? (
            <View style={[styles.mediaButton, { borderColor: '#4F7CFF', justifyContent: 'space-between' }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                <Ionicons name="document-text" size={20} color="#4F7CFF" />
                <Text style={[styles.mediaText, styles.mediaTextActive, { flexShrink: 1 }]} numberOfLines={1}>
                  {attachedFile}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setAttachedFile(null)} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                <Ionicons name="close-circle" size={20} color="#ef4444" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity 
              style={styles.mediaButton}
              onPress={handleAttachFile}
            >
              <Ionicons name="document-attach-outline" size={20} color="#9AA7C0" />
              <Text style={styles.mediaText} numberOfLines={1}>
                Add File
              </Text>
            </TouchableOpacity>
          )}

          {attachedImage ? (
            <View style={[styles.mediaButton, { borderColor: '#4F7CFF', justifyContent: 'space-between' }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                <Ionicons name="image" size={20} color="#4F7CFF" />
                <Text style={[styles.mediaText, styles.mediaTextActive, { flexShrink: 1 }]} numberOfLines={1}>
                  Picture Added
                </Text>
              </View>
              <TouchableOpacity onPress={() => setAttachedImage(null)} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                <Ionicons name="close-circle" size={20} color="#ef4444" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity 
              style={styles.mediaButton}
              onPress={handleAttachImage}
            >
              <Ionicons name="image-outline" size={20} color="#9AA7C0" />
              <Text style={styles.mediaText} numberOfLines={1}>
                Add Picture
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <Text style={styles.sectionTitle}>Post Settings</Text>
        <View style={styles.optionsContainer}>
          <View style={[styles.optionRow, (postType === 'community' || attachedFile || attachedImage) ? styles.optionRowBorder : null]}>
            <View style={styles.optionTextContainer}>
              <Text style={styles.optionTitle}>Post Anonymously</Text>
              <Text style={styles.optionDesc}>Hide your identity publicly. Karma still applies.</Text>
            </View>
            <Switch
              value={isAnonymous}
              onValueChange={setIsAnonymous}
              trackColor={{ false: '#233056', true: '#4F7CFF' }}
              thumbColor={'#fff'}
            />
          </View>

          {postType === 'community' && (
            <View style={[styles.optionRow, (attachedFile || attachedImage) ? styles.optionRowBorder : null]}>
              <View style={styles.optionTextContainer}>
                <Text style={styles.optionTitle}>Nominate for Cross-Community</Text>
                <Text style={styles.optionDesc}>Request TKC endorsement to share globally.</Text>
              </View>
              <Switch
                value={isNominated}
                onValueChange={setIsNominated}
                trackColor={{ false: '#233056', true: '#4F7CFF' }}
                thumbColor={'#fff'}
              />
            </View>
          )}

          {(attachedFile || attachedImage) && (
            <View style={styles.optionRow}>
              <View style={styles.optionTextContainer}>
                <Text style={styles.optionTitle}>Allow Download & Screenshot</Text>
                <Text style={styles.optionDesc}>If disabled, others cannot download or screenshot your media.</Text>
              </View>
              <Switch
                value={allowDownload}
                onValueChange={setAllowDownload}
                trackColor={{ false: '#233056', true: '#4F7CFF' }}
                thumbColor={'#fff'}
              />
            </View>
          )}
        </View>

        {postType === 'community' && (
          <>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.sectionHeaderTextContainer}>
                <Text style={styles.sectionTitle}>Share to Communities</Text>
                <Text style={styles.sectionDesc}>Select all communities you want to share this post in.</Text>
              </View>
              <TouchableOpacity style={styles.selectAllBtn} onPress={toggleAllCommunities}>
                <Text style={styles.selectAllText}>
                  {selectedCommunities.length === joinedCommunities.length ? 'Deselect All' : 'Select All'}
                </Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.optionsContainer}>
              {joinedCommunities.map((community, index) => (
                <View 
                  key={community} 
                  style={[
                    styles.optionRow, 
                    index < joinedCommunities.length - 1 && styles.optionRowBorder
                  ]}
                >
                  <View style={styles.optionTextContainer}>
                    <Text style={styles.optionTitle}>{community}</Text>
                  </View>
                  <Switch
                    value={selectedCommunities.includes(community)}
                    onValueChange={() => toggleCommunity(community)}
                    trackColor={{ false: '#233056', true: '#4F7CFF' }}
                    thumbColor={'#fff'}
                  />
                </View>
              ))}
              {joinedCommunities.length === 0 && (
                <View style={styles.optionRow}>
                  <View style={styles.optionTextContainer}>
                    <Text style={[styles.optionTitle, { color: '#9AA7C0', fontStyle: 'italic' }]}>
                      No joined communities to share to.
                    </Text>
                  </View>
                </View>
              )}
            </View>
          </>
        )}

        <TouchableOpacity 
          style={[styles.postButton, (!title.trim() || !content.trim()) && styles.postButtonDisabled]} 
          disabled={!title.trim() || !content.trim()}
          onPress={handlePost}
        >
          <Text style={styles.postButtonText}>Publish</Text>
        </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B1020',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 40,
  },
  taglineText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#9AA7C0',
    marginBottom: 16,
    fontStyle: 'italic',
  },
  typeSelector: {
    flexDirection: 'row',
    backgroundColor: '#151D34',
    borderRadius: 8,
    padding: 4,
    marginBottom: 16,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 6,
  },
  typeButtonActive: {
    backgroundColor: '#4F7CFF',
  },
  typeText: {
    color: '#9AA7C0',
    fontWeight: '600',
  },
  typeTextActive: {
    color: '#fff',
  },
  titleInput: {
    backgroundColor: '#151D34',
    borderRadius: 12,
    padding: 16,
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    borderWidth: 1,
    borderColor: '#233056',
    marginBottom: 12,
  },
  descInput: {
    backgroundColor: '#151D34',
    borderRadius: 12,
    padding: 16,
    color: '#fff',
    fontSize: 16,
    minHeight: 120,
    borderWidth: 1,
    borderColor: '#233056',
    marginBottom: 16,
  },
  mediaContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  mediaButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#151D34',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#233056',
    gap: 8,
  },
  mediaText: {
    color: '#9AA7C0',
    fontSize: 14,
    fontWeight: '500',
    flexShrink: 1,
  },
  mediaTextActive: {
    color: '#4F7CFF',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionHeaderTextContainer: {
    flex: 1,
    paddingRight: 16,
  },
  selectAllBtn: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderWidth: 1,
    borderColor: '#4F7CFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  selectAllText: {
    color: '#4F7CFF',
    fontSize: 12,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  sectionDesc: {
    fontSize: 13,
    color: '#9AA7C0',
    marginBottom: 4,
  },
  optionsContainer: {
    backgroundColor: '#151D34',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#233056',
    overflow: 'hidden',
    marginBottom: 24,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  optionTextContainer: {
    flex: 1,
    paddingRight: 16,
  },
  optionRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#233056',
  },
  optionTitle: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
    marginBottom: 4,
  },
  optionDesc: {
    color: '#9AA7C0',
    fontSize: 12,
    maxWidth: 220,
  },
  postButton: {
    backgroundColor: '#4F7CFF',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  postButtonDisabled: {
    backgroundColor: '#151D34',
  },
  postButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
