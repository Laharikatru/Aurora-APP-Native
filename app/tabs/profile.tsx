import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, Switch
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight, BorderRadius } from '../../constants/theme';
import { useAppStore } from '../../store';

export default function ProfileScreen() {
  const { user, setUser, setAuthenticated } = useAppStore();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [age, setAge] = useState(user?.age?.toString() || '');
  const [height, setHeight] = useState(user?.height?.toString() || '');
  const [weight, setWeight] = useState(user?.weight?.toString() || '');

  const handleSave = () => {
    if (user) {
      setUser({
        ...user,
        name: name.trim() || user.name,
        age: parseInt(age) || user.age,
        height: parseInt(height) || user.height,
        weight: parseInt(weight) || user.weight,
      });
    }
    setEditing(false);
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out', style: 'destructive',
        onPress: () => {
          setUser(null);
          setAuthenticated(false);
          router.replace('/auth/login');
        }
      }
    ]);
  };

  const notif = user?.notifications;
  const toggleNotif = (key: keyof typeof notif) => {
    if (user && notif) {
      setUser({ ...user, notifications: { ...notif, [key]: !notif[key] } });
    }
  };

  const goalLabels: Record<string, string> = {
    improve_hydration: '💧 Improve Hydration',
    sleep_better: '🌙 Sleep Better',
    build_habits: '✅ Build Better Habits',
    eat_healthier: '🥗 Eat Healthier',
    improve_energy: '⚡ Improve Energy',
    improve_consistency: '🔥 Improve Consistency',
  };

  const activityLabels: Record<string, string> = {
    sedentary: 'Sedentary',
    lightly_active: 'Lightly Active',
    moderately_active: 'Moderately Active',
    very_active: 'Very Active',
  };

  return (
    <LinearGradient colors={['#0A0A14', '#0A0A14']} style={styles.container}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.pageTitle}>Profile</Text>
            <TouchableOpacity
              style={styles.editBtn}
              onPress={() => editing ? handleSave() : setEditing(true)}
            >
              <Text style={styles.editBtnText}>{editing ? 'Save' : 'Edit'}</Text>
            </TouchableOpacity>
          </View>

          {/* Avatar + name */}
          <View style={styles.avatarSection}>
            <LinearGradient
              colors={[Colors.primary, Colors.accentCyan]}
              style={styles.avatar}
            >
              <Text style={styles.avatarInitial}>
                {(user?.name || 'U')[0].toUpperCase()}
              </Text>
            </LinearGradient>
            {editing ? (
              <TextInput
                style={styles.nameInput}
                value={name}
                onChangeText={setName}
                placeholder="Your name"
                placeholderTextColor={Colors.textMuted}
              />
            ) : (
              <Text style={styles.userName}>{user?.name || 'User'}</Text>
            )}
            <Text style={styles.userEmail}>{user?.email}</Text>
          </View>

          {/* Personal Info */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Personal Info</Text>
            <View style={styles.infoCard}>
              {[
                { label: 'Age', value: age, setter: setAge, unit: 'years', key: 'age' },
                { label: 'Height', value: height, setter: setHeight, unit: 'cm', key: 'height' },
                { label: 'Weight', value: weight, setter: setWeight, unit: 'kg', key: 'weight' },
              ].map((field, i, arr) => (
                <View key={field.label} style={[styles.infoRow, i < arr.length - 1 && styles.infoRowBorder]}>
                  <Text style={styles.infoLabel}>{field.label}</Text>
                  {editing ? (
                    <TextInput
                      style={styles.infoInput}
                      value={field.value}
                      onChangeText={field.setter}
                      keyboardType="numeric"
                      placeholder="--"
                      placeholderTextColor={Colors.textMuted}
                    />
                  ) : (
                    <Text style={styles.infoValue}>
                      {field.value ? `${field.value} ${field.unit}` : '--'}
                    </Text>
                  )}
                </View>
              ))}
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Gender</Text>
                <Text style={styles.infoValue} >
                  {user?.gender ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1) : '--'}
                </Text>
              </View>
              <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
                <Text style={styles.infoLabel}>Activity Level</Text>
                <Text style={styles.infoValue}>
                  {user?.activityLevel ? activityLabels[user.activityLevel] : '--'}
                </Text>
              </View>
            </View>
          </View>

          {/* Goals */}
          {user?.goals && user.goals.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Health Goals</Text>
              <View style={styles.goalsWrap}>
                {user.goals.map((g) => (
                  <View key={g} style={styles.goalChip}>
                    <Text style={styles.goalChipText}>{goalLabels[g] || g}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Notifications */}
          {notif && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Notifications</Text>
              <View style={styles.infoCard}>
                {[
                  { label: '💧 Hydration Reminders', key: 'hydration' },
                  { label: '🌙 Sleep Reminders', key: 'sleep' },
                  { label: '✅ Habit Reminders', key: 'habits' },
                  { label: '✨ Daily Insights', key: 'dailyInsights' },
                ].map((item, i, arr) => (
                  <View key={item.key} style={[styles.infoRow, i < arr.length - 1 && styles.infoRowBorder]}>
                    <Text style={styles.infoLabel}>{item.label}</Text>
                    <Switch
                      value={notif[item.key as keyof typeof notif] as boolean}
                      onValueChange={() => toggleNotif(item.key as any)}
                      trackColor={{ false: Colors.cardBorder, true: Colors.primaryGlow }}
                      thumbColor={notif[item.key as keyof typeof notif] ? Colors.primary : Colors.textMuted}
                    />
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* About Aurora */}
          <View style={styles.section}>
            <View style={styles.aboutCard}>
              <LinearGradient
                colors={[Colors.primaryGlow, Colors.accentCyanGlow]}
                style={styles.aboutGrad}
              />
              <Text style={styles.aboutTitle}>Aurora</Text>
              <Text style={styles.aboutVersion}>v1.0.0 · Your Health Companion</Text>
              <Text style={styles.aboutDesc}>
                Aurora helps you understand yourself better every day through intelligent health tracking and personalized insights.
              </Text>
            </View>
          </View>

          {/* Sign out */}
          <TouchableOpacity style={styles.signOutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color={Colors.error} />
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>

          <View style={{ height: 100 }} />
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 16, gap: 24 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pageTitle: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  editBtn: {
    paddingHorizontal: 16, paddingVertical: 8,
    backgroundColor: Colors.primaryGlow, borderRadius: BorderRadius.full
  },
  editBtnText: { color: Colors.primary, fontWeight: FontWeight.semibold, fontSize: FontSize.sm },
  avatarSection: { alignItems: 'center', gap: 8, paddingVertical: 8 },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    justifyContent: 'center', alignItems: 'center'
  },
  avatarInitial: { fontSize: 36, fontWeight: FontWeight.bold, color: Colors.white },
  userName: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  userEmail: { fontSize: FontSize.sm, color: Colors.textMuted },
  nameInput: {
    fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary,
    borderBottomWidth: 1, borderColor: Colors.primary, paddingHorizontal: 8, paddingVertical: 4,
    textAlign: 'center', minWidth: 150
  },
  section: {},
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.textPrimary, marginBottom: 12 },
  infoCard: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.xl,
    borderWidth: 1, borderColor: Colors.cardBorder, overflow: 'hidden'
  },
  infoRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 14
  },
  infoRowBorder: { borderBottomWidth: 1, borderBottomColor: Colors.cardBorder },
  infoLabel: { fontSize: FontSize.md, color: Colors.textSecondary },
  infoValue: { fontSize: FontSize.md, fontWeight: FontWeight.medium, color: Colors.textPrimary },
  infoInput: {
    fontSize: FontSize.md, color: Colors.primary, fontWeight: FontWeight.medium,
    textAlign: 'right', minWidth: 80
  },
  goalsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  goalChip: {
    backgroundColor: Colors.primaryGlow, borderRadius: BorderRadius.full,
    paddingHorizontal: 12, paddingVertical: 7,
    borderWidth: 1, borderColor: 'rgba(123,110,246,0.3)'
  },
  goalChipText: { fontSize: FontSize.sm, color: Colors.primaryLight },
  aboutCard: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.xl,
    padding: 20, borderWidth: 1, borderColor: Colors.cardBorder,
    gap: 6, overflow: 'hidden'
  },
  aboutGrad: { ...StyleSheet.absoluteFillObject, opacity: 0.4 },
  aboutTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  aboutVersion: { fontSize: FontSize.xs, color: Colors.textMuted },
  aboutDesc: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 20, marginTop: 4 },
  signOutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, height: 54, borderRadius: BorderRadius.xl,
    backgroundColor: 'rgba(255,107,107,0.1)',
    borderWidth: 1, borderColor: 'rgba(255,107,107,0.2)'
  },
  signOutText: { color: Colors.error, fontSize: FontSize.md, fontWeight: FontWeight.medium },
});
