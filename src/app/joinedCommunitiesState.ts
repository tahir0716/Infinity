import { useState, useEffect } from 'react';

// Initial joined communities
let joinedCommunities: string[] = ['GIFT University', 'AI Enthusiasts', 'React Native Devs'];

const listeners = new Set<() => void>();

export const getJoinedCommunities = () => {
  return [...joinedCommunities];
};

export const isCommunityJoined = (name: string) => {
  const normalized = name.toLowerCase().trim();
  return joinedCommunities.some(c => c.toLowerCase().trim() === normalized);
};

export const joinCommunity = (name: string) => {
  if (!name) return;
  const trimmedName = name.trim();
  if (!isCommunityJoined(trimmedName)) {
    joinedCommunities.push(trimmedName);
    listeners.forEach(l => l());
  }
};

export const leaveCommunity = (name: string) => {
  if (!name) return;
  const normalized = name.toLowerCase().trim();
  joinedCommunities = joinedCommunities.filter(c => c.toLowerCase().trim() !== normalized);
  listeners.forEach(l => l());
};

export const useJoinedCommunities = () => {
  const [list, setList] = useState<string[]>(joinedCommunities);

  useEffect(() => {
    const handleUpdate = () => {
      setList([...joinedCommunities]);
    };
    listeners.add(handleUpdate);
    // Initial sync
    handleUpdate();
    return () => {
      listeners.delete(handleUpdate);
    };
  }, []);

  return list;
};
