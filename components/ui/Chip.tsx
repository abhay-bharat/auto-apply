// ============================================
// AutoApply — Chip / Badge Components
// ============================================

import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, BorderRadius, Typography, Spacing } from '../../constants/theme';

// ---- Chip (selectable tag) ----
interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  onRemove?: () => void;
  size?: 'sm' | 'md';
}

export function Chip({ label, selected = false, onPress, onRemove, size = 'md' }: ChipProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[
        styles.chip,
        selected && styles.chipSelected,
        size === 'sm' && styles.chipSmall,
      ]}
    >
      <Text
        style={[
          styles.chipText,
          selected && styles.chipTextSelected,
          size === 'sm' && styles.chipTextSmall,
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
      {onRemove && (
        <TouchableOpacity onPress={onRemove} style={styles.chipRemove}>
          <Ionicons name="close-circle" size={16} color={selected ? Colors.primary : Colors.textMuted} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

// ---- Badge (status indicator) ----
interface BadgeProps {
  label: string;
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
}

export function Badge({ label, variant = 'primary' }: BadgeProps) {
  const variantColors: Record<string, { bg: string; text: string }> = {
    primary: { bg: Colors.primaryMuted, text: Colors.primary },
    success: { bg: Colors.successMuted, text: Colors.success },
    warning: { bg: Colors.warningMuted, text: Colors.warning },
    danger: { bg: Colors.dangerMuted, text: Colors.danger },
    info: { bg: Colors.secondaryMuted, text: Colors.secondary },
  };

  const v = variantColors[variant];

  return (
    <View style={[styles.badge, { backgroundColor: v.bg }]}>
      <Text style={[styles.badgeText, { color: v.text }]}>{label}</Text>
    </View>
  );
}

// ---- Match Score Badge ----
interface MatchScoreBadgeProps {
  score: number;
}

export function MatchScoreBadge({ score }: MatchScoreBadgeProps) {
  let variant: 'success' | 'warning' | 'danger' = 'success';
  if (score < 60) variant = 'danger';
  else if (score < 80) variant = 'warning';

  return <Badge label={`${score}% Match`} variant={variant} />;
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.full,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginRight: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  chipSelected: {
    backgroundColor: Colors.primaryMuted,
    borderColor: Colors.primary,
  },
  chipSmall: {
    paddingVertical: 4,
    paddingHorizontal: Spacing.md,
  },
  chipText: {
    color: Colors.textSecondary,
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
  },
  chipTextSelected: {
    color: Colors.primary,
  },
  chipTextSmall: {
    fontSize: Typography.sizes.xs,
  },
  chipRemove: {
    marginLeft: 4,
  },
  badge: {
    borderRadius: BorderRadius.full,
    paddingVertical: 3,
    paddingHorizontal: Spacing.md,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
