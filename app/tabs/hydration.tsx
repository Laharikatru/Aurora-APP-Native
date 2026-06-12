import React, { useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Animated, Dimensions, Modal
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { format, subDays } from 'date-fns';
import { Colors, FontSize, FontWeight, BorderRadius } from '../../constants/theme';
import { useAppStore } from '../../store';

const { width } = Dimensions.get('window');

const QUICK_AMOUNTS = [150, 250, 350, 500];

export default function HydrationScreen() {
  const { hydrationDays, hydrationGoal, addHydrationEntry, setHydrationGoal } = useAppStore();
  const [customAmount, setCustomAmount] = useState('');
  const [showCustom, setShowCustom] = useState(false);

  const today = format(new Date(), 'yyyy-MM-dd');

  const todayData = useMemo(() => {
    const day = hydrationDays.find((d) => d.date === today);
    return { total: day?.total || 0, entries: day?.entries || [] };
  }, [hydrationDays, today]);

  const weekData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const date = format(subDays(new Date(), 6 - i), 'yyyy-MM-dd');
      const day = hydrationDays.find((d) => d.date === date);
      return { date, total: day?.total || 0, label: format(subDays(new Date(), 6 - i), 'EEE') };
    });
  }, [hydrationDays]);

  const fillPct = Math.min(todayData.total / hydrationGoal, 1);

  const handleAdd = (amount: number) => {
    addHydrationEntry(amount);
  };

  const handleCustomAdd = () => {
    const val = parseInt(customAmount);
    if (val > 0) {
      addHydrationEntry(val);
      setCustomAmount('');
      setShowCustom(false);
    }
  };

  const maxWeek = Math.max(...weekData.map((d) => d.total), hydrationGoal);

  return (
    <LinearGradient colors={['#0A0A14', '#0D1A2A']} style={styles.container}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <Text style={styles.pageTitle}>💧 Hydration</Text>

          {/* Virtual Bottle */}
          <View style={styles.bottleSection}>
            <View style={styles.bottleContainer}>
              {/* Bottle shape */}
              <View style={styles.bottle}>
                <View style={styles.bottleNeck} />
                <View style={styles.bottleBody}>
                  {/* Water fill */}
                  <View style={[styles.waterFill, { height: `${fillPct * 100}%` }]}>
                    <LinearGradient
                      colors={[Colors.accentCyan, '#1a8fa0']}
                      style={StyleSheet.absoluteFill}
                    />
                    {/* Animated waves */}
                    <View style={styles.waveSurface} />
                  </View>
                  {/* Goal markers */}
                  {[0.25, 0.5, 0.75].map((mark) => (
                    <View key={mark} style={[styles.marker, { bottom: `${mark * 100}%` }]}>
                      <Text style={styles.markerText}>{Math.round(hydrationGoal * mark)}ml</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>

            <View style={styles.bottleStats}>
              <Text style={styles.bottleMain}>
                {todayData.total}<Text style={styles.bottleUnit}>ml</Text>
              </Text>
              <Text style={styles.bottleSub}>of {hydrationGoal}ml goal</Text>
              <View style={[
                styles.statusBadge,
                { backgroundColor: fillPct >= 1 ? Colors.accentGreenGlow : Colors.accentCyanGlow }
              ]}>
                <Text style={[styles.statusText, { color: fillPct >= 1 ? Colors.accentGreen : Colors.accentCyan }]}>
                  {fillPct >= 1 ? '🎉 Goal reached!' : `${Math.round(fillPct * 100)}% complete`}
                </Text>
              </View>
            </View>
          </View>

          {/* Quick Add */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quick Add</Text>
            <View style={styles.quickRow}>
              {QUICK_AMOUNTS.map((amt) => (
                <TouchableOpacity
                  key={amt}
                  style={styles.quickBtn}
                  onPress={() => handleAdd(amt)}
                  activeOpacity={0.7}
                >
                  <LinearGradient
                    colors={[Colors.accentCyanGlow, Colors.surface]}
                    style={styles.quickBtnGrad}
                  >
                    <Text style={styles.quickBtnAmt}>{amt}</Text>
                    <Text style={styles.quickBtnUnit}>ml</Text>
                  </LinearGradient>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={styles.customBtn}
              onPress={() => setShowCustom(true)}
            >
              <Ionicons name="add-circle-outline" size={18} color={Colors.primary} />
              <Text style={styles.customBtnText}>Custom amount</Text>
            </TouchableOpacity>
          </View>

          {/* Weekly Chart */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>This Week</Text>
            <View style={styles.chart}>
              {weekData.map((d, i) => {
                const barH = maxWeek > 0 ? (d.total / maxWeek) * 100 : 0;
                const isToday = d.date === today;
                return (
                  <View key={d.date} style={styles.chartBar}>
                    <View style={styles.barTrack}>
                      <View style={[
                        styles.barFill,
                        { height: `${barH}%`, backgroundColor: isToday ? Colors.accentCyan : Colors.primary }
                      ]} />
                    </View>
                    <Text style={[styles.barLabel, isToday && { color: Colors.accentCyan }]}>
                      {d.label}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Today's log */}
          {todayData.entries.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Today's Log</Text>
              <View style={styles.logList}>
                {todayData.entries.slice().reverse().map((e) => (
                  <View key={e.id} style={styles.logItem}>
                    <View style={styles.logDot} />
                    <Text style={styles.logAmt}>+{e.amount}ml</Text>
                    <Text style={styles.logTime}>
                      {format(new Date(e.timestamp), 'h:mm a')}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          <View style={{ height: 100 }} />
        </ScrollView>
      </SafeAreaView>

      {/* Custom amount modal */}
      <Modal visible={showCustom} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Custom Amount</Text>
            <TextInput
              style={styles.modalInput}
              value={customAmount}
              onChangeText={setCustomAmount}
              placeholder="Enter ml..."
              placeholderTextColor={Colors.textMuted}
              keyboardType="numeric"
              autoFocus
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setShowCustom(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleCustomAdd} activeOpacity={0.85}>
                <LinearGradient
                  colors={[Colors.accentCyan, Colors.primary]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.modalConfirm}
                >
                  <Text style={styles.modalConfirmText}>Add</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 16, gap: 24 },
  pageTitle: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  bottleSection: { flexDirection: 'row', gap: 24, alignItems: 'center' },
  bottleContainer: { alignItems: 'center' },
  bottle: { alignItems: 'center' },
  bottleNeck: {
    width: 40, height: 30, backgroundColor: Colors.surface,
    borderTopLeftRadius: 8, borderTopRightRadius: 8,
    borderWidth: 2, borderColor: Colors.cardBorder
  },
  bottleBody: {
    width: 100, height: 200, backgroundColor: Colors.surface,
    borderRadius: 16, borderWidth: 2, borderColor: Colors.cardBorder,
    overflow: 'hidden', position: 'relative', justifyContent: 'flex-end'
  },
  waterFill: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    overflow: 'hidden'
  },
  waveSurface: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 6,
    backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 3
  },
  marker: {
    position: 'absolute', left: 4, right: 4,
    borderTopWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    paddingTop: 2
  },
  markerText: { fontSize: 9, color: Colors.textMuted },
  bottleStats: { flex: 1, gap: 8 },
  bottleMain: { fontSize: 42, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  bottleUnit: { fontSize: FontSize.xl },
  bottleSub: { fontSize: FontSize.sm, color: Colors.textMuted },
  statusBadge: { borderRadius: BorderRadius.full, paddingHorizontal: 12, paddingVertical: 6, alignSelf: 'flex-start' },
  statusText: { fontSize: FontSize.sm, fontWeight: FontWeight.medium },
  section: {},
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.textPrimary, marginBottom: 14 },
  quickRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  quickBtn: { flex: 1, height: 76, borderRadius: BorderRadius.lg, overflow: 'hidden' },
  quickBtnGrad: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: Colors.cardBorder, borderRadius: BorderRadius.lg
  },
  quickBtnAmt: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.accentCyan },
  quickBtnUnit: { fontSize: FontSize.xs, color: Colors.textMuted },
  customBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, height: 48, borderRadius: BorderRadius.md,
    borderWidth: 1, borderColor: Colors.cardBorder, borderStyle: 'dashed'
  },
  customBtnText: { color: Colors.primary, fontSize: FontSize.sm },
  chart: { flexDirection: 'row', height: 120, gap: 6 },
  chartBar: { flex: 1, alignItems: 'center', gap: 8 },
  barTrack: {
    flex: 1, width: '100%', backgroundColor: Colors.surface,
    borderRadius: 6, overflow: 'hidden', justifyContent: 'flex-end'
  },
  barFill: { width: '100%', borderRadius: 6, minHeight: 4 },
  barLabel: { fontSize: FontSize.xs, color: Colors.textMuted },
  logList: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    borderWidth: 1, borderColor: Colors.cardBorder, overflow: 'hidden'
  },
  logItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: Colors.cardBorder
  },
  logDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.accentCyan },
  logAmt: { flex: 1, fontSize: FontSize.md, fontWeight: FontWeight.medium, color: Colors.textPrimary },
  logTime: { fontSize: FontSize.sm, color: Colors.textMuted },
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: Colors.surfaceElevated, borderTopLeftRadius: 24,
    borderTopRightRadius: 24, padding: 28, gap: 16,
    borderTopWidth: 1, borderColor: Colors.cardBorder
  },
  modalTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  modalInput: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    borderWidth: 1, borderColor: Colors.cardBorder,
    height: 54, paddingHorizontal: 16,
    color: Colors.textPrimary, fontSize: FontSize.lg
  },
  modalBtns: { flexDirection: 'row', gap: 12 },
  modalCancel: {
    flex: 1, height: 52, justifyContent: 'center',
    alignItems: 'center', borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.cardBorder
  },
  modalCancelText: { color: Colors.textSecondary, fontSize: FontSize.md },
  modalConfirm: { flex: 1, height: 52, borderRadius: BorderRadius.md, justifyContent: 'center', alignItems: 'center' },
  modalConfirmText: { color: Colors.white, fontSize: FontSize.md, fontWeight: FontWeight.semibold },
});
