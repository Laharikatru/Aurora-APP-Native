import React, { useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Dimensions
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { format, subDays } from 'date-fns';
import { Colors, FontSize, FontWeight, BorderRadius, Spacing } from '../../constants/theme';
import { useAppStore } from '../../store';
import { generateDailyInsight } from '../../services/aiService';

const { width } = Dimensions.get('window');

function Card({ children, style, onPress }: any) {
  const content = (
    <View style={[styles.card, style]}>
      {children}
    </View>
  );
  if (onPress) return <TouchableOpacity onPress={onPress} activeOpacity={0.85}>{content}</TouchableOpacity>;
  return content;
}

export default function HomeScreen() {
  const { user, hydrationDays, hydrationGoal, sleepEntries, habits, nutritionEntries, healthMemories } = useAppStore();
  const today = format(new Date(), 'yyyy-MM-dd');
  const hour = new Date().getHours();

  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const todayHydration = useMemo(() => {
    const day = hydrationDays.find((d) => d.date === today);
    return { total: day?.total || 0, goal: hydrationGoal };
  }, [hydrationDays, today, hydrationGoal]);

  const recentSleep = useMemo(() => sleepEntries.slice(0, 7), [sleepEntries]);
  const lastSleep = recentSleep[0];
  const avgSleep = recentSleep.length
    ? recentSleep.reduce((a, b) => a + b.duration, 0) / recentSleep.length / 60
    : null;

  const todayHabits = useMemo(() => {
    const active = habits.filter((h) => h.isActive);
    const done = active.filter((h) => h.completions.some((c) => c.date === today && !c.skipped));
    return { total: active.length, done: done.length };
  }, [habits, today]);

  const todayNutrition = useMemo(() => {
    const entries = nutritionEntries.filter((e) => e.date === today);
    const cals = entries.reduce((a, b) => a + b.calories, 0);
    return { entries: entries.length, calories: cals };
  }, [nutritionEntries, today]);

  const hydrationPct = todayHydration.total / todayHydration.goal;

  const insight = useMemo(() => generateDailyInsight({
    user,
    todayHydration,
    recentSleep,
    habits,
    recentNutrition: nutritionEntries.filter((e) => e.date === today),
    memories: healthMemories,
  }), []);

  const topStreaks = useMemo(() => {
    return habits
      .filter((h) => h.streak > 0)
      .sort((a, b) => b.streak - a.streak)
      .slice(0, 3);
  }, [habits]);

  // BMI calculation
  const bmiData = useMemo(() => {
    if (!user?.height || !user?.weight) return null;
    const bmi = user.weight / ((user.height / 100) ** 2);
    if (bmi < 18.5) return { value: bmi, label: 'Underweight', color: Colors.accentCyan };
    if (bmi < 25) return { value: bmi, label: 'Healthy ✓', color: Colors.accentGreen };
    if (bmi < 30) return { value: bmi, label: 'Overweight', color: Colors.accentAmber };
    return { value: bmi, label: 'High', color: Colors.accentRose };
  }, [user]);

  // Daily quote
  const dailyQuote = useMemo(() => {
    const quotes = [
      "Small steps every day lead to big changes.",
      "Your health is an investment, not an expense.",
      "Take care of your body — it's the only place you live.",
      "Progress, not perfection.",
      "Every healthy choice is a vote for the person you want to become.",
      "Rest when you're weary. Refresh and renew yourself.",
      "Consistency is the key to lasting change.",
    ];
    const dayIndex = new Date().getDay();
    return quotes[dayIndex];
  }, []);

  return (
    <LinearGradient colors={['#0A0A14', '#0A0A14']} style={styles.container}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>{greeting},</Text>
              <Text style={styles.userName}>{user?.name || 'Friend'} ✦</Text>
            </View>
            <TouchableOpacity
              style={styles.companionBtn}
              onPress={() => router.push('/companion')}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={[Colors.primary, Colors.accentCyan]}
                style={styles.companionGrad}
              >
                <Ionicons name="mic" size={22} color={Colors.white} />
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Daily Quote */}
          <LinearGradient
            colors={['rgba(78,205,196,0.1)', 'rgba(123,110,246,0.1)']}
            style={styles.quoteCard}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          >
            <Text style={styles.quoteIcon}>💬</Text>
            <Text style={styles.quoteText}>"{dailyQuote}"</Text>
          </LinearGradient>

          {/* Insight Card */}
          <TouchableOpacity activeOpacity={0.85} onPress={() => router.push('/companion')}>
            <LinearGradient
              colors={['rgba(123,110,246,0.2)', 'rgba(78,205,196,0.1)']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={styles.insightCard}
            >
              <View style={styles.insightHeader}>
                <View style={styles.insightBadge}>
                  <Text style={styles.insightBadgeText}>✦ Daily Insight</Text>
                </View>
              </View>
              <Text style={styles.insightText}>{insight}</Text>
              <View style={styles.insightFooter}>
                <Text style={styles.insightAsk}>Ask Aurora for more →</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Hydration Card */}
          <Card onPress={() => router.push('/tabs/hydration')} style={styles.hydrationCard}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.cardEyebrow}>💧 Hydration</Text>
                <Text style={styles.cardValue}>{todayHydration.total}<Text style={styles.cardUnit}>ml</Text></Text>
                <Text style={styles.cardSub}>of {todayHydration.goal}ml goal</Text>
              </View>
              <View style={styles.ringWrapper}>
                <Text style={styles.ringPct}>{Math.round(hydrationPct * 100)}%</Text>
              </View>
            </View>
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBarFill, {
                width: `${Math.min(hydrationPct * 100, 100)}%`,
                backgroundColor: Colors.accentCyan
              }]} />
            </View>
            <Text style={styles.cardHint}>
              {hydrationPct >= 1 ? '🎉 Goal reached!' : `${todayHydration.goal - todayHydration.total}ml remaining`}
            </Text>
          </Card>

          {/* 2-col cards */}
          <View style={styles.twoCol}>
            <Card onPress={() => router.push('/tabs/sleep')} style={styles.halfCard}>
              <Text style={styles.cardEyebrow}>🌙 Sleep</Text>
              <Text style={styles.cardValue}>
                {lastSleep ? `${(lastSleep.duration / 60).toFixed(1)}h` : '--'}
              </Text>
              <Text style={styles.cardSub}>last night</Text>
              {avgSleep && <Text style={styles.cardHint}>avg {avgSleep.toFixed(1)}h/week</Text>}
            </Card>

            <Card onPress={() => router.push('/tabs/habits')} style={styles.halfCard}>
              <Text style={styles.cardEyebrow}>✅ Habits</Text>
              <Text style={styles.cardValue}>{todayHabits.done}/{todayHabits.total}</Text>
              <Text style={styles.cardSub}>today</Text>
              {todayHabits.total > 0 && (
                <Text style={styles.cardHint}>
                  {Math.round(todayHabits.done / todayHabits.total * 100)}% done
                </Text>
              )}
            </Card>
          </View>

          {/* Nutrition Card */}
          <Card onPress={() => router.push('/nutrition')} style={{}}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.cardEyebrow}>🥗 Nutrition</Text>
                <Text style={styles.cardValue}>{todayNutrition.calories}<Text style={styles.cardUnit}>kcal</Text></Text>
                <Text style={styles.cardSub}>{todayNutrition.entries} meals logged today</Text>
              </View>
              <TouchableOpacity style={styles.quickAddBtn} onPress={() => router.push('/nutrition')}>
                <Ionicons name="add" size={20} color={Colors.primary} />
                <Text style={styles.quickAddText}>Add</Text>
              </TouchableOpacity>
            </View>
          </Card>

          {/* BMI Card */}
          {bmiData && (
            <Card>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.cardEyebrow}>⚖️ BMI Index</Text>
                  <Text style={[styles.cardValue, { color: bmiData.color }]}>{bmiData.value.toFixed(1)}</Text>
                  <Text style={[styles.cardSub, { color: bmiData.color }]}>{bmiData.label}</Text>
                  <Text style={styles.cardHint}>Based on your height & weight</Text>
                </View>
                <View style={[styles.bmiCircle, { borderColor: bmiData.color }]}>
                  <Text style={[styles.bmiCircleText, { color: bmiData.color }]}>{bmiData.value.toFixed(0)}</Text>
                </View>
              </View>
              <View style={styles.bmiScale}>
                {[
                  { label: 'Under', color: Colors.accentCyan, range: '<18.5' },
                  { label: 'Healthy', color: Colors.accentGreen, range: '18.5-25' },
                  { label: 'Over', color: Colors.accentAmber, range: '25-30' },
                  { label: 'High', color: Colors.accentRose, range: '>30' },
                ].map((s) => (
                  <View key={s.label} style={styles.bmiScaleItem}>
                    <View style={[styles.bmiScaleDot, { backgroundColor: s.color }]} />
                    <Text style={styles.bmiScaleLabel}>{s.label}</Text>
                    <Text style={styles.bmiScaleRange}>{s.range}</Text>
                  </View>
                ))}
              </View>
            </Card>
          )}

          {/* Streaks Card */}
          {topStreaks.length > 0 && (
            <Card>
              <Text style={styles.cardEyebrow}>🔥 Active Streaks</Text>
              <View style={styles.streaksList}>
                {topStreaks.map((h) => (
                  <View key={h.id} style={styles.streakItem}>
                    <Text style={styles.streakEmoji}>{h.icon}</Text>
                    <Text style={styles.streakName}>{h.name}</Text>
                    <LinearGradient
                      colors={[Colors.primary, Colors.accentCyan]}
                      start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                      style={styles.streakBadge}
                    >
                      <Text style={styles.streakBadgeText}>{h.streak}d</Text>
                    </LinearGradient>
                  </View>
                ))}
              </View>
            </Card>
          )}

          <View style={{ height: 100 }} />
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 8, gap: 14 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  greeting: { fontSize: FontSize.md, color: Colors.textSecondary },
  userName: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  companionBtn: { width: 52, height: 52, borderRadius: 26, overflow: 'hidden' },
  companionGrad: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  quoteCard: {
    borderRadius: BorderRadius.xl, padding: 16,
    borderWidth: 1, borderColor: 'rgba(78,205,196,0.2)',
    flexDirection: 'row', gap: 12, alignItems: 'center',
  },
  quoteIcon: { fontSize: 24 },
  quoteText: { flex: 1, fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 20, fontStyle: 'italic' },
  insightCard: {
    borderRadius: BorderRadius.xl, padding: 18,
    borderWidth: 1, borderColor: 'rgba(123,110,246,0.3)'
  },
  insightHeader: { marginBottom: 10 },
  insightBadge: {
    backgroundColor: 'rgba(123,110,246,0.2)', borderRadius: BorderRadius.full,
    paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start'
  },
  insightBadgeText: { fontSize: FontSize.xs, color: Colors.primary, fontWeight: FontWeight.semibold },
  insightText: { fontSize: FontSize.md, color: Colors.textPrimary, lineHeight: 22 },
  insightFooter: { marginTop: 10 },
  insightAsk: { fontSize: FontSize.sm, color: Colors.primaryLight },
  card: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.xl,
    padding: 18, borderWidth: 1, borderColor: Colors.cardBorder
  },
  hydrationCard: {},
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  cardEyebrow: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: 4 },
  cardValue: { fontSize: FontSize.xxxl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  cardUnit: { fontSize: FontSize.xl, fontWeight: FontWeight.regular },
  cardSub: { fontSize: FontSize.sm, color: Colors.textMuted, marginTop: 2 },
  cardHint: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 8 },
  ringWrapper: { width: 72, height: 72, borderRadius: 36, borderWidth: 6, borderColor: Colors.accentCyanGlow, justifyContent: 'center', alignItems: 'center' },
  ringPct: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.accentCyan },
  progressBarContainer: { height: 6, backgroundColor: Colors.cardBorder, borderRadius: 3, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 3 },
  twoCol: { flexDirection: 'row', gap: 14 },
  halfCard: { flex: 1 },
  quickAddBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.primaryGlow, borderRadius: BorderRadius.md,
    paddingHorizontal: 12, paddingVertical: 8
  },
  quickAddText: { color: Colors.primary, fontSize: FontSize.sm, fontWeight: FontWeight.medium },
  bmiCircle: {
    width: 72, height: 72, borderRadius: 36,
    borderWidth: 4, justifyContent: 'center', alignItems: 'center'
  },
  bmiCircleText: { fontSize: FontSize.xl, fontWeight: FontWeight.bold },
  bmiScale: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  bmiScaleItem: { alignItems: 'center', gap: 4 },
  bmiScaleDot: { width: 8, height: 8, borderRadius: 4 },
  bmiScaleLabel: { fontSize: 9, color: Colors.textMuted },
  bmiScaleRange: { fontSize: 8, color: Colors.textMuted },
  streaksList: { gap: 12, marginTop: 10 },
  streakItem: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  streakEmoji: { fontSize: 22 },
  streakName: { flex: 1, fontSize: FontSize.md, color: Colors.textPrimary },
  streakBadge: { borderRadius: BorderRadius.full, paddingHorizontal: 10, paddingVertical: 4 },
  streakBadgeText: { fontSize: FontSize.xs, fontWeight: FontWeight.bold, color: Colors.white },
});