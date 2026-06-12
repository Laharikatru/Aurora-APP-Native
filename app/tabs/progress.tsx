import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, FontSize, FontWeight } from '../../constants/theme';
import { useAppStore } from '../../store';
import { format, subDays } from 'date-fns';

function ScoreRing({ score, label, color }: { score: number; label: string; color: string }) {
  return (
    <View style={styles.ringContainer}>
      <View style={[styles.ring, { borderColor: color + '40' }]}>
        <LinearGradient colors={[color, color + '99']} style={styles.ringFill}>
          <Text style={styles.ringScore}>{score}%</Text>
        </LinearGradient>
      </View>
      <Text style={styles.ringLabel}>{label}</Text>
    </View>
  );
}

function WeekBar({ days, color, getValue }: { days: any[]; color: string; getValue: (d: any) => number }) {
  const max = Math.max(...days.map(getValue), 1);
  return (
    <View style={styles.weekBars}>
      {days.map((d, i) => {
        const h = (getValue(d) / max) * 80;
        return (
          <View key={i} style={styles.weekBarCol}>
            <View style={styles.weekBarTrack}>
              <LinearGradient
                colors={[color, color + '66']}
                style={[styles.weekBarFill, { height: h }]}
                start={{ x: 0, y: 1 }} end={{ x: 0, y: 0 }}
              />
            </View>
            <Text style={styles.weekBarLabel}>{d.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

export default function Progress() {
  const { hydrationDays, hydrationGoal, sleepEntries, habits, nutritionEntries } = useAppStore();

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const date = format(subDays(new Date(), 6 - i), 'yyyy-MM-dd');
    const label = format(subDays(new Date(), 6 - i), 'EEE');
    return { date, label };
  });

  // Hydration
  const hydrationDaysData = last7.map(d => {
    const found = hydrationDays.find((h: any) => h.date === d.date);
    const total = found?.total ?? 0;
    return { ...d, total, pct: Math.min(100, Math.round((total / hydrationGoal) * 100)) };
  });
  const avgHydration = Math.round(hydrationDaysData.reduce((s: number, d: any) => s + d.pct, 0) / 7);

  // Sleep
  const sleepDaysData = last7.map(d => {
    const found = sleepEntries.find((s: any) => s.date === d.date);
    const duration = found ? found.duration / 60 : 0;
    return { ...d, duration };
  });
  const sleptDays = sleepDaysData.filter((d: any) => d.duration > 0);
  const avgSleep = sleptDays.length
    ? (sleptDays.reduce((s: number, d: any) => s + d.duration, 0) / sleptDays.length).toFixed(1)
    : '0';
  const sleepScore = Math.round(Math.min(100, (parseFloat(avgSleep) / 8) * 100));

  // Habits
  const activeHabits = habits.filter((h: any) => h.isActive);
  const habitScore = (() => {
    if (!activeHabits.length) return 0;
    let completed = 0, total = 0;
    last7.forEach(d => {
      activeHabits.forEach((h: any) => {
        total++;
        if (h.completions?.some((c: any) => c.date === d.date && !c.skipped)) completed++;
      });
    });
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  })();

  // Nutrition
  const nutritionDaysData = last7.map(d => ({
    ...d,
    meals: nutritionEntries.filter((m: any) => m.date === d.date).length,
  }));
  const avgMeals = nutritionDaysData.reduce((s: number, d: any) => s + d.meals, 0) / 7;
  const nutritionScore = Math.round(Math.min(100, (avgMeals / 3) * 100));

  const overallScore = Math.round((avgHydration + sleepScore + habitScore + nutritionScore) / 4);

  const insights: string[] = [];
  if (avgHydration >= 80) insights.push('💧 Great hydration this week!');
  else if (avgHydration < 50) insights.push('💧 Hydration needs work — aim for your daily goal.');
  if (parseFloat(avgSleep) >= 7.5) insights.push('😴 Excellent sleep this week!');
  else if (parseFloat(avgSleep) < 6) insights.push('😴 Sleep deprived — prioritize an early bedtime.');
  if (habitScore >= 70) insights.push('✅ Habit consistency is strong — keep going!');
  else if (habitScore < 40) insights.push('✅ Try completing at least 1 habit daily.');
  if (insights.length === 0) insights.push('🌱 Keep tracking — insights appear as your data grows!');

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>📊 Weekly Report</Text>
        <Text style={styles.subtitle}>
          {format(subDays(new Date(), 6), 'MMM d')} – {format(new Date(), 'MMM d, yyyy')}
        </Text>

        {/* Overall Score */}
        <LinearGradient
          colors={['rgba(123,110,246,0.3)', 'rgba(123,110,246,0.05)']}
          style={styles.overallCard}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        >
          <Text style={styles.overallLabel}>OVERALL WELLNESS SCORE</Text>
          <Text style={styles.overallScore}>{overallScore}</Text>
          <Text style={styles.overallMax}>/ 100</Text>
          <View style={styles.overallBar}>
            <LinearGradient
              colors={[Colors.primary, Colors.accentCyan]}
              style={[styles.overallBarFill, { width: `${overallScore}%` as any }]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            />
          </View>
        </LinearGradient>

        {/* Score Rings */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Category Scores</Text>
          <View style={styles.rings}>
            <ScoreRing score={avgHydration} label="Hydration" color={Colors.accentCyan} />
            <ScoreRing score={sleepScore} label="Sleep" color={Colors.primary} />
            <ScoreRing score={habitScore} label="Habits" color={Colors.accentAmber} />
            <ScoreRing score={nutritionScore} label="Nutrition" color={Colors.accentRose} />
          </View>
        </View>

        {/* Charts */}
        <View style={styles.card}>
          <View style={styles.chartHeader}>
            <Text style={styles.sectionTitle}>💧 Hydration</Text>
            <Text style={styles.chartAvg}>Avg {avgHydration}%</Text>
          </View>
          <WeekBar days={hydrationDaysData} color={Colors.accentCyan} getValue={d => d.pct} />
        </View>

        <View style={styles.card}>
          <View style={styles.chartHeader}>
            <Text style={styles.sectionTitle}>😴 Sleep (hours)</Text>
            <Text style={styles.chartAvg}>Avg {avgSleep}h</Text>
          </View>
          <WeekBar days={sleepDaysData} color={Colors.primary} getValue={d => d.duration} />
        </View>

        <View style={styles.card}>
          <View style={styles.chartHeader}>
            <Text style={styles.sectionTitle}>🥗 Meals Logged</Text>
            <Text style={styles.chartAvg}>Avg {avgMeals.toFixed(1)}/day</Text>
          </View>
          <WeekBar days={nutritionDaysData} color={Colors.accentRose} getValue={d => d.meals} />
        </View>

        {/* Insights */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>✦ Aurora's Insights</Text>
          {insights.map((insight, i) => (
            <View key={i} style={styles.insightRow}>
              <View style={styles.insightDot} />
              <Text style={styles.insightText}>{insight}</Text>
            </View>
          ))}
        </View>

        {/* Habit Streaks */}
        {activeHabits.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>🔥 Habit Streaks</Text>
            {activeHabits.map((h: any) => (
              <View key={h.id} style={styles.streakRow}>
                <Text style={styles.streakEmoji}>{h.icon}</Text>
                <Text style={styles.streakName}>{h.name}</Text>
                <View style={styles.streakBadge}>
                  <Text style={styles.streakCount}>{h.streak ?? 0} days</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, gap: Spacing.lg, paddingBottom: Spacing.xxl },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  subtitle: { fontSize: FontSize.md, color: Colors.textSecondary, marginTop: -Spacing.sm },
  overallCard: {
    borderRadius: BorderRadius.xl, padding: Spacing.xl,
    alignItems: 'center', gap: Spacing.sm,
    borderWidth: 1, borderColor: 'rgba(123,110,246,0.3)',
  },
  overallLabel: { fontSize: FontSize.xs, fontWeight: FontWeight.semibold, color: Colors.textSecondary, letterSpacing: 1 },
  overallScore: { fontSize: 72, fontWeight: FontWeight.extrabold, color: Colors.textPrimary, lineHeight: 80 },
  overallMax: { fontSize: FontSize.md, color: Colors.textMuted, marginTop: -Spacing.sm },
  overallBar: { width: '100%', height: 8, backgroundColor: Colors.surfaceElevated, borderRadius: 4, overflow: 'hidden', marginTop: Spacing.sm },
  overallBarFill: { height: '100%', borderRadius: 4 },
  card: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.xl,
    padding: Spacing.lg, gap: Spacing.md,
    borderWidth: 1, borderColor: Colors.cardBorder,
  },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  rings: { flexDirection: 'row', justifyContent: 'space-around' },
  ringContainer: { alignItems: 'center', gap: Spacing.sm },
  ring: { width: 64, height: 64, borderRadius: 32, borderWidth: 4, overflow: 'hidden' },
  ringFill: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  ringScore: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.white },
  ringLabel: { fontSize: FontSize.xs, color: Colors.textSecondary },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chartAvg: { fontSize: FontSize.sm, color: Colors.textSecondary },
  weekBars: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 100 },
  weekBarCol: { alignItems: 'center', flex: 1, gap: 4 },
  weekBarTrack: { width: 20, height: 80, backgroundColor: Colors.surfaceElevated, borderRadius: 4, justifyContent: 'flex-end', overflow: 'hidden' },
  weekBarFill: { width: '100%', borderRadius: 4 },
  weekBarLabel: { fontSize: 9, color: Colors.textMuted },
  insightRow: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'flex-start' },
  insightDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.primary, marginTop: 6, flexShrink: 0 },
  insightText: { fontSize: FontSize.md, color: Colors.textPrimary, flex: 1, lineHeight: 22 },
  streakRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: Colors.cardBorder },
  streakEmoji: { fontSize: 20 },
  streakName: { fontSize: FontSize.md, color: Colors.textPrimary, flex: 1 },
  streakBadge: { backgroundColor: Colors.primaryGlow, borderRadius: BorderRadius.full, paddingHorizontal: 10, paddingVertical: 4 },
  streakCount: { fontSize: FontSize.xs, color: Colors.primary, fontWeight: FontWeight.semibold },
});