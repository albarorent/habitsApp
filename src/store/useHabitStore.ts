// src/store/useHabitStore.ts

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { format, parseISO, differenceInDays, startOfDay } from 'date-fns';
import uuid from 'react-native-uuid';
import { Habit, HabitLog, HabitStats } from '../types/habits';

interface HabitStore {
  // Estado
  habits: Habit[];
  habitLogs: HabitLog[];
  isLoading: boolean;

  // Acciones de hábitos
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'updatedAt' | 'order'>) => void;
  updateHabit: (id: string, data: Partial<Habit>) => void;
  deleteHabit: (id: string) => void;
  toggleHabitActive: (id: string) => void;

  // Acciones de logs
  toggleHabitCompletion: (habitId: string, date: string) => void;
  updateLog: (habitId: string, date: string, data: Partial<HabitLog>) => void;

  // Getters
  getHabitById: (id: string) => Habit | undefined;
  getLogByHabitAndDate: (habitId: string, date: string) => HabitLog | undefined;
  getHabitsForToday: () => Habit[];
  getTodayProgress: () => { completed: number; total: number; percentage: number };
  getHabitStats: (habitId: string) => HabitStats;

  // Persistencia
  loadData: () => Promise<void>;
  saveData: () => Promise<void>;
}

const STORAGE_KEY = '@habits_data';

export const useHabitStore = create<HabitStore>((set, get) => ({
  habits: [],
  habitLogs: [],
  isLoading: false,

  addHabit: (habitData) => {
    const newHabit: Habit = {
      ...habitData,
      id: uuid.v4() as string,
      createdAt: new Date(),
      updatedAt: new Date(),
      order: get().habits.length,
    };

    set((state) => ({
      habits: [...state.habits, newHabit],
    }));

    get().saveData();
  },

  updateHabit: (id, data) => {
    set((state) => ({
      habits: state.habits.map((h) =>
        h.id === id ? { ...h, ...data, updatedAt: new Date() } : h
      ),
    }));

    get().saveData();
  },

  deleteHabit: (id) => {
    set((state) => ({
      habits: state.habits.filter((h) => h.id !== id),
      habitLogs: state.habitLogs.filter((l) => l.habitId !== id),
    }));

    get().saveData();
  },

  toggleHabitActive: (id) => {
    const habit = get().getHabitById(id);
    if (habit) {
      get().updateHabit(id, { isActive: !habit.isActive });
    }
  },

  toggleHabitCompletion: (habitId, date) => {
    const state = get();
    const existingLog = state.habitLogs.find(
      (l) => l.habitId === habitId && l.date === date
    );

    if (existingLog) {
      // Toggle completion
      set((state) => ({
        habitLogs: state.habitLogs.map((l) =>
          l.id === existingLog.id
            ? {
                ...l,
                completed: !l.completed,
                completedAt: !l.completed ? new Date() : undefined,
              }
            : l
        ),
      }));
    } else {
      // Create new log
      const newLog: HabitLog = {
        id: uuid.v4() as string,
        habitId,
        date,
        completed: true,
        completedAt: new Date(),
        createdAt: new Date(),
      };

      set((state) => ({
        habitLogs: [...state.habitLogs, newLog],
      }));
    }

    get().saveData();
  },

  updateLog: (habitId, date, data) => {
    set((state) => ({
      habitLogs: state.habitLogs.map((l) =>
        l.habitId === habitId && l.date === date ? { ...l, ...data } : l
      ),
    }));

    get().saveData();
  },

  getHabitById: (id) => {
    return get().habits.find((h) => h.id === id);
  },

  getLogByHabitAndDate: (habitId, date) => {
    return get().habitLogs.find((l) => l.habitId === habitId && l.date === date);
  },

  getHabitsForToday: () => {
    const today = new Date().getDay(); // 0 = Sunday, 6 = Saturday
    const state = get();
    
    return state.habits.filter((habit) => {
      if (!habit.isActive) return false;

      if (habit.frequency === 'daily') return true;
      
      if (habit.frequency === 'weekly' && habit.daysOfWeek) {
        return habit.daysOfWeek.includes(today);
      }

      return true;
    });
  },

  getTodayProgress: () => {
    const state = get();
    const todayString = format(new Date(), 'yyyy-MM-dd');
    const today = new Date().getDay();
    
    const todayHabits = state.habits.filter((habit) => {
      if (!habit.isActive) return false;
      if (habit.frequency === 'daily') return true;
      if (habit.frequency === 'weekly' && habit.daysOfWeek) {
        return habit.daysOfWeek.includes(today);
      }
      return true;
    });

    const completed = todayHabits.filter((habit) => {
      const log = state.habitLogs.find((l) => l.habitId === habit.id && l.date === todayString);
      return log?.completed;
    }).length;

    const total = todayHabits.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { completed, total, percentage };
  },

  getHabitStats: (habitId) => {
    const logs = get().habitLogs.filter(
      (l) => l.habitId === habitId && l.completed
    );

    // Calculate streaks
    const sortedDates = logs
      .map((l) => parseISO(l.date))
      .sort((a, b) => b.getTime() - a.getTime());

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;

    const today = startOfDay(new Date());

    for (let i = 0; i < sortedDates.length; i++) {
      const date = startOfDay(sortedDates[i]);
      const prevDate = i > 0 ? startOfDay(sortedDates[i - 1]) : null;

      if (i === 0) {
        // Check if today or yesterday
        const daysDiff = differenceInDays(today, date);
        if (daysDiff <= 1) {
          currentStreak = 1;
          tempStreak = 1;
        }
      }

      if (prevDate) {
        const daysDiff = differenceInDays(prevDate, date);
        if (daysDiff === 1) {
          tempStreak++;
          if (i === 0 || currentStreak > 0) {
            currentStreak = tempStreak;
          }
        } else {
          longestStreak = Math.max(longestStreak, tempStreak);
          tempStreak = 1;
        }
      }
    }

    longestStreak = Math.max(longestStreak, tempStreak, currentStreak);

    // Calculate rates
    const totalCompletions = logs.length;
    const habit = get().getHabitById(habitId);
    const daysSinceCreation = habit
      ? differenceInDays(new Date(), habit.createdAt) + 1
      : 1;
    const completionRate = Math.round((totalCompletions / daysSinceCreation) * 100);

    return {
      habitId,
      currentStreak,
      longestStreak,
      totalCompletions,
      completionRate: Math.min(completionRate, 100),
      weeklyCompletions: 0, // TODO: Calculate
      monthlyCompletions: 0, // TODO: Calculate
      lastCompletedDate: sortedDates[0],
    };
  },

  loadData: async () => {
    try {
      set({ isLoading: true });
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      
      if (data) {
        const parsed = JSON.parse(data);
        
        // Parse dates
        const habits = parsed.habits.map((h: any) => ({
          ...h,
          createdAt: new Date(h.createdAt),
          updatedAt: new Date(h.updatedAt),
        }));

        const habitLogs = parsed.habitLogs.map((l: any) => ({
          ...l,
          createdAt: new Date(l.createdAt),
          completedAt: l.completedAt ? new Date(l.completedAt) : undefined,
        }));

        set({ habits, habitLogs });
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  saveData: async () => {
    try {
      const { habits, habitLogs } = get();
      const data = JSON.stringify({ habits, habitLogs });
      await AsyncStorage.setItem(STORAGE_KEY, data);
    } catch (error) {
      console.error('Error saving data:', error);
    }
  },
}));