import type { DayOfWeek } from '../types/game';

export const DAYS_OF_WEEK: DayOfWeek[] = ['地日', '水日', '火日', '風日', '空日'];

export const DAY_EMOJIS: Record<DayOfWeek, string> = {
  '地日': '🌍',
  '水日': '💧',
  '火日': '🔥',
  '風日': '💨',
  '空日': '☁️',
};

export const getDayOfWeek = (dayNumber: number): DayOfWeek => {
  return DAYS_OF_WEEK[(dayNumber - 1) % 5];
};

export const isWeekend = (day: DayOfWeek): boolean => {
  return day === '空日';
};
