// src/utils/seedData.ts

import { useHabitStore } from '../store/useHabitStore';
import { Habit } from '../types/habits';

export const seedHabits = () => {
  const addHabit = useHabitStore.getState().addHabit;

  const sampleHabits: Omit<Habit, 'id' | 'createdAt' | 'updatedAt' | 'order'>[] = [
    {
      title: 'Hacer ejercicio',
      description: '30 minutos de actividad física',
      icon: 'running',
      color: '#4ECDC4',
      category: 'fitness',
      frequency: 'daily',
      goalType: 'duration',
      goalValue: 30,
      goalUnit: 'minutos',
      reminderEnabled: true,
      reminderTime: '07:00',
      isActive: true,
    },
    {
      title: 'Meditar',
      description: 'Practicar mindfulness',
      icon: 'spa',
      color: '#96CEB4',
      category: 'mindfulness',
      frequency: 'daily',
      goalType: 'duration',
      goalValue: 10,
      goalUnit: 'minutos',
      reminderEnabled: true,
      reminderTime: '06:30',
      isActive: true,
    },
    {
      title: 'Leer',
      description: 'Leer al menos 20 páginas',
      icon: 'book',
      color: '#FFEAA7',
      category: 'learning',
      frequency: 'daily',
      goalType: 'check',
      reminderEnabled: true,
      reminderTime: '21:00',
      isActive: true,
    },
    {
      title: 'Beber agua',
      description: '8 vasos de agua al día',
      icon: 'tint',
      color: '#74B9FF',
      category: 'health',
      frequency: 'daily',
      goalType: 'count',
      goalValue: 8,
      goalUnit: 'vasos',
      reminderEnabled: false,
      isActive: true,
    },
    {
      title: 'Programar',
      description: 'Practicar código',
      icon: 'code',
      color: '#6C5CE7',
      category: 'productivity',
      frequency: 'weekly',
      daysOfWeek: [1, 2, 3, 4, 5], // Lunes a Viernes
      goalType: 'duration',
      goalValue: 60,
      goalUnit: 'minutos',
      reminderEnabled: true,
      reminderTime: '18:00',
      isActive: true,
    },
  ];

  sampleHabits.forEach((habit) => {
    addHabit(habit);
  });

  console.log('✅ Datos de ejemplo creados');
};