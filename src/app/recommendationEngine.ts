import { useState, useEffect } from 'react';

// Define the interest categories
export type InterestCategory = 'AI/Research' | 'Coding/Development' | 'Design/UI' | 'Databases/Engineering';

// Map searchable keywords to categories
const KEYWORD_MAP: Record<string, InterestCategory> = {
  // AI / Research
  'ai': 'AI/Research',
  'moderation': 'AI/Research',
  'llm': 'AI/Research',
  'pipeline': 'AI/Research',
  'research': 'AI/Research',
  'paper': 'AI/Research',
  'academic': 'AI/Research',

  // Coding / Development
  'react': 'Coding/Development',
  'native': 'Coding/Development',
  'flutter': 'Coding/Development',
  'coding': 'Coding/Development',
  'app': 'Coding/Development',
  'dev': 'Coding/Development',
  'programming': 'Coding/Development',
  'code': 'Coding/Development',
  'framework': 'Coding/Development',

  // Design / UI
  'design': 'Design/UI',
  'ui': 'Design/UI',
  'ux': 'Design/UI',
  'beautiful': 'Design/UI',
  'styling': 'Design/UI',
  'css': 'Design/UI',
  'frontend': 'Design/UI',

  // Databases / Engineering
  'database': 'Databases/Engineering',
  'sql': 'Databases/Engineering',
  'normalization': 'Databases/Engineering',
  'distributed': 'Databases/Engineering',
  'architecture': 'Databases/Engineering',
  'failover': 'Databases/Engineering',
  'system': 'Databases/Engineering',
  'servers': 'Databases/Engineering',
};

// Global interest scores (default to 1.0 baseline so everyone has a starter score)
let interestScores: Record<InterestCategory, number> = {
  'AI/Research': 1.0,
  'Coding/Development': 1.0,
  'Design/UI': 1.0,
  'Databases/Engineering': 1.0,
};

const listeners = new Set<() => void>();

const notifyListeners = () => {
  listeners.forEach(l => l());
};

// Track interaction on category
export const trackCategoryInteraction = (category: InterestCategory, weight: number = 0.5) => {
  interestScores[category] = (interestScores[category] || 0) + weight;
  // Cap it to prevent runaway inflation
  if (interestScores[category] > 20.0) {
    interestScores[category] = 20.0;
  }
  notifyListeners();
};

// Track search query and extract categories
export const trackSearchQuery = (query: string) => {
  if (!query) return;
  const words = query.toLowerCase().split(/[\s,.\-#_]+/);
  words.forEach(word => {
    // Check direct match or substring
    for (const [kw, cat] of Object.entries(KEYWORD_MAP)) {
      if (word.includes(kw) || kw.includes(word)) {
        trackCategoryInteraction(cat, 0.4); // slightly lower weight for searches
      }
    }
  });
};

// Helper to resolve an entity's category
export const getEntityCategory = (name: string, description: string = ''): InterestCategory => {
  const text = (name + ' ' + description).toLowerCase();
  
  // Count keyword hits
  const scoreCard: Record<InterestCategory, number> = {
    'AI/Research': 0,
    'Coding/Development': 0,
    'Design/UI': 0,
    'Databases/Engineering': 0,
  };

  for (const [kw, cat] of Object.entries(KEYWORD_MAP)) {
    if (text.includes(kw)) {
      scoreCard[cat] += 1;
    }
  }

  // Find category with max hits
  let maxCat: InterestCategory = 'Coding/Development'; // fallback default
  let maxScore = -1;
  for (const [cat, score] of Object.entries(scoreCard)) {
    if (score > maxScore) {
      maxScore = score;
      maxCat = cat as InterestCategory;
    }
  }
  return maxCat;
};

// Get the score for a specific category
export const getCategoryScore = (category: InterestCategory): number => {
  return interestScores[category] || 1.0;
};

// Get interest score for an entity based on its name and desc
export const getEntityInterestScore = (name: string, description: string = ''): number => {
  const cat = getEntityCategory(name, description);
  return getCategoryScore(cat);
};

// React hook to listen to interest updates
export const useUserInterests = () => {
  const [scores, setScores] = useState<Record<InterestCategory, number>>({ ...interestScores });

  useEffect(() => {
    const handleUpdate = () => {
      setScores({ ...interestScores });
    };
    listeners.add(handleUpdate);
    return () => {
      listeners.delete(handleUpdate);
    };
  }, []);

  return scores;
};

// Personalized sorting helper for lists
export const getPersonalizedList = <T extends { name?: string; title?: string; description?: string; content?: string }>(
  items: T[],
  getName: (item: T) => string = (item) => item.name || item.title || '',
  getDesc: (item: T) => string = (item) => item.description || item.content || ''
): T[] => {
  return [...items].sort((a, b) => {
    const scoreA = getEntityInterestScore(getName(a), getDesc(a));
    const scoreB = getEntityInterestScore(getName(b), getDesc(b));
    return scoreB - scoreA;
  });
};
