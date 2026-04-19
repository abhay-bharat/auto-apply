// ============================================
// AutoApply — Splash / Onboarding Redirect
// ============================================

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';
import { Colors, Typography, Spacing } from '../constants/theme';

const { width, height } = Dimensions.get('window');

export default function SplashScreen() {
  const { state, isLoading } = useApp();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const subtitleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Play entrance animation
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(subtitleAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  useEffect(() => {
    if (isLoading) return;

    const timer = setTimeout(() => {
      if (state.isOnboarded && state.profile) {
        router.replace('/(tabs)');
      } else {
        router.replace('/profile/setup');
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [isLoading, state.isOnboarded]);

  return (
    <LinearGradient
      colors={[Colors.background, '#0F1529', Colors.background]}
      style={styles.container}
    >
      {/* Background glow */}
      <View style={styles.glowContainer}>
        <LinearGradient
          colors={['rgba(108, 99, 255, 0.15)', 'transparent']}
          style={styles.glow}
        />
      </View>

      <Animated.View
        style={[
          styles.logoContainer,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <LinearGradient
          colors={[Colors.gradientStart, Colors.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.logoCircle}
        >
          <Text style={styles.logoIcon}>⚡</Text>
        </LinearGradient>

        <Text style={styles.appName}>AutoApply</Text>

        <Animated.Text style={[styles.tagline, { opacity: subtitleAnim }]}>
          Apply faster. Land sooner.
        </Animated.Text>
      </Animated.View>

      <Animated.View style={[styles.bottomSection, { opacity: subtitleAnim }]}>
        <View style={styles.loadingBar}>
          <Animated.View style={[styles.loadingProgress]} />
        </View>
        <Text style={styles.loadingText}>
          {isLoading ? 'Loading your profile...' : 'Ready to go!'}
        </Text>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowContainer: {
    position: 'absolute',
    top: height * 0.2,
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: width * 0.4,
    overflow: 'hidden',
  },
  glow: {
    flex: 1,
    borderRadius: width * 0.4,
  },
  logoContainer: {
    alignItems: 'center',
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing['2xl'],
  },
  logoIcon: {
    fontSize: 48,
  },
  appName: {
    fontSize: Typography.sizes.hero,
    fontWeight: Typography.weights.bold,
    color: Colors.textPrimary,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: Typography.sizes.lg,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
    letterSpacing: 0.5,
  },
  bottomSection: {
    position: 'absolute',
    bottom: 80,
    alignItems: 'center',
  },
  loadingBar: {
    width: 120,
    height: 3,
    backgroundColor: Colors.surfaceLight,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  loadingProgress: {
    width: '60%',
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
  loadingText: {
    fontSize: Typography.sizes.sm,
    color: Colors.textMuted,
  },
});
