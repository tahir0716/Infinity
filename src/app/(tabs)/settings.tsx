import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, TextInput } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAssistConfig, setAssistConfig } from '../assistButtonState';

export default function SettingsScreen() {
  const [disableComments, setDisableComments] = useState(false);
  const [hideLikes, setHideLikes] = useState(false);
  const [postVisibility, setPostVisibility] = useState('Everyone'); 
  const [messagePrivacy, setMessagePrivacy] = useState('Everyone'); 
  const [anonPostVisibility, setAnonPostVisibility] = useState('Everyone'); 
  const [assistConfig] = useAssistConfig(); 
  
  // Favorites State
  const [favorites, setFavorites] = useState(['peer@gift.edu.pk', 'alex_dev']);
  const [newFav, setNewFav] = useState('');

  const handleAddFavorite = () => {
    if (newFav.trim() && !favorites.includes(newFav.trim())) {
      setFavorites([...favorites, newFav.trim()]);
      setNewFav('');
    }
  };

  const removeFavorite = (userToRemove: string) => {
    setFavorites(favorites.filter(u => u !== userToRemove));
  };

  const handleLogout = () => {
    router.replace('/(auth)/login');
  };

  const renderSelectRow = (title: string, value: string, onPress: () => void) => (
    <TouchableOpacity style={styles.settingRow} onPress={onPress}>
      <Text style={styles.settingTitle}>{title}</Text>
      <View style={styles.selectValueContainer}>
        <Text style={styles.settingValue}>{value}</Text>
        <Ionicons name="chevron-forward" size={16} color="#8193B2" />
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        
        {/* Subscription & Limits */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Subscription & Limits</Text>
          <View style={styles.card}>
            <View style={styles.limitRow}>
              <Text style={styles.limitText}>Free Tier: Community Posts</Text>
              <Text style={styles.limitCount}>0 / 1 this week</Text>
            </View>
            <View style={styles.limitRow}>
              <Text style={styles.limitText}>Free Tier: Solo Posts</Text>
              <Text style={styles.limitCount}>1 / 1 this week</Text>
            </View>
            <TouchableOpacity style={styles.upgradeButton}>
              <Text style={styles.upgradeButtonText}>Upgrade to Premium</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Account Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.card}>
            <TouchableOpacity style={styles.settingRow}>
              <Text style={styles.settingTitle}>Password and Security</Text>
              <Ionicons name="chevron-forward" size={16} color="#8193B2" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.settingRow}>
              <Text style={styles.settingTitle}>Personal Details</Text>
              <Ionicons name="chevron-forward" size={16} color="#8193B2" />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.settingRow, { borderBottomWidth: 0 }]}>
              <Text style={styles.settingTitle}>Saved</Text>
              <Ionicons name="chevron-forward" size={16} color="#8193B2" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Account Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Summary</Text>
          <View style={styles.card}>
            <TouchableOpacity style={[styles.settingRow, { borderBottomWidth: 0 }]}>
              <Text style={styles.settingTitle}>Moderation History</Text>
              <Ionicons name="chevron-forward" size={16} color="#8193B2" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Favorites Management */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Favorites List</Text>
          <View style={styles.card}>
            <View style={styles.settingRow}>
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>Your Favorites</Text>
                <Text style={styles.settingDesc}>People added here can see your private (Favorites Only) posts.</Text>
              </View>
            </View>
            
            {favorites.map(user => (
              <View key={user} style={styles.favoriteRow}>
                <View style={styles.favoriteUserGroup}>
                  <Ionicons name="star" size={16} color="#F59E0B" />
                  <Text style={styles.favoriteUser}>{user}</Text>
                </View>
                <TouchableOpacity onPress={() => removeFavorite(user)} style={styles.removeFavButton}>
                  <Ionicons name="trash-outline" size={18} color="#ef4444" />
                </TouchableOpacity>
              </View>
            ))}
            
            <View style={styles.addFavoriteRow}>
              <TextInput 
                style={styles.addFavoriteInput} 
                placeholder="Enter username to add..."
                placeholderTextColor="#8193B2"
                value={newFav}
                onChangeText={setNewFav}
                onSubmitEditing={handleAddFavorite}
                autoCapitalize="none"
              />
              <TouchableOpacity style={styles.addFavButton} onPress={handleAddFavorite}>
                <Ionicons name="add" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Accessibility & Shortcuts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Accessibility & Shortcuts</Text>
          <View style={styles.card}>
            <View style={[styles.toggleRow, assistConfig.enabled && { borderBottomWidth: 1 }]}>
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>Assistive Touch Button</Text>
                <Text style={styles.settingDesc}>Enable a floating button for easy back navigation (single tap) and app closing (double tap).</Text>
              </View>
              <Switch
                value={assistConfig.enabled}
                onValueChange={(val) => setAssistConfig({ enabled: val })}
                trackColor={{ false: '#233056', true: '#4F7CFF' }}
                thumbColor={'#fff'}
              />
            </View>

            {assistConfig.enabled && (
              <View style={styles.assistSettingsSubContainer}>
                {/* Size Selector */}
                <View style={styles.assistSettingsRow}>
                  <Text style={styles.assistSettingsLabel}>Button Size</Text>
                  <View style={styles.assistOptionsGroup}>
                    {(['small', 'medium', 'large'] as const).map((s) => {
                      const label = s === 'small' ? 'Small' : s === 'medium' ? 'Medium' : 'Large';
                      const value = s === 'small' ? 45 : s === 'medium' ? 60 : 75;
                      const isActive = assistConfig.size === value;
                      return (
                        <TouchableOpacity
                          key={s}
                          style={[styles.assistOptionBtn, isActive && styles.assistOptionBtnActive]}
                          onPress={() => setAssistConfig({ size: value })}
                        >
                          <Text style={[styles.assistOptionText, isActive && styles.assistOptionTextActive]}>{label}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Opacity Selector */}
                <View style={styles.assistSettingsRow}>
                  <Text style={styles.assistSettingsLabel}>Opacity / Transparency</Text>
                  <View style={styles.assistOptionsGroup}>
                    {([0.25, 0.50, 0.75, 1.00] as const).map((o) => {
                      const label = o === 0.25 ? '25%' : o === 0.50 ? '50%' : o === 0.75 ? '75%' : '100%';
                      const isActive = assistConfig.opacity === o;
                      return (
                        <TouchableOpacity
                          key={o}
                          style={[styles.assistOptionBtn, isActive && styles.assistOptionBtnActive]}
                          onPress={() => setAssistConfig({ opacity: o })}
                        >
                          <Text style={[styles.assistOptionText, isActive && styles.assistOptionTextActive]}>{label}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Color Palette Selector */}
                <View style={styles.assistSettingsRow}>
                  <Text style={styles.assistSettingsLabel}>Button Color</Text>
                  <View style={styles.assistColorGroup}>
                    {(['white', 'blue', 'purple', 'orange', 'green'] as const).map((c) => {
                      const colorHex = c === 'white' ? '#fff' : c === 'blue' ? '#4F7CFF' : c === 'purple' ? '#8B5CF6' : c === 'orange' ? '#F59E0B' : '#10B981';
                      const isActive = assistConfig.color === c;
                      return (
                        <TouchableOpacity
                          key={c}
                          style={[
                            styles.colorDot, 
                            { backgroundColor: colorHex },
                            isActive && styles.colorDotActive
                          ]}
                          onPress={() => setAssistConfig({ color: c })}
                        >
                          {isActive && (
                            <Ionicons name="checkmark" size={14} color={c === 'white' ? '#000' : '#fff'} />
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              </View>
            )}
          </View>
        </View>

        {/* Privacy & Interactions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>How others can interact with you</Text>
          <View style={styles.card}>
            {renderSelectRow('Who can see your posts', postVisibility, () => {
              setPostVisibility(prev => prev === 'Everyone' ? 'Communities' : prev === 'Communities' ? 'Close Friends' : 'Everyone');
            })}
            
            {renderSelectRow('Anonymous post visibility', anonPostVisibility, () => {
              setAnonPostVisibility(prev => prev === 'Everyone' ? 'No One' : 'Everyone');
            })}
            
            {renderSelectRow('Messages and story replies', messagePrivacy, () => {
              setMessagePrivacy(prev => prev === 'Everyone' ? 'Followers' : prev === 'Followers' ? 'No One' : 'Everyone');
            })}

            <View style={styles.toggleRow}>
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>Turn Off Commenting</Text>
                <Text style={styles.settingDesc}>Don't allow others to comment on your posts globally.</Text>
              </View>
              <Switch
                value={disableComments}
                onValueChange={setDisableComments}
                trackColor={{ false: '#233056', true: '#4F7CFF' }}
                thumbColor={'#fff'}
              />
            </View>

            <View style={[styles.toggleRow, { borderBottomWidth: 0 }]}>
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>Hide Like and View Counts</Text>
                <Text style={styles.settingDesc}>Only you will see the total number of likes and karma.</Text>
              </View>
              <Switch
                value={hideLikes}
                onValueChange={setHideLikes}
                trackColor={{ false: '#233056', true: '#4F7CFF' }}
                thumbColor={'#fff'}
              />
            </View>
          </View>
        </View>

        {/* Login */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Login</Text>
          <View style={styles.card}>
            <TouchableOpacity style={styles.settingRow} onPress={handleLogout}>
              <Text style={styles.settingTitle}>Switch Account</Text>
              <Ionicons name="swap-horizontal" size={16} color="#8193B2" />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.settingRow, { borderBottomWidth: 0 }]} onPress={handleLogout}>
              <Text style={styles.logoutText}>Log Out</Text>
            </TouchableOpacity>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B1020',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#9AA7C0',
    textTransform: 'uppercase',
    marginBottom: 8,
    marginLeft: 8,
  },
  card: {
    backgroundColor: '#151D34',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#233056',
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#233056',
  },
  
  // Favorites specific styles
  favoriteRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#0B1020',
    borderBottomWidth: 1,
    borderBottomColor: '#233056',
  },
  favoriteUserGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  favoriteUser: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  removeFavButton: {
    padding: 4,
  },
  addFavoriteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#151D34',
  },
  addFavoriteInput: {
    flex: 1,
    backgroundColor: '#0B1020',
    color: '#fff',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#233056',
  },
  addFavButton: {
    backgroundColor: '#4F7CFF',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },

  limitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#233056',
  },
  limitText: {
    color: '#e2e8f0',
    fontSize: 16,
  },
  limitCount: {
    color: '#9AA7C0',
    fontWeight: 'bold',
    fontSize: 14,
  },
  upgradeButton: {
    padding: 16,
    alignItems: 'center',
    backgroundColor: '#4F7CFF',
  },
  upgradeButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#233056',
  },
  settingTextContainer: {
    flex: 1,
    paddingRight: 16,
  },
  settingTitle: {
    color: '#e2e8f0',
    fontSize: 16,
    fontWeight: '500',
  },
  settingDesc: {
    color: '#9AA7C0',
    fontSize: 12,
    marginTop: 4,
  },
  selectValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  settingValue: {
    color: '#9AA7C0',
    fontSize: 14,
  },
  logoutText: {
    color: '#ef4444',
    fontSize: 16,
    fontWeight: 'bold',
  },
  assistSettingsSubContainer: {
    backgroundColor: '#0B1020',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#233056',
  },
  assistSettingsRow: {
    marginBottom: 16,
  },
  assistSettingsLabel: {
    color: '#8193B2',
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  assistOptionsGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  assistOptionBtn: {
    flex: 1,
    backgroundColor: '#151D34',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#233056',
  },
  assistOptionBtnActive: {
    borderColor: '#4F7CFF',
    backgroundColor: 'rgba(79, 124, 255, 0.15)',
  },
  assistOptionText: {
    color: '#9AA7C0',
    fontSize: 13,
    fontWeight: '500',
  },
  assistOptionTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  assistColorGroup: {
    flexDirection: 'row',
    gap: 12,
  },
  colorDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorDotActive: {
    borderColor: '#fff',
  },
});
