import { format, differenceInDays, parseISO, isToday, isYesterday } from 'date-fns';

export function formatDate(dateStr: string): string {
  const d = parseISO(dateStr);
  if (isToday(d)) return 'Today';
  if (isYesterday(d)) return 'Yesterday';
  return format(d, 'MMM d');
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function calculateHydrationGoal(
  weightKg: number,
  activityLevel: string
): number {
  // Base: 30ml per kg
  let base = weightKg * 30;
  // Activity multiplier
  const multipliers: Record<string, number> = {
    sedentary: 1.0,
    lightly_active: 1.1,
    moderately_active: 1.2,
    very_active: 1.4,
  };
  base *= multipliers[activityLevel] || 1.0;
  // Round to nearest 50ml
  return Math.round(base / 50) * 50;
}

export function getStreakEmoji(streak: number): string {
  if (streak >= 30) return '🏆';
  if (streak >= 14) return '🔥';
  if (streak >= 7) return '⭐';
  if (streak >= 3) return '✨';
  return '🌱';
}

export function getSleepQuality(hours: number): { label: string; color: string } {
  if (hours < 5) return { label: 'Very Short', color: '#FF4444' };
  if (hours < 6) return { label: 'Short', color: '#FF8C00' };
  if (hours < 7) return { label: 'Okay', color: '#FFB347' };
  if (hours <= 9) return { label: 'Optimal', color: '#4CAF7D' };
  return { label: 'Long', color: '#4ECDC4' };
}

export function generateId(): string {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}
