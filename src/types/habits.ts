// src/types/habit.ts

export type CategoryType =
  | 'health'
  | 'fitness'
  | 'productivity'
  | 'mindfulness'
  | 'learning'
  | 'social'
  | 'finance'
  | 'creative'
  | 'other';

export type FrequencyType = 'daily' | 'weekly' | 'custom';
export type GoalType = 'check' | 'count' | 'duration';
export type MoodType = 'great' | 'good' | 'okay' | 'bad';

export interface Habit {
  id: string;
  title: string;
  description?: string;
  icon: string;
  color: string;
  category: CategoryType;

  // Frecuencia y objetivos
  frequency: FrequencyType;
  daysOfWeek?: number[]; // [0,1,2,3,4,5,6] para semanal
  goalType: GoalType;
  goalValue?: number;
  goalUnit?: string;

  // Recordatorios
  reminderEnabled: boolean;
  reminderTime?: string;
  reminderDays?: number[];

  // Metadata
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  order: number;
}

export interface HabitLog {
  id: string;
  habitId: string;
  date: string; // Formato ISO "2025-11-09"

  // Completitud
  completed: boolean;
  value?: number;

  // Notas
  note?: string;
  mood?: MoodType;

  // Metadata
  completedAt?: Date;
  createdAt: Date;
}

export interface HabitStats {
  habitId: string;
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  completionRate: number;
  weeklyCompletions: number;
  monthlyCompletions: number;
  lastCompletedDate?: Date;
}

export interface Category {
  id: CategoryType;
  name: string;
  icon: string;
  color: string;
}

export const CATEGORIES: Category[] = [
  { id: 'health', name: 'Salud', icon: 'heart', color: '#FF6B6B' },
  { id: 'fitness', name: 'Ejercicio', icon: 'dumbbell', color: '#4ECDC4' },
  { id: 'productivity', name: 'Productividad', icon: 'briefcase', color: '#45B7D1' },
  { id: 'mindfulness', name: 'Mindfulness', icon: 'brain', color: '#96CEB4' },
  { id: 'learning', name: 'Aprendizaje', icon: 'book', color: '#FFEAA7' },
  { id: 'social', name: 'Social', icon: 'users', color: '#DFE6E9' },
  { id: 'finance', name: 'Finanzas', icon: 'dollar-sign', color: '#00B894' },
  { id: 'creative', name: 'Creatividad', icon: 'palette', color: '#FD79A8' },
  { id: 'other', name: 'Otros', icon: 'star', color: '#A29BFE' },
];