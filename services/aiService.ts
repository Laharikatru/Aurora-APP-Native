import { User, SleepEntry, Habit, NutritionEntry, HealthMemory } from '../types';
import { format } from 'date-fns';
import { Platform } from 'react-native';

// Web needs a CORS proxy, native doesn't
const GROQ_BASE = 'https://api.groq.com/openai/v1';
const GROQ_API_URL = Platform.OS === 'web'
  ? `https://corsproxy.io/?${encodeURIComponent(GROQ_BASE + '/chat/completions')}`
  : `${GROQ_BASE}/chat/completions`;

const API_KEY = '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';
const MODEL = 'llama-3.1-8b-instant';

interface HealthContext {
  user: User | null;
  todayHydration: { total: number; goal: number };
  recentSleep: SleepEntry[];
  habits: Habit[];
  recentNutrition: NutritionEntry[];
  memories: HealthMemory[];
}

function buildSystemPrompt(context: HealthContext): string {
  const today = format(new Date(), 'yyyy-MM-dd');
  const userName = context.user?.name || 'there';
  const sleepAvg = context.recentSleep.length > 0
    ? Math.round(context.recentSleep.reduce((a, b) => a + b.duration, 0) / context.recentSleep.length / 60 * 10) / 10
    : null;
  const todayHabits = context.habits.filter(h => h.isActive);
  const completedToday = todayHabits.filter(h =>
    h.completions.some(c => c.date === today && !c.skipped)
  );

  return `You are Aurora, a warm and intelligent personal health companion for ${userName}.

TODAY (${today}):
- Hydration: ${context.todayHydration.total}ml of ${context.todayHydration.goal}ml (${Math.round(context.todayHydration.total / context.todayHydration.goal * 100)}%)
- Sleep 7-day avg: ${sleepAvg ? sleepAvg + ' hours' : 'No data'}
- Habits: ${completedToday.length}/${todayHabits.length} done today

USER:
- Name: ${userName}
- Age: ${context.user?.age || 'Unknown'}
- Goals: ${context.user?.goals?.join(', ') || 'Not set'}

Be warm, concise, and personal. Use their name sometimes. Keep replies under 3 sentences.

You can take actions by adding a tag at the END of your reply:
[ACTION:log_hydration:500]   — logs water in ml
[ACTION:log_sleep:7]         — logs sleep in hours  
[ACTION:create_habit:name]   — creates a habit
[ACTION:complete_habit:name] — marks habit done

Examples:
User: "I drank 500ml" → "Great work! I've logged 500ml for you. [ACTION:log_hydration:500]"
User: "I slept 7 hours" → "Logged! 7 hours is solid. [ACTION:log_sleep:7]"
User: "Add meditation habit" → "Done, meditation added! [ACTION:create_habit:Meditation]"`;
}

export async function sendMessageToAurora(
  userMessage: string,
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>,
  context: HealthContext
): Promise<{ message: string; action?: { type: string; value: string } }> {

  const messages = [
    { role: 'system' as const, content: buildSystemPrompt(context) },
    ...conversationHistory.slice(-10),
    { role: 'user' as const, content: userMessage },
  ];

  try {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 300,
        temperature: 0.7,
        messages,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('Groq error:', response.status, err);
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    const fullText = data.choices?.[0]?.message?.content
      || "I'm having trouble connecting. Please try again.";

    const actionMatch = fullText.match(/\[ACTION:([^:]+):([^\]]+)\]/);
    const cleanMessage = fullText.replace(/\[ACTION:[^\]]+\]/g, '').trim();

    return {
      message: cleanMessage,
      action: actionMatch ? { type: actionMatch[1], value: actionMatch[2] } : undefined,
    };
  } catch (error) {
    console.error('Aurora AI error:', error);
    return { message: "Connection issue. Check your internet and try again." };
  }
}

export function generateDailyInsight(context: HealthContext): string {
  const today = format(new Date(), 'yyyy-MM-dd');
  const { todayHydration, recentSleep, habits } = context;
  const hydrationPct = todayHydration.total / todayHydration.goal;
  const sleepAvg = recentSleep.length > 0
    ? recentSleep.reduce((a, b) => a + b.duration, 0) / recentSleep.length / 60
    : null;
  const lastSleep = recentSleep[0];
  const completedHabits = habits.filter(h =>
    h.completions.some(c => c.date === today && !c.skipped)
  ).length;
  const totalHabits = habits.filter(h => h.isActive).length;

  if (lastSleep && sleepAvg && lastSleep.duration / 60 < sleepAvg - 0.5) {
    return `You slept ${(lastSleep.duration / 60).toFixed(1)}h last night, about ${(sleepAvg - lastSleep.duration / 60).toFixed(1)}h less than your average. Extra hydration helps on low-sleep days.`;
  }
  if (hydrationPct < 0.3 && new Date().getHours() > 12) {
    return `You're at ${Math.round(hydrationPct * 100)}% of your hydration goal. The afternoon slump often comes from dehydration — let's fix that.`;
  }
  if (completedHabits === totalHabits && totalHabits > 0) {
    return `All ${totalHabits} habits completed today — you're on fire! Consistency like this creates real change.`;
  }
  if (hydrationPct >= 1) {
    return `Hydration goal smashed! Your body is thanking you. Focus on habits to finish strong.`;
  }
  return `${completedHabits} of ${totalHabits} habits done and ${Math.round(hydrationPct * 100)}% hydrated. Keep the momentum going!`;
}