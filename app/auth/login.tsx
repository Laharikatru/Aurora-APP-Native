import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, ScrollView, Alert
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '../../constants/theme';
import { useAppStore } from '../../store';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { setUser, setAuthenticated, hasCompletedOnboarding } = useAppStore();

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing fields', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    // Simulate auth - replace with real auth
    setTimeout(() => {
      setLoading(false);
      // Mock user for demo
      setUser({
        id: 'user_1',
        name: email.split('@')[0],
        email,
        createdAt: new Date().toISOString(),
      });
      setAuthenticated(true);
      if (hasCompletedOnboarding) {
        router.replace('/tabs');
      } else {
        router.replace('/onboarding');
      }
    }, 1000);
  };

  const handleGoogleLogin = () => {
    setUser({
      id: 'user_google_1',
      name: 'Alex',
      email: 'alex@gmail.com',
      createdAt: new Date().toISOString(),
    });
    setAuthenticated(true);
    if (hasCompletedOnboarding) router.replace('/tabs');
    else router.replace('/onboarding');
  };

  return (
    <LinearGradient colors={['#0A0A14', '#0D0D20']} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color={Colors.textSecondary} />
            </TouchableOpacity>

            <View style={styles.header}>
              <Text style={styles.brand}>Aurora</Text>
              <Text style={styles.title}>Welcome back</Text>
              <Text style={styles.subtitle}>Sign in to continue your health journey</Text>
            </View>

            <View style={styles.form}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="mail-outline" size={20} color={Colors.textMuted} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="you@example.com"
                    placeholderTextColor={Colors.textMuted}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Password</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="lock-closed-outline" size={20} color={Colors.textMuted} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="••••••••"
                    placeholderTextColor={Colors.textMuted}
                    secureTextEntry={!showPassword}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                    <Ionicons
                      name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                      size={20}
                      color={Colors.textMuted}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity onPress={handleLogin} disabled={loading} activeOpacity={0.85}>
                <LinearGradient
                  colors={[Colors.primary, Colors.accentCyan]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={[styles.loginBtn, loading && { opacity: 0.7 }]}
                >
                  <Text style={styles.loginBtnText}>{loading ? 'Signing in...' : 'Sign In'}</Text>
                </LinearGradient>
              </TouchableOpacity>

              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or</Text>
                <View style={styles.dividerLine} />
              </View>

              <TouchableOpacity style={styles.socialBtn} onPress={handleGoogleLogin}>
                <Text style={styles.googleIcon}>G</Text>
                <Text style={styles.socialBtnText}>Continue with Google</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.socialBtn}>
                <Ionicons name="logo-apple" size={20} color={Colors.textPrimary} />
                <Text style={styles.socialBtnText}>Continue with Apple</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.signupLink} onPress={() => router.push('/auth/signup')}>
              <Text style={styles.signupLinkText}>
                Don't have an account? <Text style={{ color: Colors.primary }}>Sign up</Text>
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  keyboardView: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 40 },
  backBtn: { marginTop: 8, marginBottom: 16, width: 40, height: 40, justifyContent: 'center' },
  header: { marginBottom: 40 },
  brand: {
    fontSize: 22, fontWeight: FontWeight.bold,
    color: Colors.primary, marginBottom: 16
  },
  title: {
    fontSize: FontSize.xxxl, fontWeight: FontWeight.bold,
    color: Colors.textPrimary, marginBottom: 8
  },
  subtitle: { fontSize: FontSize.md, color: Colors.textSecondary, lineHeight: 22 },
  form: { gap: 16 },
  inputGroup: { gap: 8 },
  label: { fontSize: FontSize.sm, fontWeight: FontWeight.medium, color: Colors.textSecondary },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    borderWidth: 1, borderColor: Colors.cardBorder, paddingHorizontal: 14, height: 54
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, color: Colors.textPrimary, fontSize: FontSize.md },
  eyeBtn: { padding: 4 },
  loginBtn: {
    height: 58, borderRadius: BorderRadius.full,
    justifyContent: 'center', alignItems: 'center', marginTop: 8
  },
  loginBtnText: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.white },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 16, marginVertical: 8 },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.cardBorder },
  dividerText: { color: Colors.textMuted, fontSize: FontSize.sm },
  socialBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 12, height: 54, borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.cardBorder
  },
  googleIcon: { fontSize: 18, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  socialBtnText: { fontSize: FontSize.md, fontWeight: FontWeight.medium, color: Colors.textPrimary },
  signupLink: { marginTop: 32, alignItems: 'center' },
  signupLinkText: { color: Colors.textSecondary, fontSize: FontSize.sm },
});
