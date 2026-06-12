import React, { useRef, useState } from 'react';
import {
  View, Text, StyleSheet, Dimensions, TouchableOpacity,
  FlatList, Animated
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '../constants/theme';

const { width, height } = Dimensions.get('window');

const slides = [
  {
    id: '1',
    title: 'Understand yourself\nbetter every day.',
    subtitle: null,
    emoji: '✦',
    isHero: true,
  },
  {
    id: '2',
    emoji: '🤝',
    title: 'Meet your personal\nhealth companion.',
    subtitle: 'Aurora learns your patterns and gives you insights that actually matter to you.',
  },
  {
    id: '3',
    emoji: '💧',
    title: 'Track hydration, sleep,\nhabits & nutrition.',
    subtitle: 'Everything in one place, beautifully simple.',
  },
  {
    id: '4',
    emoji: '✨',
    title: 'Receive personalized\ndaily insights.',
    subtitle: 'Not generic tips — real observations based on your data.',
  },
  {
    id: '5',
    emoji: '🔥',
    title: 'Build healthier routines\nthrough consistency.',
    subtitle: 'Small steps, tracked daily, create lasting change.',
  },
  {
    id: '6',
    emoji: '🧠',
    title: 'Learn more about\nyourself every day.',
    subtitle: 'Aurora remembers your patterns so you don\'t have to.',
  },
];

export default function IntroScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
    } else {
      router.push('/auth/login');
    }
  };

  const handleSkip = () => router.push('/auth/login');

  return (
    <LinearGradient colors={['#0A0A14', '#0D0D20', '#0A0A14']} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        {/* Skip button */}
        {currentIndex < slides.length - 1 && (
          <TouchableOpacity style={styles.skipBtn} onPress={handleSkip}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        )}

        {/* Slides */}
        <Animated.FlatList
          ref={flatListRef}
          data={slides}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          scrollEnabled={true}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: false })}
          onMomentumScrollEnd={(e) => {
            setCurrentIndex(Math.round(e.nativeEvent.contentOffset.x / width));
          }}
          renderItem={({ item }) => (
            <View style={styles.slide}>
              {item.isHero ? (
                <View style={styles.heroContent}>
                  {/* Aurora logo/glow */}
                  <View style={styles.glowContainer}>
                    <LinearGradient
                      colors={['rgba(123,110,246,0.4)', 'rgba(78,205,196,0.2)', 'transparent']}
                      style={styles.glow}
                    />
                    <Text style={styles.auroraLogo}>Aurora</Text>
                  </View>
                  <Text style={styles.heroTitle}>{item.title}</Text>
                </View>
              ) : (
                <View style={styles.slideContent}>
                  <View style={styles.emojiContainer}>
                    <LinearGradient
                      colors={[Colors.primaryGlow, Colors.accentCyanGlow]}
                      style={styles.emojiGradient}
                    />
                    <Text style={styles.emoji}>{item.emoji}</Text>
                  </View>
                  <Text style={styles.slideTitle}>{item.title}</Text>
                  {item.subtitle && <Text style={styles.slideSubtitle}>{item.subtitle}</Text>}
                </View>
              )}
            </View>
          )}
          keyExtractor={(item) => item.id}
        />

        {/* Bottom area */}
        <View style={styles.bottom}>
          {/* Dots */}
          <View style={styles.dots}>
            {slides.map((_, i) => {
              const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
              const dotWidth = scrollX.interpolate({
                inputRange, outputRange: [6, 20, 6], extrapolate: 'clamp',
              });
              const opacity = scrollX.interpolate({
                inputRange, outputRange: [0.3, 1, 0.3], extrapolate: 'clamp',
              });
              return (
                <Animated.View
                  key={i}
                  style={[styles.dot, { width: dotWidth, opacity }]}
                />
              );
            })}
          </View>

          {/* CTA */}
          <TouchableOpacity onPress={handleNext} activeOpacity={0.85}>
            <LinearGradient
              colors={[Colors.primary, Colors.accentCyan]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.ctaButton}
            >
              <Text style={styles.ctaText}>
                {currentIndex === slides.length - 1 ? 'Get Started' : 'Continue'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          {currentIndex === slides.length - 1 && (
            <TouchableOpacity style={styles.loginLink} onPress={() => router.push('/auth/login')}>
              <Text style={styles.loginLinkText}>Already have an account? <Text style={{ color: Colors.primary }}>Sign in</Text></Text>
            </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  skipBtn: { position: 'absolute', top: 56, right: 24, zIndex: 10, padding: 8 },
  skipText: { color: Colors.textSecondary, fontSize: FontSize.md },
  slide: { width, flex: 1, justifyContent: 'center', paddingHorizontal: 32 },
  heroContent: { alignItems: 'center' },
  glowContainer: { alignItems: 'center', marginBottom: 32 },
  glow: { width: 200, height: 200, borderRadius: 100, position: 'absolute', top: -40 },
  auroraLogo: {
    fontSize: 48, fontWeight: FontWeight.extrabold,
    color: Colors.textPrimary, letterSpacing: 2,
    textShadowColor: Colors.primary, textShadowRadius: 20, textShadowOffset: { width: 0, height: 0 }
  },
  heroTitle: {
    fontSize: FontSize.xxl, fontWeight: FontWeight.medium,
    color: Colors.textSecondary, textAlign: 'center', lineHeight: 34
  },
  slideContent: { alignItems: 'center' },
  emojiContainer: { width: 96, height: 96, justifyContent: 'center', alignItems: 'center', marginBottom: 32 },
  emojiGradient: { ...StyleSheet.absoluteFillObject, borderRadius: 48 },
  emoji: { fontSize: 44 },
  slideTitle: {
    fontSize: FontSize.xxl + 2, fontWeight: FontWeight.bold,
    color: Colors.textPrimary, textAlign: 'center', lineHeight: 36, marginBottom: 16
  },
  slideSubtitle: {
    fontSize: FontSize.md, color: Colors.textSecondary,
    textAlign: 'center', lineHeight: 24
  },
  bottom: { paddingHorizontal: 24, paddingBottom: 32 },
  dots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 32, gap: 6 },
  dot: { height: 6, borderRadius: 3, backgroundColor: Colors.primary },
  ctaButton: { height: 58, borderRadius: BorderRadius.full, justifyContent: 'center', alignItems: 'center' },
  ctaText: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.white },
  loginLink: { marginTop: 20, alignItems: 'center' },
  loginLinkText: { color: Colors.textSecondary, fontSize: FontSize.sm },
});
