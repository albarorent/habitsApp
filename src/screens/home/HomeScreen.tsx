// src/screens/home/HomeScreen.tsx

import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Icon from 'react-native-vector-icons/FontAwesome5';
import { useHabitStore } from '../../store/useHabitStore';
import { HabitCard } from '../../components/habits/HabitCard';
import { colors, spacing, borderRadius, typography, shadows } from '../../theme';

export const HomeScreen = () => {
  // Seleccionar solo el estado, no las funciones getter
  const allHabits = useHabitStore((state) => state.habits);
  const habitLogs = useHabitStore((state) => state.habitLogs);
  const toggleCompletion = useHabitStore((state) => state.toggleHabitCompletion);
  const getLogByHabitAndDate = useHabitStore((state) => state.getLogByHabitAndDate);
  const loadData = useHabitStore((state) => state.loadData);

  const todayString = format(new Date(), 'yyyy-MM-dd');
  const todayDisplay = format(new Date(), "EEEE, d 'de' MMMM", { locale: es });

  // Calcular habits y progress localmente basado en el estado
  const habits = React.useMemo(() => {
    const today = new Date().getDay();
    return allHabits.filter((habit) => {
      if (!habit.isActive) return false;
      if (habit.frequency === 'daily') return true;
      if (habit.frequency === 'weekly' && habit.daysOfWeek) {
        return habit.daysOfWeek.includes(today);
      }
      return true;
    });
  }, [allHabits]);

  const progress = React.useMemo(() => {
    const completed = habits.filter((habit) => {
      const log = habitLogs.find((l) => l.habitId === habit.id && l.date === todayString);
      return log?.completed;
    }).length;
    const total = habits.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, percentage };
  }, [habits, habitLogs, todayString]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddHabit = () => {
    // TODO: Navegar a CreateHabitScreen
    console.log('Agregar hábito');
  };

  const handleHabitPress = (habitId: string) => {
    // TODO: Navegar a HabitDetailScreen
    console.log('Ver detalle:', habitId);
  };

  const handleToggleComplete = (habitId: string) => {
    toggleCompletion(habitId, todayString);
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Icon name="tasks" size={64} color={colors.border} />
      <Text style={styles.emptyTitle}>No hay hábitos</Text>
      <Text style={styles.emptyText}>
        Comienza tu viaje creando tu primer hábito
      </Text>
      <TouchableOpacity style={styles.emptyButton} onPress={handleAddHabit}>
        <Text style={styles.emptyButtonText}>Crear Hábito</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hola! 👋</Text>
          <Text style={styles.date}>{todayDisplay}</Text>
        </View>
      </View>

      {/* Progress Card */}
      {habits.length > 0 && (
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>Progreso de Hoy</Text>
            <Text style={styles.progressPercentage}>{progress.percentage}%</Text>
          </View>

          <View style={styles.progressBarContainer}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${progress.percentage}%` },
              ]}
            />
          </View>

          <Text style={styles.progressText}>
            {progress.completed} de {progress.total} hábitos completados
          </Text>
        </View>
      )}

      {/* Habits List */}
      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Tus Hábitos</Text>
        <Text style={styles.listSubtitle}>
          {habits.length} {habits.length === 1 ? 'hábito' : 'hábitos'} para hoy
        </Text>
      </View>

      <FlatList
        data={habits}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <HabitCard
            habit={item}
            log={getLogByHabitAndDate(item.id, todayString)}
            onPress={() => handleHabitPress(item.id)}
            onComplete={() => handleToggleComplete(item.id)}
          />
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
      />

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={handleAddHabit}
        activeOpacity={0.8}
      >
        <Icon name="plus" size={24} color="#FFF" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: spacing.lg,
    paddingTop: spacing.xl,
    backgroundColor: colors.surface,
  },
  greeting: {
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  date: {
    ...typography.body,
    color: colors.textSecondary,
    textTransform: 'capitalize',
  },
  progressCard: {
    backgroundColor: colors.primary,
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    ...shadows.medium,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  progressTitle: {
    ...typography.h3,
    color: '#FFF',
  },
  progressPercentage: {
    ...typography.h2,
    color: '#FFF',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: borderRadius.full,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#FFF',
    borderRadius: borderRadius.full,
  },
  progressText: {
    ...typography.caption,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  listHeader: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  listTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  listSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  listContent: {
    paddingBottom: spacing.xxl + spacing.lg,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  emptyTitle: {
    ...typography.h2,
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  emptyButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
  },
  emptyButtonText: {
    ...typography.bodyBold,
    color: '#FFF',
  },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
    width: 56,
    height: 56,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.large,
  },
});