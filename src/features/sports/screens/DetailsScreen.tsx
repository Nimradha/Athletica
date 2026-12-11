import React, { useCallback, useLayoutEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Feather from 'react-native-vector-icons/Feather';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { HomeStackParamList } from '../../../navigation/types';
import { AppButton } from '../../../shared/components/AppButton';
import { IconButton } from '../../../shared/components/IconButton';
import { StateView } from '../../../shared/components/StateView';
import {
  layout,
  radii,
  spacing,
  ThemeColors,
  typography,
  useTheme,
} from '../../../theme';
import {
  selectIsFavourite,
  toggleFavouriteAndPersist,
} from '../../favourites/store/favouritesSlice';
import { useGetTeamByIdQuery } from '../api/sportsApi';

type Props = NativeStackScreenProps<HomeStackParamList, 'Details'>;

interface FactItemProps {
  icon: string;
  label: string;
  value: string;
  colors: ThemeColors;
  styles: ReturnType<typeof createStyles>;
}

const FactItem: React.FC<FactItemProps> = ({
  icon,
  label,
  value,
  colors,
  styles,
}) => (
  <View style={styles.factCard}>
    <View style={styles.factHeader}>
      <Feather name={icon} size={15} color={colors.accent} />
      <Text style={[typography.caption, styles.factLabel]}>{label}</Text>
    </View>
    <Text style={[typography.label, styles.factValue]} numberOfLines={2}>
      {value}
    </Text>
  </View>
);

export const DetailsScreen: React.FC<Props> = ({ navigation, route }) => {
  const { itemId } = route.params;
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const dispatch = useAppDispatch();
  const isFavourite = useAppSelector(state => selectIsFavourite(state, itemId));

  const {
    data: team,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetTeamByIdQuery(itemId);

  const [badgeFailed, setBadgeFailed] = useState(false);
  const [bannerFailed, setBannerFailed] = useState(false);

  const handleToggleFavourite = useCallback(() => {
    if (!team) {
      return;
    }
    dispatch(toggleFavouriteAndPersist(team));
  }, [dispatch, team]);

  const renderHeaderFavourite = useCallback(() => {
    if (!team) {
      return null;
    }
    return (
      <IconButton
        iconName="heart"
        onPress={handleToggleFavourite}
        accessibilityLabel={
          isFavourite
            ? `Remove ${team.name} from favourites`
            : `Add ${team.name} to favourites`
        }
        color={isFavourite ? colors.danger : colors.textSecondary}
        backgroundColor={isFavourite ? colors.dangerSoft : 'transparent'}
        size={20}
      />
    );
  }, [colors.danger, colors.dangerSoft, colors.textSecondary, handleToggleFavourite, isFavourite, team]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: team?.name ?? 'Team Details',
      headerRight: renderHeaderFavourite,
    });
  }, [navigation, renderHeaderFavourite, team?.name]);

  const handleOpenWebsite = async (rawUrl: string) => {
    const normalized = rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`;
    try {
      const supported = await Linking.canOpenURL(normalized);
      if (supported) {
        await Linking.openURL(normalized);
      } else {
        Alert.alert('Unable to open link', normalized);
      }
    } catch {
      Alert.alert('Unable to open link', 'Please try again later.');
    }
  };

  if (isLoading) {
    return (
      <View style={styles.stateContainer}>
        <StateView mode="loading" message="Loading team details..." />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.stateContainer}>
        <StateView
          mode="error"
          title="Couldn't load team details"
          message="Please check your connection and try again."
          actionLabel="Retry"
          onAction={() => {
            refetch();
          }}
        />
      </View>
    );
  }

  if (!team) {
    return (
      <View style={styles.stateContainer}>
        <StateView
          mode="empty"
          iconName="alert-circle"
          title="Team not found"
          message={`We couldn't find a team with ID #${itemId}.`}
          actionLabel="Go Back"
          onAction={() => navigation.goBack()}
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={isFetching && !isLoading}
          onRefresh={() => {
            refetch();
          }}
          tintColor={colors.accent}
          colors={[colors.accent]}
        />
      }>
      <View style={styles.heroCard}>
        {team.bannerUrl && !bannerFailed ? (
          <Image
            source={{ uri: team.bannerUrl }}
            style={styles.bannerImage}
            resizeMode="cover"
            onError={() => setBannerFailed(true)}
          />
        ) : (
          <View style={styles.bannerFallback} />
        )}

        <View style={styles.heroBody}>
          <View style={styles.badgeWrapper}>
            {team.badgeUrl && !badgeFailed ? (
              <Image
                source={{ uri: team.badgeUrl }}
                style={styles.badgeImage}
                resizeMode="contain"
                onError={() => setBadgeFailed(true)}
              />
            ) : (
              <Feather name="shield" size={40} color={colors.accent} />
            )}
          </View>

          <Text style={[typography.h1, styles.teamName]}>{team.name}</Text>

          <View style={styles.pillRow}>
            <View style={styles.sportPill}>
              <Feather name="award" size={13} color={colors.primary} />
              <Text style={[typography.caption, styles.sportPillText]}>
                {team.sport}
              </Text>
            </View>
            <View style={styles.leaguePill}>
              <Text style={[typography.caption, styles.leaguePillText]}>
                {team.league}
              </Text>
            </View>
          </View>

          <AppButton
            label={isFavourite ? 'Saved in Favourites' : 'Add to Favourites'}
            iconName="heart"
            variant={isFavourite ? 'danger' : 'primary'}
            onPress={handleToggleFavourite}
            style={styles.favouriteButton}
          />
        </View>
      </View>

      <View style={styles.factsGrid}>
        <FactItem
          icon="globe"
          label="Country"
          value={team.country}
          colors={colors}
          styles={styles}
        />
        <FactItem
          icon="calendar"
          label="Founded"
          value={team.formedYear || 'N/A'}
          colors={colors}
          styles={styles}
        />
        <FactItem
          icon="map-pin"
          label="Stadium"
          value={team.stadium || 'Not listed'}
          colors={colors}
          styles={styles}
        />
        <FactItem
          icon="users"
          label="Capacity"
          value={team.stadiumCapacity || 'Not listed'}
          colors={colors}
          styles={styles}
        />
      </View>

      {team.stadiumLocation ? (
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Feather name="navigation" size={17} color={colors.accent} />
            <Text style={[typography.h3, styles.sectionTitle]}>Location</Text>
          </View>
          <Text style={[typography.body, styles.sectionBody]}>
            {team.stadiumLocation}
          </Text>
        </View>
      ) : null}

      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Feather name="book-open" size={17} color={colors.accent} />
          <Text style={[typography.h3, styles.sectionTitle]}>About</Text>
        </View>
        <Text style={[typography.body, styles.sectionBody]}>
          {team.description?.trim() ||
            'No detailed biography is currently available for this team.'}
        </Text>
      </View>

      {team.website ? (
        <AppButton
          label="Visit Official Website"
          iconName="external-link"
          variant="outline"
          onPress={() => handleOpenWebsite(team.website!)}
          style={styles.websiteButton}
        />
      ) : null}
    </ScrollView>
  );
};

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    stateContainer: {
      flex: 1,
      backgroundColor: colors.background,
    },
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      padding: spacing.lg,
      paddingBottom: spacing.xxl,
      width: '100%',
      maxWidth: layout.contentMaxWidth,
      alignSelf: 'center',
    },
    heroCard: {
      backgroundColor: colors.surface,
      borderRadius: radii.lg,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: colors.borderLight,
      marginBottom: spacing.lg,
    },
    bannerImage: {
      width: '100%',
      height: 110,
      backgroundColor: colors.heroBanner,
    },
    bannerFallback: {
      width: '100%',
      height: 76,
      backgroundColor: colors.heroBanner,
    },
    heroBody: {
      alignItems: 'center',
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.lg,
      marginTop: -42,
    },
    badgeWrapper: {
      width: 88,
      height: 88,
      borderRadius: radii.lg,
      backgroundColor: colors.surface,
      borderWidth: 2,
      borderColor: colors.borderLight,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.sm,
      marginBottom: spacing.md,
    },
    badgeImage: {
      width: 72,
      height: 72,
    },
    teamName: {
      color: colors.textPrimary,
      textAlign: 'center',
    },
    pillRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: spacing.sm,
      marginTop: spacing.sm,
    },
    sportPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      backgroundColor: colors.accentSoft,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radii.pill,
    },
    sportPillText: {
      color: colors.primary,
      fontWeight: '600',
    },
    leaguePill: {
      backgroundColor: colors.surfaceAlt,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radii.pill,
    },
    leaguePillText: {
      color: colors.textSecondary,
    },
    favouriteButton: {
      marginTop: spacing.lg,
      alignSelf: 'stretch',
    },
    factsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.md,
      marginBottom: spacing.lg,
    },
    factCard: {
      flexBasis: '47%',
      flexGrow: 1,
      backgroundColor: colors.surface,
      borderRadius: radii.md,
      padding: spacing.md,
      borderWidth: 1,
      borderColor: colors.borderLight,
    },
    factHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      marginBottom: spacing.xs,
    },
    factLabel: {
      color: colors.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    factValue: {
      color: colors.textPrimary,
    },
    sectionCard: {
      backgroundColor: colors.surface,
      borderRadius: radii.lg,
      padding: spacing.lg,
      borderWidth: 1,
      borderColor: colors.borderLight,
      marginBottom: spacing.md,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      marginBottom: spacing.sm,
    },
    sectionTitle: {
      color: colors.textPrimary,
    },
    sectionBody: {
      color: colors.textSecondary,
    },
    websiteButton: {
      marginTop: spacing.xs,
    },
  });
