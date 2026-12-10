import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { logoutUser } from '../../auth/store/authSlice';
import { IconButton } from '../../../shared/components/IconButton';
import { formatDisplayName } from '../../../shared/utils/filterHelpers';
import { colors, radii, spacing, typography } from '../../../theme';

export const HomeScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);

  const displayName = formatDisplayName(
    user?.firstName,
    user?.lastName,
    user?.username,
  );

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out of Athletica?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => {
          dispatch(logoutUser());
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={[typography.caption, styles.greeting]}>
            Welcome back
          </Text>
          <Text style={[typography.h2, styles.userName]} numberOfLines={1}>
            {displayName}
          </Text>
        </View>
        <IconButton
          iconName="log-out"
          onPress={handleLogout}
          accessibilityLabel="Sign out"
          color={colors.danger}
          backgroundColor={colors.dangerSoft}
        />
      </View>

      <View style={styles.content}>
        <View style={styles.placeholderCard}>
          <View style={styles.iconCircle}>
            <Feather name="compass" size={28} color={colors.accent} />
          </View>
          <Text style={[typography.h3, styles.placeholderTitle]}>
            Athletica Sports Discovery
          </Text>
          <Text style={[typography.bodySmall, styles.placeholderSubtitle]}>
            Signed in as @{user?.username}. Sports catalog, smart debounced
            search, and filter chips will be added here next.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  headerLeft: {
    flex: 1,
    marginRight: spacing.md,
  },
  greeting: {
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  userName: {
    color: colors.textPrimary,
    marginTop: 2,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  placeholderCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: radii.pill,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  placeholderTitle: {
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  placeholderSubtitle: {
    color: colors.textSecondary,
    textAlign: 'center',
  },
});

