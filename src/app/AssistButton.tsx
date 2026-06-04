import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Animated, PanResponder, BackHandler } from 'react-native';
import { router } from 'expo-router';
import { useAssistConfig } from './assistButtonState';

const COLOR_PALETTE = {
  white: {
    bg: 'rgba(255, 255, 255, 0.25)',
    border: 'rgba(255, 255, 255, 0.4)',
    dot: 'rgba(255, 255, 255, 0.75)',
  },
  blue: {
    bg: 'rgba(79, 124, 255, 0.25)',
    border: 'rgba(79, 124, 255, 0.4)',
    dot: 'rgba(79, 124, 255, 0.75)',
  },
  purple: {
    bg: 'rgba(139, 92, 246, 0.25)',
    border: 'rgba(139, 92, 246, 0.4)',
    dot: 'rgba(139, 92, 246, 0.75)',
  },
  orange: {
    bg: 'rgba(245, 158, 11, 0.25)',
    border: 'rgba(245, 158, 11, 0.4)',
    dot: 'rgba(245, 158, 11, 0.75)',
  },
  green: {
    bg: 'rgba(16, 185, 129, 0.25)',
    border: 'rgba(16, 185, 129, 0.4)',
    dot: 'rgba(16, 185, 129, 0.75)',
  },
};

export default function AssistButton() {
  const [config] = useAssistConfig();
  
  const pan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const lastTapRef = useRef<number | null>(null);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        // Capture gesture only if dragged more than 4px
        return Math.abs(gestureState.dx) > 4 || Math.abs(gestureState.dy) > 4;
      },
      onPanResponderGrant: () => {
        pan.setOffset({
          x: (pan.x as any)._value,
          y: (pan.y as any)._value
        });
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event(
        [null, { dx: pan.x, dy: pan.y }],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: () => {
        pan.flattenOffset();
      }
    })
  ).current;

  const handlePress = () => {
    const now = Date.now();
    if (lastTapRef.current && (now - lastTapRef.current) < 300) {
      // Double tap detected: exit app to background
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      lastTapRef.current = null;
      BackHandler.exitApp();
    } else {
      // First tap or single tap timer
      lastTapRef.current = now;
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => {
        // Single tap action: return to last screen
        if (router.canGoBack()) {
          router.back();
        }
        timerRef.current = null;
      }, 300);
    }
  };

  if (!config.enabled) return null;

  const colors = COLOR_PALETTE[config.color] || COLOR_PALETTE.white;

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.container,
        {
          transform: pan.getTranslateTransform(),
          opacity: config.opacity,
        }
      ]}
    >
      <TouchableOpacity 
        activeOpacity={0.7} 
        onPress={handlePress} 
        style={[
          styles.button,
          {
            width: config.size,
            height: config.size,
            borderRadius: config.size / 2,
            backgroundColor: colors.bg,
            borderColor: colors.border,
          }
        ]}
      >
        <View 
          style={[
            styles.innerDot,
            {
              width: config.size * 0.4,
              height: config.size * 0.4,
              borderRadius: (config.size * 0.4) / 2,
              backgroundColor: colors.dot,
            }
          ]}
        />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    zIndex: 999999,
  },
  button: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  innerDot: {
    // sizing is defined inline dynamically
  }
});
