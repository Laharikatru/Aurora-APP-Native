export interface User {
  id: string;
  name: string;
  email: string;
  age?: number;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  height?: number; // cm
  weight?: number; // kg
  wakeUpTime?: string; // "07:00"
  bedTime?: string; // "23:00"
  activityLevel?: 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active';
  goals?: HealthGoal[];
  notifications?: NotificationPreferences;
  createdAt: string;
}

export type HealthGoal =
  | 'improve_hydration'
  | 'sleep_better'
  | 'build_habits'
  | 'eat_healthier'
  | 'improve_energy'
  | 'improve_consistency';

export interface NotificationPreferences {
  hydration: boolean;
  sleep: boolean;
  habits: boolean;
  dailyInsights: boolean;
}

export interface HydrationEntry {
  id: string;
  amount: number; // ml
  timestamp: string;
  date: string; // YYYY-MM-DD
}

export interface HydrationDay {
  date: string;
  total: number;
  goal: number;
  entries: HydrationEntry[];
}

export interface SleepEntry {
  id: string;
  date: string; // YYYY-MM-DD (the date you woke up)
  bedTime: string; // ISO string
  wakeTime: string; // ISO string
  duration: number; // minutes
  quality?: 1 | 2 | 3 | 4 | 5;
  notes?: string;
}

export interface Habit {
  id: string;
  name: string;
  icon: string;
  color: string;
  frequency: 'daily' | 'weekdays' | 'weekends' | 'custom';
  customDays?: number[]; // 0=Sun, 6=Sat
  timeOfDay?: 'morning' | 'afternoon' | 'evening' | 'anytime';
  streak: number;
  longestStreak: number;
  createdAt: string;
  isActive: boolean;
  completions: HabitCompletion[];
}

export interface HabitCompletion {
  id: string;
  habitId: string;
  date: string; // YYYY-MM-DD
  completedAt: string;
  skipped: boolean;
}

export interface NutritionEntry {
  id: string;
  date: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  name: string;
  calories: number;
  protein: number; // g
  carbs: number; // g
  fat: number; // g
  timestamp: string;
}

export interface DailyNutrition {
  date: string;
  entries: NutritionEntry[];
  totals: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
}

export interface HealthMemory {
  id: string;
  type: 'observation' | 'preference' | 'pattern';
  content: string;
  createdAt: string;
  relevantDates?: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isVoice?: boolean;
}

export interface Streak {
  type: 'hydration' | 'sleep' | 'habits' | 'nutrition';
  current: number;
  longest: number;
  lastDate: string;
}
