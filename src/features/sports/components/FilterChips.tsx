import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { colors, radii, spacing, touchTarget, typography } from '../../../theme';
import { SPORT_FILTER_CHIPS, SportFilter } from '../types/sports.types';

interface FilterChipsProps {
  selected: SportFilter;
  onSelect: (sport: SportFilter) => void;
}

const CHIP_ICONS: Record<SportFilter, string> = {
  All: 'grid',
  Soccer: 'globe',
  Basketball: 'target',
  'American Football': 'shield',
  Baseball: 'disc',
};

export const FilterChips: React.FC<FilterChipsProps> = ({
  selected,
  onSelect,
}) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}>
      {SPORT_FILTER_CHIPS.map(sport => {
        const isActive = sport === selected;
        return (
          <Pressable
            key={sport}
            onPress={() => onSelect(sport)}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={`Filter by ${sport}`}
            style={({ pressed }) => [
              styles.chip,
              isActive ? styles.chipActive : styles.chipInactive,
              pressed && styles.chipPressed,
            ]}>
            <Feather
              name={CHIP_ICONS[sport]}
              size={15}
              color={isActive ? colors.textInverse : colors.textSecondary}
              style={styles.icon}
            />
            <Text
              style={[
                typography.caption,
                isActive ? styles.labelActive : styles.labelInactive,
              ]}>
              {sport}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  row: {
    paddingVertical: spacing.xs,
    gap: spacing.sm,
  },
  chip: {
    minHeight: touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  chipActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  chipInactive: {
    backgroundColor: colors.surface,
    borderColor: colors.borderLight,
  },
  chipPressed: {
    opacity: 0.8,
  },
  icon: {
    marginRight: spacing.xs,
  },
  labelActive: {
    color: colors.textInverse,
    fontWeight: '600',
  },
  labelInactive: {
    color: colors.textSecondary,
  },
});

