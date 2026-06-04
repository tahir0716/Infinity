import React, { useState, useRef } from 'react';
import { Tabs, router, usePathname } from 'expo-router';
import { View, StyleSheet, TouchableOpacity, Text, PanResponder } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const NotificationButton = () => {
  const [hasNew, setHasNew] = useState(true);

  const handlePress = () => {
    setHasNew(false);
    router.push('/notifications');
  };

  return (
    <TouchableOpacity onPress={handlePress} style={{ marginRight: 15, position: 'relative' }}>
      <Ionicons name="megaphone-outline" size={24} color="#fff" />
      {hasNew && (
        <View style={{ position: 'absolute', top: 0, right: -4, width: 8, height: 8, borderRadius: 4, backgroundColor: '#ef4444' }} />
      )}
    </TouchableOpacity>
  );
};
const TABS_ORDER = ['/', '/messages', '/create', '/reels', '/profile'];

export default function TabsLayout() {
  const pathname = usePathname();

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        return Math.abs(gestureState.dx) > 40 && Math.abs(gestureState.dy) < 20;
      },
      onPanResponderRelease: (evt, gestureState) => {
        const currentIndex = TABS_ORDER.indexOf(pathname);
        if (currentIndex === -1) return;

        if (gestureState.dx > 50) {
          if (currentIndex > 0) {
            router.replace(TABS_ORDER[currentIndex - 1] as any);
          }
        } else if (gestureState.dx < -50) {
          if (currentIndex < TABS_ORDER.length - 1) {
            router.replace(TABS_ORDER[currentIndex + 1] as any);
          }
        }
      }
    })
  ).current;

  return (
    <View style={{ flex: 1 }} {...panResponder.panHandlers}>
      <Tabs
      screenOptions={{
        headerShown: true,
        tabBarActiveTintColor: '#4F7CFF',
        tabBarInactiveTintColor: '#9AA7C0',
        tabBarStyle: {
          backgroundColor: '#0B1020',
          borderTopColor: '#233056',
        },
        headerStyle: {
          backgroundColor: '#0B1020',
        },
        headerTintColor: '#fff',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarLabel: 'Feed',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" color={color} size={size} />
          ),
          headerRight: () => <NotificationButton />,
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: 'Messages',
          tabBarLabel: 'Messages',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="chatbubble-ellipses" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: 'New Post',
          tabBarLabel: 'Create',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="add-circle" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="reels"
        options={{
          title: 'Reels',
          tabBarLabel: 'Reels',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="play-circle" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          headerShown: false,
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          href: null,
          title: 'Settings',
        }}
      />
    </Tabs>
    </View>
  );
}
