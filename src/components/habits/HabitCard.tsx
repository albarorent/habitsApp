// src/components/habits/HabitCard.tsx

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { colors, spacing, borderRadius, typography, shadows } from '../../theme';
import { Habit, HabitLog } from '../../types/habits';
import Icon from 'react-native-vector-icons/FontAwesome5';

interface HabitCardProps {
  habit: Habit;
  log?: HabitLog;
  onPress: () => void;
  onComplete: () => void;
}

export const HabitCard: React.FC<HabitCardProps> = ({
  habit,
  log,
  onPress,
  onComplete,
}) => {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  const isCompleted = log?.completed || false;

  const handleComplete = () => {
    // Animación de escala
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    onComplete();
  };

  return (
    <Animated.View style={[styles.container, { transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        style={styles.content}
        onPress={onPress}
        activeOpacity={0.7}
      >
        {/* Indicador de color */}
        <View style={[styles.colorIndicator, { backgroundColor: habit.color }]} />

        {/* Icono */}
        <View style={[styles.iconContainer, { backgroundColor: habit.color + '20' }]}>
          <Icon name={habit.icon} size={20} color={habit.color} solid />
        </View>

        {/* Información */}
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>
            {habit.title}
          </Text>
          
          {habit.description && (
            <Text style={styles.description} numberOfLines={1}>
              {habit.description}
            </Text>
          )}

          {/* Racha */}
          <View style={styles.streakContainer}>
            <Icon name="fire" size={12} color={colors.warning} solid />
            <Text style={styles.streakText}>Racha: 0 días</Text>
          </View>
        </View>

        {/* Botón de completar */}
        <TouchableOpacity
          style={[
            styles.checkButton,
            isCompleted && styles.checkButtonCompleted,
            { borderColor: habit.color },
            isCompleted && { backgroundColor: habit.color },
          ]}
          onPress={handleComplete}
          activeOpacity={0.7}
        >
          {isCompleted && <Icon name="check" size={16} color="#FFF" solid />}
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: spacing.md,
    marginVertical: spacing.sm,
  },
  content: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    ...shadows.small,
  },
  colorIndicator: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderTopLeftRadius: borderRadius.lg,
    borderBottomLeftRadius: borderRadius.lg,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  info: {
    flex: 1,
    marginLeft: spacing.md,
  },
  title: {
    ...typography.bodyBold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  description: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  streakText: {
    ...typography.small,
    color: colors.textSecondary,
  },
  checkButton: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.full,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  checkButtonCompleted: {
    borderWidth: 0,
  },
});