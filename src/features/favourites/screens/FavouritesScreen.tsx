import React, { useMemo } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { MainTabParamList } from '../../../navigation/types';
import { IconButton } from '../../../shared/components/IconButton';
import { StateView } from '../../../shared/components/StateView';
import {
  layout,
  spacing,
  ThemeColors,
  typography,
  useTheme,
} from '../../../theme';
import { SportCard } from '../../sports/components/SportCard';
import { SportTeam } from '../../sports/types/sports.types';
import {
  clearFavouritesAndPersist,
  removeFavouriteAndPersist,
  selectFavourites,
} from '../store/favouritesSlice';

type Props = BottomTabScreenProps<MainTabParamList, 'FavouritesTab'>;

export const FavouritesScreen: React.FC<Props> = ({ navigation }) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const dispatch = useAppDispatch();
  const favourites = useAppSelector(selectFavourites);
  const { width } = useWindowDimensions();

  const numColumns = width >= layout.tabletBreakpoint ? 2 : 1;

  const handleOpenDetails = (itemId: string) => {
    navigation.navigate('HomeTab', {
      screen: 'Details',
      params: { itemId },
    });
  };

  const handleRemoveFavourite = (team: SportTeam) => {
    dispatch(removeFavouriteAndPersist(team.id));
  };

  const handleClearAll = () => {
    Alert.alert(
      'Clear All Favourites',
      'Remove all saved teams from your favourites list?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => {
            dispatch(clearFavouritesAndPersist());
          },
        },
      ],
    );
  };

  const renderItem = ({ item }: { item: SportTeam }) => (
    <View style={numColumns > 1 ? styles.gridCell : undefined}>
      <SportCard
        team={item}
        onPress={handleOpenDetails}
        isFavourite
        onToggleFavourite={handleRemoveFavourite}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={[typography.caption, styles.eyebrow]}>
            Athletica · Saved
          </Text>
          <Text style={[typography.h2, styles.title]}>Favourites</Text>
          <Text style={[typography.caption, styles.countText]}>
            {favourites.length === 1
              ? '1 saved team'
              : `${favourites.length} saved teams`}
          </Text>
        </View>

        {favourites.length > 0 ? (
          <IconButton
            iconName="trash-2"
            onPress={handleClearAll}
            accessibilityLabel="Clear all favourites"
            color={colors.danger}
            backgroundColor={colors.dangerSoft}
          />
        ) : null}
      </View>

      <FlatList
        key={`fav-columns-${numColumns}`}
        data={favourites}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        numColumns={numColumns}
        columnWrapperStyle={numColumns > 1 ? styles.gridRow : undefined}
        contentContainerStyle={[
          styles.listContent,
          favourites.length === 0 && styles.emptyListContent,
        ]}
        ListEmptyComponent={
          <StateView
            mode="empty"
            iconName="heart"
            title="No favourites yet"
            message="Tap the heart icon on any team in Discover or Details to save it here."
            actionLabel="Explore Teams"
            onAction={() =>
              navigation.navigate('HomeTab', { screen: 'Home' })
            }
          />
        }
      />
    </SafeAreaView>
  );
};

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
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
    eyebrow: {
      color: colors.accent,
      textTransform: 'uppercase',
      letterSpacing: 0.7,
      fontWeight: '600',
    },
    title: {
      color: colors.textPrimary,
      marginTop: 2,
    },
    countText: {
      color: colors.textMuted,
      marginTop: 2,
    },
    listContent: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      paddingBottom: spacing.xl,
    },
    emptyListContent: {
      flexGrow: 1,
    },
    gridRow: {
      gap: spacing.md,
    },
    gridCell: {
      flex: 1,
    },
  });
