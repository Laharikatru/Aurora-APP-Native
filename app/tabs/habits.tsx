import React, { useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Modal, FlatList
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { Colors, FontSize, FontWeight, BorderRadius } from '../../constants/theme';
import { useAppStore } from '../../store';
import { Habit } from '../../types';

const PRESET_HABITS = [
  { name: 'Morning Meditation', icon: '🧘', color: Colors.primary },
  { name: 'Reading', icon: '📚', color: Colors.accentAmber },
  { name: 'Walking', icon: '🚶', color: Colors.accentGreen },
  { name: 'Stretching', icon: '🤸', color: Colors.accentCyan },
  { name: 'Journaling', icon: '✍️', color: Colors.accentRose },
  { name: 'Supplements', icon: '💊', color: Colors.primaryLight },
  { name: 'Cold Shower', icon: '🚿', color: Colors.accentCyan },
  { name: 'Early Bedtime', icon: '🌙', color: Colors.primary },
];

const EMOJI_OPTIONS = ['🧘', '📚', '🚶', '🤸', '✍️', '💊', '🚿', '🌙', '💪', '🏃', '🥗', '🧠', '🎯', '⚡', '🌅', '🎵'];
const COLOR_OPTIONS = [Colors.primary, Colors.accentCyan, Colors.accentAmber, Colors.accentRose, Colors.accentGreen, Colors.primaryLight];

export default function HabitsScreen() {
  const { habits, addHabit, completeHabit, skipHabit, deleteHabit } = useAppStore();
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newIcon, setNewIcon] = useState('🎯');
  const [newColor, setNewColor] = useState(Colors.primary);
  const [newTime, setNewTime] = useState<'morning' | 'afternoon' | 'evening' | 'anytime'>('anytime');

  const today = format(new Date(), 'yyyy-MM-dd');

  const activeHabits = useMemo(() => habits.filter((h) => h.isActive), [habits]);

  const getHabitStatus = (habit: Habit) => {
    const comp = habit.completions.find((c) => c.date === today);
    if (!comp) return 'pending';
    if (comp.skipped) return 'skipped';
    return 'done';
  };

  const todayCompleted = activeHabits.filter((h) => getHabitStatus(h) === 'done').length;

  const handleAddHabit = () => {
    if (!newName.trim()) return;
    addHabit({
      name: newName.trim(),
      icon: newIcon,
      color: newColor,
      frequency: 'daily',
      timeOfDay: newTime,
      isActive: true,
    });
    setNewName('');
    setNewIcon('🎯');
    setNewColor(Colors.primary);
    setNewTime('anytime');
    setShowAdd(false);
  };

  const handlePreset = (preset: typeof PRESET_HABITS[0]) => {
    addHabit({
      name: preset.name,
      icon: preset.icon,
      color: preset.color,
      frequency: 'daily',
      timeOfDay: 'anytime',
      isActive: true,
    });
  };

  const timeGroups = ['morning', 'afternoon', 'evening', 'anytime'];

  return (
    <LinearGradient colors={['#0A0A14', '#0A0A14']} style={styles.container}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.pageTitle}>✅ Habits</Text>
              <Text style={styles.pageSubtitle}>
                {todayCompleted}/{activeHabits.length} done today
              </Text>
            </View>
            <TouchableOpacity style={styles.addBtn} onPress={() => setShowAdd(true)}>
              <LinearGradient colors={[Colors.primary, Colors.accentCyan]} style={styles.addBtnGrad}>
                <Ionicons name="add" size={24} color={Colors.white} />
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Progress */}
          {activeHabits.length > 0 && (
            <View style={styles.progressCard}>
              <View style={styles.progressRow}>
                <Text style={styles.progressPct}>
                  {Math.round(todayCompleted / activeHabits.length * 100)}%
                </Text>
                <Text style={styles.progressSub}>complete</Text>
              </View>
              <View style={styles.progressBar}>
                <View style={[
                  styles.progressFill,
                  { width: `${todayCompleted / activeHabits.length * 100}%` }
                ]} />
              </View>
            </View>
          )}

          {/* Habits grouped by time */}
          {activeHabits.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>🌱</Text>
              <Text style={styles.emptyTitle}>No habits yet</Text>
              <Text style={styles.emptySub}>Add your first habit to start building consistency</Text>
              <TouchableOpacity onPress={() => setShowAdd(true)} activeOpacity={0.85}>
                <LinearGradient
                  colors={[Colors.primary, Colors.accentCyan]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.emptyBtn}
                >
                  <Text style={styles.emptyBtnText}>Add First Habit</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.habitsList}>
              {activeHabits.map((habit) => {
                const status = getHabitStatus(habit);
                return (
                  <View key={habit.id} style={[styles.habitCard, status === 'done' && styles.habitCardDone]}>
                    <View style={[styles.habitIcon, { backgroundColor: `${habit.color}22` }]}>
                      <Text style={styles.habitEmoji}>{habit.icon}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.habitName, status === 'done' && styles.habitNameDone]}>
                        {habit.name}
                      </Text>
                      <View style={styles.habitMeta}>
                        {habit.streak > 0 && (
                          <View style={styles.streakBadge}>
                            <Text style={styles.streakText}>🔥 {habit.streak}d</Text>
                          </View>
                        )}
                        <Text style={styles.habitTime}>{habit.timeOfDay}</Text>
                      </View>
                    </View>
                    <View style={styles.habitActions}>
                      {status === 'pending' && (
                        <>
                          <TouchableOpacity
                            style={styles.skipBtn}
                            onPress={() => skipHabit(habit.id)}
                          >
                            <Text style={styles.skipBtnText}>Skip</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={[styles.doneBtn, { backgroundColor: habit.color }]}
                            onPress={() => completeHabit(habit.id)}
                          >
                            <Ionicons name="checkmark" size={18} color={Colors.white} />
                          </TouchableOpacity>
                        </>
                      )}
                      {status === 'done' && (
                        <View style={[styles.doneBtn, { backgroundColor: Colors.accentGreen }]}>
                          <Ionicons name="checkmark" size={18} color={Colors.white} />
                        </View>
                      )}
                      {status === 'skipped' && (
                        <View style={[styles.doneBtn, { backgroundColor: Colors.cardBorder }]}>
                          <Ionicons name="remove" size={18} color={Colors.textMuted} />
                        </View>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          )}

          {/* Suggested presets */}
          {activeHabits.length === 0 && (
            <View>
              <Text style={styles.sectionTitle}>Suggested Habits</Text>
              <View style={styles.presetsGrid}>
                {PRESET_HABITS.map((p) => (
                  <TouchableOpacity
                    key={p.name}
                    style={styles.presetCard}
                    onPress={() => handlePreset(p)}
                  >
                    <Text style={styles.presetEmoji}>{p.icon}</Text>
                    <Text style={styles.presetName}>{p.name}</Text>
                    <Ionicons name="add-circle" size={18} color={Colors.primary} />
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          <View style={{ height: 100 }} />
        </ScrollView>
      </SafeAreaView>

      {/* Add Habit Modal */}
      <Modal visible={showAdd} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Habit</Text>
              <TouchableOpacity onPress={() => setShowAdd(false)}>
                <Ionicons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.modalInput}
              value={newName}
              onChangeText={setNewName}
              placeholder="Habit name..."
              placeholderTextColor={Colors.textMuted}
              autoFocus
            />

            <Text style={styles.modalLabel}>Icon</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              <View style={styles.emojiRow}>
                {EMOJI_OPTIONS.map((e) => (
                  <TouchableOpacity
                    key={e}
                    style={[styles.emojiOpt, newIcon === e && styles.emojiOptSelected]}
                    onPress={() => setNewIcon(e)}
                  >
                    <Text style={{ fontSize: 24 }}>{e}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <Text style={styles.modalLabel}>Color</Text>
            <View style={styles.colorRow}>
              {COLOR_OPTIONS.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.colorOpt, { backgroundColor: c }, newColor === c && styles.colorOptSelected]}
                  onPress={() => setNewColor(c)}
                >
                  {newColor === c && <Ionicons name="checkmark" size={14} color={Colors.white} />}
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.modalLabel}>Time of Day</Text>
            <View style={styles.timeRow}>
              {(['morning', 'afternoon', 'evening', 'anytime'] as const).map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[styles.timeChip, newTime === t && styles.timeChipSelected]}
                  onPress={() => setNewTime(t)}
                >
                  <Text style={[styles.timeChipText, newTime === t && { color: Colors.primary }]}>
                    {t}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity onPress={handleAddHabit} activeOpacity={0.85}>
              <LinearGradient
                colors={[Colors.primary, Colors.accentCyan]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={styles.createBtn}
              >
                <Text style={styles.createBtnText}>Create Habit</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 16, gap: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pageTitle: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  pageSubtitle: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  addBtn: { width: 48, height: 48, borderRadius: 24, overflow: 'hidden' },
  addBtnGrad: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  progressCard: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.xl,
    padding: 16, borderWidth: 1, borderColor: Colors.cardBorder, gap: 10
  },
  progressRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  progressPct: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.primary },
  progressSub: { fontSize: FontSize.sm, color: Colors.textSecondary },
  progressBar: { height: 6, backgroundColor: Colors.cardBorder, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 3 },
  emptyState: { alignItems: 'center', paddingVertical: 40, gap: 12 },
  emptyEmoji: { fontSize: 56 },
  emptyTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  emptySub: { fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'center' },
  emptyBtn: { paddingHorizontal: 32, paddingVertical: 16, borderRadius: BorderRadius.full, marginTop: 8 },
  emptyBtnText: { color: Colors.white, fontWeight: FontWeight.semibold, fontSize: FontSize.md },
  habitsList: { gap: 10 },
  habitCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    padding: 14, borderWidth: 1, borderColor: Colors.cardBorder
  },
  habitCardDone: { opacity: 0.7 },
  habitIcon: { width: 46, height: 46, borderRadius: 23, justifyContent: 'center', alignItems: 'center' },
  habitEmoji: { fontSize: 22 },
  habitName: { fontSize: FontSize.md, fontWeight: FontWeight.medium, color: Colors.textPrimary },
  habitNameDone: { textDecorationLine: 'line-through', color: Colors.textMuted },
  habitMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  streakBadge: { backgroundColor: Colors.accentAmberGlow, borderRadius: BorderRadius.full, paddingHorizontal: 8, paddingVertical: 2 },
  streakText: { fontSize: FontSize.xs, color: Colors.accentAmber },
  habitTime: { fontSize: FontSize.xs, color: Colors.textMuted, textTransform: 'capitalize' },
  habitActions: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  skipBtn: {
    paddingHorizontal: 10, paddingVertical: 6,
    borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.cardBorder
  },
  skipBtnText: { fontSize: FontSize.xs, color: Colors.textMuted },
  doneBtn: {
    width: 36, height: 36, borderRadius: 18,
    justifyContent: 'center', alignItems: 'center'
  },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.textPrimary, marginBottom: 12 },
  presetsGrid: { gap: 10 },
  presetCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    padding: 14, borderWidth: 1, borderColor: Colors.cardBorder
  },
  presetEmoji: { fontSize: 24 },
  presetName: { flex: 1, fontSize: FontSize.md, color: Colors.textPrimary },
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: Colors.surfaceElevated, borderTopLeftRadius: 24,
    borderTopRightRadius: 24, padding: 24, gap: 16,
    borderTopWidth: 1, borderColor: Colors.cardBorder
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  modalInput: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    borderWidth: 1, borderColor: Colors.cardBorder,
    height: 52, paddingHorizontal: 16, color: Colors.textPrimary, fontSize: FontSize.md
  },
  modalLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.medium, color: Colors.textSecondary },
  emojiRow: { flexDirection: 'row', gap: 8 },
  emojiOpt: {
    width: 48, height: 48, borderRadius: 12,
    backgroundColor: Colors.surface, justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: Colors.cardBorder
  },
  emojiOptSelected: { borderColor: Colors.primary, backgroundColor: Colors.primaryGlow },
  colorRow: { flexDirection: 'row', gap: 10 },
  colorOpt: {
    width: 36, height: 36, borderRadius: 18,
    justifyContent: 'center', alignItems: 'center'
  },
  colorOptSelected: { borderWidth: 3, borderColor: Colors.white },
  timeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  timeChip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.cardBorder
  },
  timeChipSelected: { borderColor: Colors.primary, backgroundColor: Colors.primaryGlow },
  timeChipText: { fontSize: FontSize.sm, color: Colors.textSecondary, textTransform: 'capitalize' },
  createBtn: { height: 54, borderRadius: BorderRadius.full, justifyContent: 'center', alignItems: 'center' },
  createBtnText: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.white },
});
