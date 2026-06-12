import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, Animated,
  Dimensions, ActivityIndicator, Alert
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Speech from 'expo-speech';
import { Audio } from 'expo-av';
import { format } from 'date-fns';
import { Colors, FontSize, FontWeight, BorderRadius } from '../../constants/theme';
import { useAppStore } from '../../store';
import { sendMessageToAurora } from '../../services/aiService';
import { ChatMessage } from '../../types';

const { width } = Dimensions.get('window');
const GROQ_API_KEY = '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';

const QUICK_PROMPTS = [
  "How am I doing today?",
  "Log 500ml water",
  "I slept 7 hours",
  "What should I focus on?",
];

export default function CompanionScreen() {
  const {
    user, hydrationDays, hydrationGoal, sleepEntries, habits,
    nutritionEntries, healthMemories, chatMessages,
    addChatMessage, addHydrationEntry, addSleepEntry, completeHabit, addHabit
  } = useAppStore();

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const recordingRef = useRef<Audio.Recording | null>(null);
  const today = format(new Date(), 'yyyy-MM-dd');

  const todayHydration = useMemo(() => {
    const day = hydrationDays.find((d) => d.date === today);
    return { total: day?.total || 0, goal: hydrationGoal };
  }, [hydrationDays, today, hydrationGoal]);

  useEffect(() => {
    if (chatMessages.length === 0) {
      addChatMessage({
        role: 'assistant',
        content: `Hi${user?.name ? ` ${user.name}` : ''}! I'm Aurora, your health companion. Tap the mic and speak, or type below. How can I help you today?`,
      });
    }
  }, []);

  useEffect(() => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, [chatMessages]);

  useEffect(() => {
    if (isListening) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.3, duration: 600, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isListening]);

  const startRecording = async () => {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please allow microphone access.');
        return;
      }
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      recordingRef.current = recording;
      setIsListening(true);
    } catch (err) {
      console.error('Failed to start recording', err);
      Alert.alert('Error', 'Could not start microphone. Please try again.');
    }
  };

  const stopRecordingAndTranscribe = async () => {
    if (!recordingRef.current) return;
    setIsListening(false);
    setIsTranscribing(true);
    try {
      await recordingRef.current.stopAndUnloadAsync();
      const uri = recordingRef.current.getURI();
      recordingRef.current = null;
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false });
      if (!uri) { setIsTranscribing(false); return; }

      const formData = new FormData();
      formData.append('file', { uri, type: 'audio/m4a', name: 'voice.m4a' } as any);
      formData.append('model', 'whisper-large-v3');
      formData.append('language', 'en');

      const response = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${GROQ_API_KEY}` },
        body: formData,
      });

      if (!response.ok) throw new Error(`Transcription failed: ${response.status}`);
      const data = await response.json();
      const transcribedText = data.text?.trim();
      setIsTranscribing(false);
      if (transcribedText) {
        sendMessage(transcribedText);
      } else {
        Alert.alert('No speech detected', 'Please try again and speak clearly.');
      }
    } catch (err) {
      console.error('Transcription error:', err);
      setIsTranscribing(false);
      Alert.alert('Voice Error', 'Could not transcribe. Please type your message.');
    }
  };

  const handleVoiceInput = async () => {
    if (isListening) {
      await stopRecordingAndTranscribe();
    } else {
      await startRecording();
    }
  };

  const handleAction = (type: string, value: string) => {
    switch (type) {
      case 'log_hydration': {
        const ml = parseInt(value);
        if (!isNaN(ml) && ml > 0) addHydrationEntry(ml);
        break;
      }
      case 'log_sleep': {
        const hours = parseFloat(value);
        if (!isNaN(hours) && hours > 0) {
          const wakeTime = new Date();
          const bedTime = new Date(wakeTime.getTime() - hours * 3600000);
          addSleepEntry({
            date: format(wakeTime, 'yyyy-MM-dd'),
            bedTime: bedTime.toISOString(),
            wakeTime: wakeTime.toISOString(),
            duration: Math.round(hours * 60),
          });
        }
        break;
      }
      case 'create_habit': {
        addHabit({ name: value, icon: '⭐', color: Colors.primary, frequency: 'daily', timeOfDay: 'anytime', isActive: true });
        break;
      }
      case 'complete_habit': {
        const habit = habits.find((h) => h.name.toLowerCase().includes(value.toLowerCase()));
        if (habit) completeHabit(habit.id);
        break;
      }
    }
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    setInput('');
    addChatMessage({ role: 'user', content: text.trim() });
    setLoading(true);
    const history = chatMessages.slice(-10).map((m) => ({ role: m.role, content: m.content }));
    const { message, action } = await sendMessageToAurora(text.trim(), history, {
      user, todayHydration,
      recentSleep: sleepEntries.slice(0, 7),
      habits,
      recentNutrition: nutritionEntries.filter((e) => e.date === today),
      memories: healthMemories,
    });
    addChatMessage({ role: 'assistant', content: message });
    if (action) handleAction(action.type, action.value);
    setLoading(false);
    speakResponse(message);
  };

  const speakResponse = (text: string) => {
    Speech.stop();
    setIsSpeaking(true);
    Speech.speak(text.replace(/[*_~`]/g, ''), {
      rate: 0.95, pitch: 1.0,
      onDone: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const stopSpeaking = () => { Speech.stop(); setIsSpeaking(false); };

  const getStatusText = () => {
    if (loading) return 'Thinking...';
    if (isSpeaking) return 'Speaking...';
    if (isTranscribing) return '⏳ Processing voice...';
    if (isListening) return '🎙️ Listening... tap to stop';
    return 'Your health companion';
  };

  return (
    <LinearGradient colors={['#0A0A14', '#0A0A14']} style={styles.container}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.closeBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-down" size={28} color={Colors.textSecondary} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <LinearGradient colors={[Colors.primary, Colors.accentCyan]} style={styles.headerAvatar}>
              <Text style={styles.headerAvatarText}>A</Text>
            </LinearGradient>
            <View>
              <Text style={styles.headerName}>Aurora</Text>
              <Text style={styles.headerStatus}>{getStatusText()}</Text>
            </View>
          </View>
          {isSpeaking && (
            <TouchableOpacity onPress={stopSpeaking} style={styles.stopBtn}>
              <Ionicons name="stop-circle" size={24} color={Colors.accentRose} />
            </TouchableOpacity>
          )}
        </View>

        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView ref={scrollRef} style={styles.messages} contentContainerStyle={styles.messagesContent} showsVerticalScrollIndicator={false}>
            {chatMessages.map((msg) => <MessageBubble key={msg.id} message={msg} />)}
            {loading && (
              <View style={styles.typingIndicator}>
                <View style={styles.typingDot} />
                <View style={[styles.typingDot, { opacity: 0.6 }]} />
                <View style={[styles.typingDot, { opacity: 0.3 }]} />
              </View>
            )}
          </ScrollView>

          {(isListening || isTranscribing) && (
            <View style={styles.listeningBanner}>
              <LinearGradient colors={['rgba(108,99,255,0.3)', 'rgba(255,107,157,0.3)']} style={styles.listeningBannerGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                <Text style={styles.listeningText}>
                  {isTranscribing ? '⏳ Processing your voice...' : '🎙️ Listening — tap mic again to stop'}
                </Text>
              </LinearGradient>
            </View>
          )}

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickPrompts}>
            {QUICK_PROMPTS.map((p) => (
              <TouchableOpacity key={p} style={styles.quickChip} onPress={() => sendMessage(p)} disabled={loading || isListening}>
                <Text style={styles.quickChipText}>{p}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <BlurView intensity={60} tint="dark" style={styles.inputArea}>
            <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
              <TouchableOpacity style={[styles.voiceBtn, isListening && styles.voiceBtnActive]} onPress={handleVoiceInput} disabled={isTranscribing}>
                <LinearGradient
                  colors={isListening ? ['#FF6B9D', '#6C63FF'] : isTranscribing ? ['#FF9F43', '#FF6B9D'] : [Colors.primary, Colors.accentCyan]}
                  style={styles.voiceBtnGrad}
                >
                  {isTranscribing
                    ? <ActivityIndicator size="small" color="#fff" />
                    : <Ionicons name={isListening ? 'stop' : 'mic'} size={22} color={Colors.white} />
                  }
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            <TextInput
              style={styles.textInput}
              value={input}
              onChangeText={setInput}
              placeholder={isListening ? '🎙️ Speak now...' : 'Ask Aurora anything...'}
              placeholderTextColor={isListening ? Colors.primary : Colors.textMuted}
              multiline maxLength={500}
              editable={!isListening && !isTranscribing}
              returnKeyType="send"
              onSubmitEditing={() => sendMessage(input)}
            />

            <TouchableOpacity style={[styles.sendBtn, (!input.trim() || loading) && styles.sendBtnDisabled]} onPress={() => sendMessage(input)} disabled={!input.trim() || loading}>
              {loading ? <ActivityIndicator size="small" color={Colors.white} /> : <Ionicons name="send" size={18} color={Colors.white} />}
            </TouchableOpacity>
          </BlurView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';
  return (
    <View style={[styles.msgRow, isUser && styles.msgRowUser]}>
      {!isUser && (
        <LinearGradient colors={[Colors.primary, Colors.accentCyan]} style={styles.msgAvatar}>
          <Text style={styles.msgAvatarText}>A</Text>
        </LinearGradient>
      )}
      <View style={[styles.msgBubble, isUser ? styles.msgBubbleUser : styles.msgBubbleAI]}>
        <Text style={[styles.msgText, isUser && styles.msgTextUser]}>{message.content}</Text>
        <Text style={styles.msgTime}>{format(new Date(message.timestamp), 'h:mm a')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.cardBorder },
  closeBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, marginLeft: 4 },
  headerAvatar: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  headerAvatarText: { fontSize: 18, fontWeight: FontWeight.bold, color: Colors.white },
  headerName: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  headerStatus: { fontSize: FontSize.xs, color: Colors.textMuted },
  stopBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  messages: { flex: 1 },
  messagesContent: { padding: 16, gap: 12, paddingBottom: 8 },
  msgRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-end', maxWidth: '85%' },
  msgRowUser: { alignSelf: 'flex-end', flexDirection: 'row-reverse' },
  msgAvatar: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  msgAvatarText: { fontSize: 14, fontWeight: FontWeight.bold, color: Colors.white },
  msgBubble: { borderRadius: 18, padding: 12, gap: 4, maxWidth: width * 0.7 },
  msgBubbleAI: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.cardBorder, borderBottomLeftRadius: 4 },
  msgBubbleUser: { borderBottomRightRadius: 4, backgroundColor: Colors.primary },
  msgText: { fontSize: FontSize.md, color: Colors.textPrimary, lineHeight: 22 },
  msgTextUser: { color: Colors.white },
  msgTime: { fontSize: 10, color: Colors.textMuted, alignSelf: 'flex-end' },
  typingIndicator: { flexDirection: 'row', gap: 4, padding: 14, backgroundColor: Colors.surface, borderRadius: 18, alignSelf: 'flex-start', borderWidth: 1, borderColor: Colors.cardBorder },
  typingDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primary },
  listeningBanner: { marginHorizontal: 16, marginBottom: 4, borderRadius: 12, overflow: 'hidden' },
  listeningBannerGrad: { paddingVertical: 10, paddingHorizontal: 16, alignItems: 'center' },
  listeningText: { fontSize: FontSize.sm, color: Colors.white, fontWeight: FontWeight.semibold },
  quickPrompts: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  quickChip: { backgroundColor: Colors.surface, borderRadius: BorderRadius.full, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: Colors.cardBorder },
  quickChipText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  inputArea: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, paddingHorizontal: 12, paddingVertical: 12, borderTopWidth: 1, borderTopColor: Colors.cardBorder },
  voiceBtn: { width: 46, height: 46, borderRadius: 23, overflow: 'hidden' },
  voiceBtnActive: { shadowColor: '#FF6B9D', shadowRadius: 8, shadowOpacity: 0.5, elevation: 8 },
  voiceBtnGrad: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  textInput: { flex: 1, backgroundColor: Colors.surface, borderRadius: 20, borderWidth: 1, borderColor: Colors.cardBorder, paddingHorizontal: 16, paddingVertical: 10, color: Colors.textPrimary, fontSize: FontSize.md, maxHeight: 100 },
  sendBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
  sendBtnDisabled: { backgroundColor: Colors.cardBorder },
});