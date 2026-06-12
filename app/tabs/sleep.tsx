import React, { useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Modal
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { format, subDays, parseISO } from 'date-fns';
import { Colors, FontSize, FontWeight, BorderRadius } from '../../constants/theme';
import { useAppStore } from '../../store';

export default function SleepScreen() {
  const { sleepEntries, addSleepEntry } = useAppStore();
  const [showLog, setShowLog] = useState(false);
  const [bedH, setBedH] = useState('23');
  const [bedM, setBedM] = useState('00');
  const [wakeH, setWakeH] = useState('07');
  const [wakeM, setWakeM] = useState('00');
  const [quality, setQuality] = useState<number>(3);

  const recent = sleepEntries.slice(0, 7);
  const avgHours = recent.length
    ? recent.reduce((a, b) => a + b.duration, 0) / recent.length / 60
    : null;
  const lastNight = recent[0];

  const weekData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const date = format(subDays(new Date(), 6 - i), 'yyyy-MM-dd');
      const entry = sleepEntries.find((e) => e.date === date);
      return {
        date,
        label: format(subDays(new Date(), 6 - i), 'EEE'),
        hours: entry ? entry.duration / 60 : 0,
      };
    });
  }, [sleepEntries]);

  const maxHours = Math.max(...weekData.map((d) => d.hours), 8);

  const handleLogSleep = () => {
    const bedDate = new Date();
    bedDate.setHours(parseInt(bedH), parseInt(bedM), 0, 0);
    if (parseInt(bedH) >= parseInt(wakeH)) bedDate.setDate(bedDate.getDate() - 1);

    const wakeDate = new Date();
    wakeDate.setHours(parseInt(wakeH), parseInt(wakeM), 0, 0);

    const duration = Math.round((wakeDate.getTime() - bedDate.getTime()) / 60000);
    if (duration <= 0 || duration > 1440) return;

    addSleepEntry({
      date: format(wakeDate, 'yyyy-MM-dd'),
      bedTime: bedDate.toISOString(),
      wakeTime: wakeDate.toISOString(),
      duration,
      quality: quality as any,
    });
    setShowLog(false);
  };

  const sleepQualityLabel = (q: number) => {
    return ['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'][q] || '';
  };

  return (
    <LinearGradient colors={['#0A0A14', '#0D0920']} style={styles.container}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.pageTitle}>🌙 Sleep</Text>
            <TouchableOpacity style={styles.logBtn} onPress={() => setShowLog(true)} activeOpacity={0.85}>
              <LinearGradient colors={[Colors.primary, '#4a3ab0']} style={styles.logBtnGrad}>
                <Ionicons name="add" size={20} color={Colors.white} />
                <Text style={styles.logBtnText}>Log Sleep</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Stats row */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statEmoji}>😴</Text>
              <Text style={styles.statValue}>
                {lastNight ? `${(lastNight.duration / 60).toFixed(1)}h` : '--'}
              </Text>
              <Text style={styles.statLabel}>Last Night</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statEmoji}>📊</Text>
              <Text style={styles.statValue}>
                {avgHours ? `${avgHours.toFixed(1)}h` : '--'}
              </Text>
              <Text style={styles.statLabel}>Weekly Avg</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statEmoji}>✨</Text>
              <Text style={styles.statValue}>
                {lastNight?.quality ? sleepQualityLabel(lastNight.quality) : '--'}
              </Text>
              <Text style={styles.statLabel}>Quality</Text>
            </View>
          </View>

          {/* Sleep insight */}
          {lastNight && avgHours && (
            <LinearGradient
              colors={['rgba(123,110,246,0.15)', 'rgba(74,58,176,0.1)']}
              style={styles.insightCard}
            >
              <Ionicons name="bulb-outline" size={18} color={Colors.primary} />
              <Text style={styles.insightText}>
                {lastNight.duration / 60 < (avgHours - 0.5)
                  ? `You slept ${(avgHours - lastNight.duration / 60).toFixed(1)}h less than average. Consider an earlier bedtime tonight.`
                  : `You're sleeping close to your average. Consistency is key — keep it up!`}
              </Text>
            </LinearGradient>
          )}

          {/* Weekly Chart */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>This Week</Text>
            <View style={styles.chart}>
              {weekData.map((d, i) => {
                const barH = maxHours > 0 ? (d.hours / maxHours) * 100 : 0;
                const isToday = d.date === format(new Date(), 'yyyy-MM-dd');
                const isGood = d.hours >= 7 && d.hours <= 9;
                return (
                  <View key={d.date} style={styles.chartCol}>
                    <Text style={styles.chartValue}>
                      {d.hours > 0 ? `${d.hours.toFixed(1)}` : ''}
                    </Text>
                    <View style={styles.barTrack}>
                      {d.hours > 0 && (
                        <LinearGradient
                          colors={isGood ? [Colors.accentGreen, '#2d7a56'] : [Colors.primary, Colors.primaryDark]}
                          style={[styles.barFill, { height: `${barH}%` }]}
                        />
                      )}
                      {/* Ideal zone line at 8h */}
                      <View style={[styles.idealLine, { bottom: `${(8 / maxHours) * 100}%` }]} />
                    </View>
                    <Text style={[styles.barLabel, isToday && { color: Colors.primary }]}>
                      {d.label}
                    </Text>
                  </View>
                );
              })}
            </View>
            <Text style={styles.chartLegend}>
              <View style={styles.legendDot} /> Green = 7–9h optimal range
            </Text>
          </View>

          {/* Recent history */}
          {sleepEntries.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Recent Nights</Text>
              <View style={styles.historyList}>
                {sleepEntries.slice(0, 5).map((e) => (
                  <View key={e.id} style={styles.historyItem}>
                    <View>
                      <Text style={styles.historyDate}>
                        {format(parseISO(e.date), 'EEEE, MMM d')}
                      </Text>
                      <Text style={styles.historyTime}>
                        {format(parseISO(e.bedTime), 'h:mm a')} → {format(parseISO(e.wakeTime), 'h:mm a')}
                      </Text>
                    </View>
                    <View style={styles.historyRight}>
                      <Text style={[
                        styles.historyHours,
                        { color: e.duration / 60 >= 7 ? Colors.accentGreen : Colors.accentAmber }
                      ]}>
                        {(e.duration / 60).toFixed(1)}h
                      </Text>
                      {e.quality && (
                        <Text style={styles.historyQuality}>{sleepQualityLabel(e.quality)}</Text>
                      )}
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          <View style={{ height: 100 }} />
        </ScrollView>
      </SafeAreaView>

      {/* Log Sleep Modal */}
      <Modal visible={showLog} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Log Sleep</Text>
              <TouchableOpacity onPress={() => setShowLog(false)}>
                <Ionicons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.timeInputs}>
              <View style={styles.timeInputGroup}>
                <Text style={styles.timeLabel}>Bed time</Text>
                <View style={styles.timeRow}>
                  <TextInput style={styles.timeInput} value={bedH} onChangeText={setBedH}
                    keyboardType="numeric" maxLength={2} placeholder="23" placeholderTextColor={Colors.textMuted} />
                  <Text style={styles.timeSep}>:</Text>
                  <TextInput style={styles.timeInput} value={bedM} onChangeText={setBedM}
                    keyboardType="numeric" maxLength={2} placeholder="00" placeholderTextColor={Colors.textMuted} />
                </View>
              </View>
              <Ionicons name="arrow-forward" size={20} color={Colors.textMuted} />
              <View style={styles.timeInputGroup}>
                <Text style={styles.timeLabel}>Wake time</Text>
                <View style={styles.timeRow}>
                  <TextInput style={styles.timeInput} value={wakeH} onChangeText={setWakeH}
                    keyboardType="numeric" maxLength={2} placeholder="07" placeholderTextColor={Colors.textMuted} />
                  <Text style={styles.timeSep}>:</Text>
                  <TextInput style={styles.timeInput} value={wakeM} onChangeText={setWakeM}
                    keyboardType="numeric" maxLength={2} placeholder="00" placeholderTextColor={Colors.textMuted} />
                </View>
              </View>
            </View>

            {/* Duration preview */}
            {bedH && wakeH && (
              <View style={styles.durationPreview}>
                <Text style={styles.durationText}>
                  ≈ {Math.max(0, (parseInt(wakeH) + (parseInt(wakeH) < parseInt(bedH) ? 24 : 0)) - parseInt(bedH)).toFixed(0)}h {Math.abs(parseInt(wakeM) - parseInt(bedM))}m
                </Text>
              </View>
            )}

            <Text style={styles.qualityLabel}>Sleep Quality</Text>
            <View style={styles.qualityRow}>
              {[1, 2, 3, 4, 5].map((q) => (
                <TouchableOpacity
                  key={q}
                  style={[styles.qualityBtn, quality === q && styles.qualityBtnSelected]}
                  onPress={() => setQuality(q)}
                >
                  <Text style={styles.qualityStar}>{q <= quality ? '★' : '☆'}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.qualityValue}>{sleepQualityLabel(quality)}</Text>

            <TouchableOpacity onPress={handleLogSleep} activeOpacity={0.85}>
              <LinearGradient
                colors={[Colors.primary, Colors.accentCyan]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={styles.logSaveBtn}
              >
                <Text style={styles.logSaveBtnText}>Save Sleep Log</Text>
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
  content: { paddingHorizontal: 20, paddingTop: 16, gap: 24 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pageTitle: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  logBtn: { borderRadius: BorderRadius.full, overflow: 'hidden' },
  logBtnGrad: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 10 },
  logBtnText: { color: Colors.white, fontSize: FontSize.sm, fontWeight: FontWeight.medium },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: {
    flex: 1, backgroundColor: Colors.surface, borderRadius: BorderRadius.xl,
    padding: 16, alignItems: 'center', gap: 4,
    borderWidth: 1, borderColor: Colors.cardBorder
  },
  statEmoji: { fontSize: 24 },
  statValue: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  statLabel: { fontSize: FontSize.xs, color: Colors.textMuted },
  insightCard: {
    flexDirection: 'row', gap: 12, padding: 14,
    borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: 'rgba(123,110,246,0.2)',
    alignItems: 'flex-start'
  },
  insightText: { flex: 1, fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 20 },
  section: {},
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.textPrimary, marginBottom: 14 },
  chart: { flexDirection: 'row', height: 140, gap: 6, alignItems: 'flex-end' },
  chartCol: { flex: 1, alignItems: 'center', gap: 6 },
  chartValue: { fontSize: 9, color: Colors.textMuted },
  barTrack: {
    flex: 1, width: '100%', backgroundColor: Colors.surface,
    borderRadius: 6, overflow: 'hidden', justifyContent: 'flex-end', position: 'relative'
  },
  barFill: { width: '100%', borderRadius: 6, minHeight: 4 },
  idealLine: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: 'rgba(255,255,255,0.15)' },
  barLabel: { fontSize: FontSize.xs, color: Colors.textMuted },
  chartLegend: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 8 },
  legendDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.accentGreen },
  historyList: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    borderWidth: 1, borderColor: Colors.cardBorder, overflow: 'hidden'
  },
  historyItem: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: Colors.cardBorder
  },
  historyDate: { fontSize: FontSize.sm, fontWeight: FontWeight.medium, color: Colors.textPrimary },
  historyTime: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  historyRight: { alignItems: 'flex-end' },
  historyHours: { fontSize: FontSize.lg, fontWeight: FontWeight.bold },
  historyQuality: { fontSize: FontSize.xs, color: Colors.textMuted },
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: Colors.surfaceElevated, borderTopLeftRadius: 24,
    borderTopRightRadius: 24, padding: 24, gap: 16,
    borderTopWidth: 1, borderColor: Colors.cardBorder
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  timeInputs: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20 },
  timeInputGroup: { alignItems: 'center', gap: 8 },
  timeLabel: { fontSize: FontSize.sm, color: Colors.textSecondary },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  timeInput: {
    width: 52, height: 52, backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.cardBorder,
    textAlign: 'center', color: Colors.textPrimary, fontSize: FontSize.xl, fontWeight: FontWeight.bold
  },
  timeSep: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  durationPreview: {
    backgroundColor: Colors.primaryGlow, borderRadius: BorderRadius.md,
    padding: 10, alignItems: 'center'
  },
  durationText: { color: Colors.primary, fontSize: FontSize.md, fontWeight: FontWeight.medium },
  qualityLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.medium, color: Colors.textSecondary },
  qualityRow: { flexDirection: 'row', gap: 12, justifyContent: 'center' },
  qualityBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.surface, justifyContent: 'center', alignItems: 'center'
  },
  qualityBtnSelected: { backgroundColor: Colors.primaryGlow },
  qualityStar: { fontSize: 22, color: Colors.accentAmber },
  qualityValue: { textAlign: 'center', color: Colors.primary, fontWeight: FontWeight.medium, fontSize: FontSize.sm },
  logSaveBtn: { height: 54, borderRadius: BorderRadius.full, justifyContent: 'center', alignItems: 'center' },
  logSaveBtnText: { color: Colors.white, fontSize: FontSize.md, fontWeight: FontWeight.semibold },
});
