import React, { useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { IconButton } from '../../../shared/components/IconButton';
import { truncateText } from '../../../shared/utils/filterHelpers';
import {
  radii,
  spacing,
  ThemeColors,
  typography,
  useTheme,
} from '../../../theme';
import { SportTeam } from '../types/sports.types';

interface SportCardProps {
  team: SportTeam;
  onPress: (teamId: string) => void;
  isFavourite?: boolean;
  onToggleFavourite?: (team: SportTeam) => void;
}

export const SportCard: React.FC<SportCardProps> = ({
  team,
  onPress,
  isFavourite = false,
  onToggleFavourite,
}) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <Pressable
      onPress={() => onPress(team.id)}
      accessibilityRole="button"
      accessibilityLabel={`Open details for ${team.name}`}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
      <View style={styles.topRow}>
        <View style={styles.badgeContainer}>
          {team.badgeUrl && !imageFailed ? (
            <Image
              source={{ uri: team.badgeUrl }}
              style={styles.badgeImage}
              resizeMode="contain"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <Feather name="shield" size={26} color={colors.accent} />
          )}
        </View>

        <View style={styles.headerInfo}>
          <Text style={[typography.h3, styles.title]} numberOfLines={1}>
            {team.name}
          </Text>
          <View style={styles.metaRow}>
            <View style={styles.sportPill}>
              <Text style={[typography.caption, styles.sportPillText]}>
                {team.sport}
              </Text>
            </View>
            <Text
              style={[typography.caption, styles.countryText]}
              numberOfLines={1}>
              {team.country}
            </Text>
          </View>
          <Text style={[typography.bodySmall, styles.league]} numberOfLines={1}>
            {team.league}
          </Text>
        </View>

        {onToggleFavourite ? (
          <IconButton
            iconName="heart"
            onPress={() => onToggleFavourite(team)}
            accessibilityLabel={
              isFavourite
                ? `Remove ${team.name} from favourites`
                : `Add ${team.name} to favourites`
            }
            color={isFavourite ? colors.danger : colors.textMuted}
            backgroundColor={
              isFavourite ? colors.dangerSoft : colors.surfaceAlt
            }
            size={18}
          />
        ) : (
          <View style={styles.chevronWrap}>
            <Feather
              name="chevron-right"
              size={20}
              color={colors.textMuted}
            />
          </View>
        )}
      </View>

      <Text style={[typography.bodySmall, styles.description]} numberOfLines={2}>
        {truncateText(team.description, 110)}
      </Text>

      {team.stadium ? (
        <View style={styles.footerRow}>
          <Feather name="map-pin" size={13} color={colors.textMuted} />
          <Text
            style={[typography.caption, styles.stadiumText]}
            numberOfLines={1}>
            {team.stadium}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
};

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    card: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: radii.lg,
      padding: spacing.md,
      borderWidth: 1,
      borderColor: colors.borderLight,
      marginBottom: spacing.md,
    },
    cardPressed: {
      opacity: 0.9,
      borderColor: colors.accent,
    },
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    badgeContainer: {
      width: 56,
      height: 56,
      borderRadius: radii.md,
      backgroundColor: colors.surfaceAlt,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.xs,
      marginRight: spacing.md,
    },
    badgeImage: {
      width: 46,
      height: 46,
    },
    headerInfo: {
      flex: 1,
      marginRight: spacing.xs,
    },
    title: {
      color: colors.textPrimary,
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: spacing.xs,
      gap: spacing.sm,
    },
    sportPill: {
      backgroundColor: colors.accentSoft,
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      borderRadius: radii.pill,
    },
    sportPillText: {
      color: colors.primary,
      fontWeight: '600',
    },
    countryText: {
      color: colors.textMuted,
      flexShrink: 1,
    },
    league: {
      color: colors.textSecondary,
      marginTop: spacing.xs,
    },
    chevronWrap: {
      paddingLeft: spacing.xs,
    },
    description: {
      color: colors.textSecondary,
      marginTop: spacing.sm,
    },
    footerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: spacing.sm,
      paddingTop: spacing.sm,
      borderTopWidth: 1,
      borderTopColor: colors.borderLight,
    },
    stadiumText: {
      color: colors.textMuted,
      marginLeft: spacing.xs,
      flex: 1,
    },
  });
