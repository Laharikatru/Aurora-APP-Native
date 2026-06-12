import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ScrollView, Dimensions
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight, BorderRadius, Spacing } from '../constants/theme';
import { useAppStore } from '../store';
import { HealthGoal, User } from '../types';

const { width } = Dimensions.get('window');

type Step = 'personal' | 'lifestyle' | 'goals' | 'notifications';

const GOALS: { id: HealthGoal; label: string; emoji: string }[] = [
  { id: 'improve_hydration', label: 'Improve Hydration', emoji: '💧' },
  { id: 'sleep_better', label: 'Sleep Better', emoji: '🌙' },
  { id: 'build_habits', label: 'Build Better Habits', emoji: '✅' },
  { id: 'eat_healthier', label: 'Eat Healthier', emoji: '🥗' },
  { id: 'improve_energy', label: 'Improve Energy', emoji: '⚡' },
  { id: 'improve_consistency', label: 'Improve Consistency', emoji: '🔥' },
];

const ACTIVITY_LEVELS = [
  { id: 'sedentary', label: 'Sedentary', desc: 'Little to no exercise', emoji: '🛋️' },
  { id: 'lightly_active', label: 'Lightly Active', desc: 'Exercise 1–3 days/week', emoji: '🚶' },
  { id: 'moderately_active', label: 'Moderately Active', desc: 'Exercise 3–5 days/week', emoji: '🏃' },
  { id: 'very_active', label: 'Very Active', desc: 'Hard exercise 6–7 days/week', emoji: '🏋️' },
];

export default function OnboardingScreen() {
  const { user, setUser, completeOnboarding } = useAppStore();
  const [step, setStep] = useState<Step>('personal');
  const [stepNum, setStepNum] = useState(1);
  const totalSteps = 4;

  // Personal
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<string>('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');

  // Lifestyle
  const [wakeTime, setWakeTime] = useState('07:00');
  const [bedTime, setBedTime] = useState('23:00');
  const [activityLevel, setActivityLevel] = useState<string>('');

  // Goals
  const [goals, setGoals] = useState<HealthGoal[]>([]);

  // Notifications
  const [notifHydration, setNotifHydration] = useState(true);
  const [notifSleep, setNotifSleep] = useState(true);
  const [notifHabits, setNotifHabits] = useState(true);
  const [notifInsights, setNotifInsights] = useState(true);

  const handleNext = () => {
    if (step === 'personal') { setStep('lifestyle'); setStepNum(2); }
    else if (step === 'lifestyle') { setStep('goals'); setStepNum(3); }
    else if (step === 'goals') { setStep('notifications'); setStepNum(4); }
    else { handleFinish(); }
  };

  const handleFinish = () => {
    const updatedUser: User = {
      ...user!,
      age: parseInt(age) || undefined,
      gender: gender as any || undefined,
      height: parseInt(height) || undefined,
      weight: parseInt(weight) || undefined,
      wakeUpTime: wakeTime,
      bedTime: bedTime,
      activityLevel: activityLevel as any || undefined,
      goals,
      notifications: {
        hydration: notifHydration,
        sleep: notifSleep,
        habits: notifHabits,
        dailyInsights: notifInsights,
      },
    };
    setUser(updatedUser);
    completeOnboarding();
    router.replace('/tabs');
  };

  const toggleGoal = (g: HealthGoal) => {
    setGoals((prev) => prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]);
  };

  const renderStep = () => {
    switch (step) {
      case 'personal':
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Tell us about yourself</Text>
            <Text style={styles.stepSubtitle}>This helps Aurora personalize your experience</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Age</Text>
              <TextInput
                style={styles.input}
                value={age} onChangeText={setAge}
                placeholder="e.g. 28" placeholderTextColor={Colors.textMuted}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Gender</Text>
              <View style={styles.optionsRow}>
                {['male', 'female', 'other'].map((g) => (
                  <TouchableOpacity
                    key={g}
                    style={[styles.optionChip, gender === g && styles.optionChipSelected]}
                    onPress={() => setGender(g)}
                  >
                    <Text style={[styles.optionChipText, gender === g && styles.optionChipTextSelected]}>
                      {g.charAt(0).toUpperCase() + g.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>Height (cm)</Text>
                <TextInput
                  style={styles.input}
                  value={height} onChangeText={setHeight}
                  placeholder="170" placeholderTextColor={Colors.textMuted}
                  keyboardType="numeric"
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>Weight (kg)</Text>
                <TextInput
                  style={styles.input}
                  value={weight} onChangeText={setWeight}
                  placeholder="65" placeholderTextColor={Colors.textMuted}
                  keyboardType="numeric"
                />
              </View>
            </View>
          </View>
        );

      case 'lifestyle':
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Your daily routine</Text>
            <Text style={styles.stepSubtitle}>Aurora uses this to time your reminders perfectly</Text>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>Wake up time</Text>
                <TextInput
                  style={styles.input}
                  value={wakeTime} onChangeText={setWakeTime}
                  placeholder="07:00" placeholderTextColor={Colors.textMuted}
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>Bedtime</Text>
                <TextInput
                  style={styles.input}
                  value={bedTime} onChangeText={setBedTime}
                  placeholder="23:00" placeholderTextColor={Colors.textMuted}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Activity Level</Text>
              <View style={styles.activityOptions}>
                {ACTIVITY_LEVELS.map((a) => (
                  <TouchableOpacity
                    key={a.id}
                    style={[styles.activityCard, activityLevel === a.id && styles.activityCardSelected]}
                    onPress={() => setActivityLevel(a.id)}
                  >
                    <Text style={styles.activityEmoji}>{a.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.activityLabel, activityLevel === a.id && { color: Colors.primary }]}>
                        {a.label}
                      </Text>
                      <Text style={styles.activityDesc}>{a.desc}</Text>
                    </View>
                    {activityLevel === a.id && (
                      <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        );

      case 'goals':
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>What are your goals?</Text>
            <Text style={styles.stepSubtitle}>Choose all that resonate with you</Text>

            <View style={styles.goalsGrid}>
              {GOALS.map((g) => {
                const selected = goals.includes(g.id);
                return (
                  <TouchableOpacity
                    key={g.id}
                    style={[styles.goalCard, selected && styles.goalCardSelected]}
                    onPress={() => toggleGoal(g.id)}
                  >
                    <Text style={styles.goalEmoji}>{g.emoji}</Text>
                    <Text style={[styles.goalLabel, selected && { color: Colors.primary }]}>
                      {g.label}
                    </Text>
                    {selected && (
                      <View style={styles.goalCheck}>
                        <Ionicons name="checkmark" size={12} color={Colors.white} />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        );

      case 'notifications':
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Stay on track</Text>
            <Text style={styles.stepSubtitle}>Choose which reminders help you most</Text>

            <View style={styles.notifList}>
              {[
                { label: 'Hydration Reminders', desc: 'Stay on top of your water intake', icon: '💧', val: notifHydration, setter: setNotifHydration },
                { label: 'Sleep Reminders', desc: 'Wind down at the right time', icon: '🌙', val: notifSleep, setter: setNotifSleep },
                { label: 'Habit Reminders', desc: 'Never miss your daily habits', icon: '✅', val: notifHabits, setter: setNotifHabits },
                { label: 'Daily Insights', desc: 'Your personalized morning brief', icon: '✨', val: notifInsights, setter: setNotifInsights },
              ].map((n) => (
                <TouchableOpacity
                  key={n.label}
                  style={[styles.notifCard, n.val && styles.notifCardActive]}
                  onPress={() => n.setter(!n.val)}
                >
                  <Text style={styles.notifEmoji}>{n.icon}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.notifLabel}>{n.label}</Text>
                    <Text style={styles.notifDesc}>{n.desc}</Text>
                  </View>
                  <View style={[styles.toggle, n.val && styles.toggleActive]}>
                    <View style={[styles.toggleThumb, n.val && styles.toggleThumbActive]} />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
    }
  };

  return (
    <LinearGradient colors={['#0A0A14', '#0D0D20']} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${(stepNum / totalSteps) * 100}%` }]} />
        </View>

        <View style={styles.progressLabel}>
          <Text style={styles.progressText}>Step {stepNum} of {totalSteps}</Text>
          <TouchableOpacity onPress={handleNext}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
          {renderStep()}
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity onPress={handleNext} activeOpacity={0.85}>
            <LinearGradient
              colors={[Colors.primary, Colors.accentCyan]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.nextBtn}
            >
              <Text style={styles.nextBtnText}>
                {step === 'notifications' ? 'Get Started' : 'Continue'}
              </Text>
              <Ionicons name="arrow-forward" size={20} color={Colors.white} />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  progressBar: {
    height: 3, backgroundColor: Colors.cardBorder,
    marginHorizontal: 24, marginTop: 8, borderRadius: 2
  },
  progressFill: {
    height: '100%', backgroundColor: Colors.primary,
    borderRadius: 2, transition: 'width 0.3s'
  } as any,
  progressLabel: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingHorizontal: 24, paddingVertical: 12
  },
  progressText: { color: Colors.textMuted, fontSize: FontSize.sm },
  skipText: { color: Colors.textSecondary, fontSize: FontSize.sm },
  stepContent: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 32, gap: 20 },
  stepTitle: {
    fontSize: FontSize.xxl + 2, fontWeight: FontWeight.bold,
    color: Colors.textPrimary, lineHeight: 34
  },
  stepSubtitle: { fontSize: FontSize.md, color: Colors.textSecondary, lineHeight: 22, marginTop: -12 },
  inputGroup: { gap: 8 },
  label: { fontSize: FontSize.sm, fontWeight: FontWeight.medium, color: Colors.textSecondary },
  input: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    borderWidth: 1, borderColor: Colors.cardBorder,
    paddingHorizontal: 14, height: 52,
    color: Colors.textPrimary, fontSize: FontSize.md
  },
  row: { flexDirection: 'row', gap: 12 },
  optionsRow: { flexDirection: 'row', gap: 10 },
  optionChip: {
    flex: 1, height: 44, borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.cardBorder,
    justifyContent: 'center', alignItems: 'center'
  },
  optionChipSelected: { borderColor: Colors.primary, backgroundColor: Colors.primaryGlow },
  optionChipText: { color: Colors.textSecondary, fontSize: FontSize.sm, fontWeight: FontWeight.medium },
  optionChipTextSelected: { color: Colors.primary },
  activityOptions: { gap: 10 },
  activityCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 14, backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.cardBorder
  },
  activityCardSelected: { borderColor: Colors.primary, backgroundColor: Colors.primaryGlow },
  activityEmoji: { fontSize: 24 },
  activityLabel: { fontSize: FontSize.md, fontWeight: FontWeight.medium, color: Colors.textPrimary },
  activityDesc: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  goalsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  goalCard: {
    width: (width - 60) / 2, padding: 16,
    backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    borderWidth: 1, borderColor: Colors.cardBorder,
    alignItems: 'center', gap: 8, position: 'relative'
  },
  goalCardSelected: { borderColor: Colors.primary, backgroundColor: Colors.primaryGlow },
  goalEmoji: { fontSize: 28 },
  goalLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.medium, color: Colors.textSecondary, textAlign: 'center' },
  goalCheck: {
    position: 'absolute', top: 8, right: 8,
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center'
  },
  notifList: { gap: 12 },
  notifCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    padding: 16, backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.cardBorder
  },
  notifCardActive: { borderColor: Colors.cardBorder },
  notifEmoji: { fontSize: 24 },
  notifLabel: { fontSize: FontSize.md, fontWeight: FontWeight.medium, color: Colors.textPrimary },
  notifDesc: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  toggle: {
    width: 48, height: 28, borderRadius: 14,
    backgroundColor: Colors.cardBorder, padding: 2,
    justifyContent: 'center'
  },
  toggleActive: { backgroundColor: Colors.primary },
  toggleThumb: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: Colors.textMuted
  },
  toggleThumbActive: {
    backgroundColor: Colors.white,
    transform: [{ translateX: 20 }]
  },
  footer: { padding: 24 },
  nextBtn: {
    height: 58, borderRadius: BorderRadius.full,
    flexDirection: 'row', justifyContent: 'center',
    alignItems: 'center', gap: 8
  },
  nextBtnText: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.white },
});
