import React, { useMemo } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import {
  radii,
  spacing,
  ThemeColors,
  typography,
  useTheme,
} from '../../theme';
import { AppButton } from './AppButton';

interface StateViewProps {
  mode: 'loading' | 'error' | 'empty';
  title?: string;
  message?: string;
  iconName?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const StateView: React.FC<StateViewProps> = ({
  mode,
  title,
  message,
  iconName,
  actionLabel,
  onAction,
}) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  if (mode === 'loading') {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={[typography.body, styles.message]}>
          {message ?? 'Loading...'}
        </Text>
      </View>
    );
  }

  const resolvedIcon =
    iconName ?? (mode === 'error' ? 'alert-circle' : 'search');
  const resolvedIconColor =
    mode === 'error' ? colors.danger : colors.textMuted;
  const resolvedTitle =
    title ?? (mode === 'error' ? 'Something went wrong' : 'Nothing found');

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.iconCircle,
          mode === 'error' ? styles.errorCircle : styles.emptyCircle,
        ]}>
        <Feather name={resolvedIcon} size={28} color={resolvedIconColor} />
      </View>
      <Text style={[typography.h3, styles.title]}>{resolvedTitle}</Text>
      {message ? (
        <Text style={[typography.bodySmall, styles.message]}>{message}</Text>
      ) : null}
      {onAction ? (
        <AppButton
          label={actionLabel ?? (mode === 'error' ? 'Try Again' : 'Reset')}
          onPress={onAction}
          variant={mode === 'error' ? 'primary' : 'outline'}
          iconName={mode === 'error' ? 'refresh-cw' : 'rotate-ccw'}
          style={styles.actionButton}
        />
      ) : null}
    </View>
  );
};

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.xl,
    },
    iconCircle: {
      width: 64,
      height: 64,
      borderRadius: radii.pill,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.md,
    },
    errorCircle: {
      backgroundColor: colors.dangerSoft,
    },
    emptyCircle: {
      backgroundColor: colors.surfaceAlt,
    },
    title: {
      color: colors.textPrimary,
      textAlign: 'center',
      marginBottom: spacing.xs,
    },
    message: {
      color: colors.textSecondary,
      textAlign: 'center',
      maxWidth: 300,
      marginTop: spacing.xs,
    },
    actionButton: {
      marginTop: spacing.lg,
      minWidth: 150,
    },
  });
