import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, ScrollView, Alert
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight, BorderRadius } from '../../constants/theme';
import { useAppStore } from '../../store';

export default function SignupScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { setUser, setAuthenticated } = useAppStore();

  const handleSignup = () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Missing fields', 'Please fill in all fields.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Weak password', 'Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setUser({
        id: 'user_' + Date.now(),
        name: name.trim(),
        email,
        createdAt: new Date().toISOString(),
      });
      setAuthenticated(true);
      router.replace('/onboarding');
    }, 1000);
  };

  return (
    <LinearGradient colors={['#0A0A14', '#0D0D20']} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color={Colors.textSecondary} />
            </TouchableOpacity>

            <View style={styles.header}>
              <Text style={styles.brand}>Aurora</Text>
              <Text style={styles.title}>Create account</Text>
              <Text style={styles.subtitle}>Start your health journey today</Text>
            </View>

            <View style={styles.form}>
              {[
                { label: 'Full Name', value: name, setter: setName, placeholder: 'Your name', icon: 'person-outline', type: 'default' },
                { label: 'Email', value: email, setter: setEmail, placeholder: 'you@example.com', icon: 'mail-outline', type: 'email-address' },
              ].map((field) => (
                <View key={field.label} style={styles.inputGroup}>
                  <Text style={styles.label}>{field.label}</Text>
                  <View style={styles.inputWrapper}>
                    <Ionicons name={field.icon as any} size={20} color={Colors.textMuted} style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      value={field.value}
                      onChangeText={field.setter}
                      placeholder={field.placeholder}
                      placeholderTextColor={Colors.textMuted}
                      keyboardType={field.type as any}
                      autoCapitalize={field.type === 'default' ? 'words' : 'none'}
                      autoCorrect={false}
                    />
                  </View>
                </View>
              ))}

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Password</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="lock-closed-outline" size={20} color={Colors.textMuted} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Min. 6 characters"
                    placeholderTextColor={Colors.textMuted}
                    secureTextEntry={!showPassword}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                    <Ionicons name={showPassword ? 'eye-outline' : 'eye-off-outline'} size={20} color={Colors.textMuted} />
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity onPress={handleSignup} disabled={loading} activeOpacity={0.85}>
                <LinearGradient
                  colors={[Colors.primary, Colors.accentCyan]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={[styles.signupBtn, loading && { opacity: 0.7 }]}
                >
                  <Text style={styles.signupBtnText}>{loading ? 'Creating account...' : 'Create Account'}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.loginLink} onPress={() => router.push('/auth/login')}>
              <Text style={styles.loginLinkText}>
                Already have an account? <Text style={{ color: Colors.primary }}>Sign in</Text>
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
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 40 },
  backBtn: { marginTop: 8, marginBottom: 16, width: 40, height: 40, justifyContent: 'center' },
  header: { marginBottom: 40 },
  brand: { fontSize: 22, fontWeight: FontWeight.bold, color: Colors.primary, marginBottom: 16 },
  title: { fontSize: FontSize.xxxl, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: 8 },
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
  signupBtn: { height: 58, borderRadius: BorderRadius.full, justifyContent: 'center', alignItems: 'center', marginTop: 8 },
  signupBtnText: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.white },
  loginLink: { marginTop: 32, alignItems: 'center' },
  loginLinkText: { color: Colors.textSecondary, fontSize: FontSize.sm },
});
