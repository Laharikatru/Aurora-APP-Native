import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  User, HydrationEntry, HydrationDay, SleepEntry,
  Habit, HabitCompletion, NutritionEntry, ChatMessage, HealthMemory
} from '../types';
import { format } from 'date-fns';

interface AppState {
  // Auth
  user: User | null;
  isAuthenticated: boolean;
  hasCompletedOnboarding: boolean;

  // Hydration
  hydrationDays: HydrationDay[];
  hydrationGoal: number;

  // Sleep
  sleepEntries: SleepEntry[];

  // Habits
  habits: Habit[];

  // Nutrition
  nutritionEntries: NutritionEntry[];

  // Companion
  chatMessages: ChatMessage[];
  healthMemories: HealthMemory[];

  // Actions
  setUser: (user: User | null) => void;
  setAuthenticated: (val: boolean) => void;
  completeOnboarding: () => void;

  addHydrationEntry: (amount: number) => void;
  setHydrationGoal: (goal: number) => void;

  addSleepEntry: (entry: Omit<SleepEntry, 'id'>) => void;
  updateSleepEntry: (id: string, data: Partial<SleepEntry>) => void;

  addHabit: (habit: Omit<Habit, 'id' | 'streak' | 'longestStreak' | 'createdAt' | 'completions'>) => void;
  completeHabit: (habitId: string, date?: string) => void;
  skipHabit: (habitId: string, date?: string) => void;
  deleteHabit: (habitId: string) => void;
  updateHabit: (id: string, data: Partial<Habit>) => void;

  addNutritionEntry: (entry: Omit<NutritionEntry, 'id' | 'timestamp'>) => void;
  deleteNutritionEntry: (id: string) => void;

  addChatMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  clearChatMessages: () => void;

  addHealthMemory: (memory: Omit<HealthMemory, 'id' | 'createdAt'>) => void;

  loadFromStorage: () => Promise<void>;
  saveToStorage: () => Promise<void>;
}

const generateId = () => Math.random().toString(36).substr(2, 9) + Date.now().toString(36);

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  hasCompletedOnboarding: false,
  hydrationDays: [],
  hydrationGoal: 2500,
  sleepEntries: [],
  habits: [],
  nutritionEntries: [],
  chatMessages: [],
  healthMemories: [],

  setUser: (user) => {
    set({ user });
    get().saveToStorage();
  },

  setAuthenticated: (val) => set({ isAuthenticated: val }),

  completeOnboarding: () => {
    set({ hasCompletedOnboarding: true });
    get().saveToStorage();
  },

  addHydrationEntry: (amount) => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const entry: HydrationEntry = {
      id: generateId(),
      amount,
      timestamp: new Date().toISOString(),
      date: today,
    };

    set((state) => {
      const days = [...state.hydrationDays];
      const dayIndex = days.findIndex((d) => d.date === today);

      if (dayIndex >= 0) {
        days[dayIndex] = {
          ...days[dayIndex],
          total: days[dayIndex].total + amount,
          entries: [...days[dayIndex].entries, entry],
        };
      } else {
        days.push({
          date: today,
          total: amount,
          goal: state.hydrationGoal,
          entries: [entry],
        });
      }

      return { hydrationDays: days };
    });
    get().saveToStorage();
  },

  setHydrationGoal: (goal) => {
    set({ hydrationGoal: goal });
    get().saveToStorage();
  },

  addSleepEntry: (entry) => {
    const newEntry: SleepEntry = { ...entry, id: generateId() };
    set((state) => ({ sleepEntries: [newEntry, ...state.sleepEntries] }));
    get().saveToStorage();
  },

  updateSleepEntry: (id, data) => {
    set((state) => ({
      sleepEntries: state.sleepEntries.map((e) => e.id === id ? { ...e, ...data } : e),
    }));
    get().saveToStorage();
  },

  addHabit: (habit) => {
    const newHabit: Habit = {
      ...habit,
      id: generateId(),
      streak: 0,
      longestStreak: 0,
      createdAt: new Date().toISOString(),
      completions: [],
    };
    set((state) => ({ habits: [...state.habits, newHabit] }));
    get().saveToStorage();
  },

  completeHabit: (habitId, date) => {
    const today = date || format(new Date(), 'yyyy-MM-dd');
    set((state) => {
      const habits = state.habits.map((h) => {
        if (h.id !== habitId) return h;
        const alreadyDone = h.completions.some((c) => c.date === today && !c.skipped);
        if (alreadyDone) return h;

        const completion: HabitCompletion = {
          id: generateId(),
          habitId,
          date: today,
          completedAt: new Date().toISOString(),
          skipped: false,
        };

        const newStreak = h.streak + 1;
        return {
          ...h,
          streak: newStreak,
          longestStreak: Math.max(h.longestStreak, newStreak),
          completions: [...h.completions, completion],
        };
      });
      return { habits };
    });
    get().saveToStorage();
  },

  skipHabit: (habitId, date) => {
    const today = date || format(new Date(), 'yyyy-MM-dd');
    set((state) => {
      const habits = state.habits.map((h) => {
        if (h.id !== habitId) return h;
        const completion: HabitCompletion = {
          id: generateId(),
          habitId,
          date: today,
          completedAt: new Date().toISOString(),
          skipped: true,
        };
        return { ...h, streak: 0, completions: [...h.completions, completion] };
      });
      return { habits };
    });
    get().saveToStorage();
  },

  deleteHabit: (habitId) => {
    set((state) => ({ habits: state.habits.filter((h) => h.id !== habitId) }));
    get().saveToStorage();
  },

  updateHabit: (id, data) => {
    set((state) => ({
      habits: state.habits.map((h) => h.id === id ? { ...h, ...data } : h),
    }));
    get().saveToStorage();
  },

  addNutritionEntry: (entry) => {
    const newEntry: NutritionEntry = {
      ...entry,
      id: generateId(),
      timestamp: new Date().toISOString(),
    };
    set((state) => ({ nutritionEntries: [newEntry, ...state.nutritionEntries] }));
    get().saveToStorage();
  },

  deleteNutritionEntry: (id) => {
    set((state) => ({
      nutritionEntries: state.nutritionEntries.filter((e) => e.id !== id),
    }));
    get().saveToStorage();
  },

  addChatMessage: (msg) => {
    const newMsg: ChatMessage = {
      ...msg,
      id: generateId(),
      timestamp: new Date().toISOString(),
    };
    set((state) => ({ chatMessages: [...state.chatMessages, newMsg] }));
  },

  clearChatMessages: () => set({ chatMessages: [] }),

  addHealthMemory: (memory) => {
    const newMemory: HealthMemory = {
      ...memory,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    set((state) => ({ healthMemories: [newMemory, ...state.healthMemories].slice(0, 50) }));
    get().saveToStorage();
  },

  loadFromStorage: async () => {
    try {
      const keys = ['user', 'hasCompletedOnboarding', 'hydrationDays', 'hydrationGoal',
        'sleepEntries', 'habits', 'nutritionEntries', 'healthMemories'];
      const results = await AsyncStorage.multiGet(keys);
      const data: Record<string, any> = {};
      results.forEach(([key, value]) => {
        if (value) {
          try { data[key] = JSON.parse(value); } catch { data[key] = value; }
        }
      });

      set({
        user: data.user || null,
        isAuthenticated: !!data.user,
        hasCompletedOnboarding: data.hasCompletedOnboarding || false,
        hydrationDays: data.hydrationDays || [],
        hydrationGoal: data.hydrationGoal || 2500,
        sleepEntries: data.sleepEntries || [],
        habits: data.habits || [],
        nutritionEntries: data.nutritionEntries || [],
        healthMemories: data.healthMemories || [],
      });
    } catch (e) {
      console.log('Error loading from storage', e);
    }
  },

  saveToStorage: async () => {
    try {
      const state = get();
      const pairs: [string, string][] = [
        ['user', JSON.stringify(state.user)],
        ['hasCompletedOnboarding', JSON.stringify(state.hasCompletedOnboarding)],
        ['hydrationDays', JSON.stringify(state.hydrationDays)],
        ['hydrationGoal', JSON.stringify(state.hydrationGoal)],
        ['sleepEntries', JSON.stringify(state.sleepEntries)],
        ['habits', JSON.stringify(state.habits)],
        ['nutritionEntries', JSON.stringify(state.nutritionEntries)],
        ['healthMemories', JSON.stringify(state.healthMemories)],
      ];
      await AsyncStorage.multiSet(pairs);
    } catch (e) {
      console.log('Error saving to storage', e);
    }
  },
}));
