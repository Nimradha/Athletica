import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  StyleSheet,
  Switch,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Feather from 'react-native-vector-icons/Feather';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { HomeStackParamList } from '../../../navigation/types';
import { IconButton } from '../../../shared/components/IconButton';
import { StateView } from '../../../shared/components/StateView';
import {
  filterTeams,
  formatDisplayName,
} from '../../../shared/utils/filterHelpers';
import {
  layout,
  radii,
  spacing,
  ThemeColors,
  touchTarget,
  typography,
  useTheme,
} from '../../../theme';
import { logoutUser } from '../../auth/store/authSlice';
import {
  selectFavourites,
  toggleFavouriteAndPersist,
} from '../../favourites/store/favouritesSlice';
import {
  useGetFeaturedTeamsQuery,
  useSearchTeamsQuery,
} from '../api/sportsApi';
import { FilterChips } from '../components/FilterChips';
import { SearchBar } from '../components/SearchBar';
import { SportCard } from '../components/SportCard';
import { useDebounce } from '../hooks/useDebounce';
import {
  SPORT_FILTER_CHIPS,
  SportFilter,
  SportTeam,
} from '../types/sports.types';

type Props = NativeStackScreenProps<HomeStackParamList, 'Home'>;

export const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const { colors, isDark, toggleTheme } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);
  const favourites = useAppSelector(selectFavourites);
  const { width } = useWindowDimensions();

  const favouriteIds = useMemo(
    () => new Set(favourites.map(item => item.id)),
    [favourites],
  );

  const [searchInput, setSearchInput] = useState('');
  const [selectedSport, setSelectedSport] = useState<SportFilter>('All');
  const [menuVisible, setMenuVisible] = useState(false);

  const debouncedQuery = useDebounce(searchInput, 400);
  const trimmedDebounced = debouncedQuery.trim();
  const isRemoteSearch = trimmedDebounced.length >= 2;
  const isDebouncing = searchInput.trim() !== trimmedDebounced;

  const {
    data: featuredTeams = [],
    isLoading: isFeaturedLoading,
    isFetching: isFeaturedFetching,
    isError: isFeaturedError,
    refetch: refetchFeatured,
  } = useGetFeaturedTeamsQuery();

  const {
    data: searchResults = [],
    isLoading: isSearchLoading,
    isFetching: isSearchFetching,
    isError: isSearchError,
    refetch: refetchSearch,
  } = useSearchTeamsQuery(trimmedDebounced, {
    skip: !isRemoteSearch,
  });

  const availableChips = useMemo(() => {
    const dynamicSports = new Set<string>(SPORT_FILTER_CHIPS);
    for (const team of featuredTeams) {
      if (team.sport) {
        dynamicSports.add(team.sport);
      }
    }
    return Array.from(dynamicSports);
  }, [featuredTeams]);

  const displayedTeams = useMemo(() => {
    if (!isRemoteSearch) {
      return filterTeams(featuredTeams, selectedSport, trimmedDebounced);
    }

    const merged = new Map<string, SportTeam>();
    for (const team of searchResults) {
      merged.set(team.id, team);
    }
    for (const team of filterTeams(featuredTeams, 'All', trimmedDebounced)) {
      if (!merged.has(team.id)) {
        merged.set(team.id, team);
      }
    }

    return filterTeams(Array.from(merged.values()), selectedSport, '');
  }, [
    featuredTeams,
    isRemoteSearch,
    searchResults,
    selectedSport,
    trimmedDebounced,
  ]);

  const isLoading = isRemoteSearch ? isSearchLoading : isFeaturedLoading;
  const isFetching = isRemoteSearch ? isSearchFetching : isFeaturedFetching;
  const isError = isRemoteSearch ? isSearchError : isFeaturedError;
  const handleRetry = () => {
    if (isRemoteSearch) {
      refetchSearch();
    } else {
      refetchFeatured();
    }
  };

  const hasActiveFilters =
    searchInput.trim().length > 0 || selectedSport !== 'All';

  const handleClearFilters = () => {
    setSearchInput('');
    setSelectedSport('All');
  };

  const handleOpenDetails = (itemId: string) => {
    navigation.navigate('Details', { itemId });
  };

  const handleToggleFavourite = (team: SportTeam) => {
    dispatch(toggleFavouriteAndPersist(team));
  };

  const handleLogout = () => {
    setMenuVisible(false);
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

  const displayName = formatDisplayName(
    user?.firstName,
    user?.lastName,
    user?.username,
  );

  const numColumns = width >= layout.tabletBreakpoint ? 2 : 1;

  const renderItem = ({ item }: { item: SportTeam }) => (
    <View style={numColumns > 1 ? styles.gridCell : undefined}>
      <SportCard
        team={item}
        onPress={handleOpenDetails}
        isFavourite={favouriteIds.has(item.id)}
        onToggleFavourite={handleToggleFavourite}
      />
    </View>
  );

  const emptyMessage = (() => {
    if (trimmedDebounced && selectedSport !== 'All') {
      return `No Sri Lanka ${selectedSport} teams matched "${trimmedDebounced}". Try another search or switch sport chips.`;
    }
    if (trimmedDebounced) {
      return `No Sri Lanka teams matched "${trimmedDebounced}". Try searching a Sri Lankan team or league name.`;
    }
    if (selectedSport !== 'All') {
      return `No Sri Lanka ${selectedSport} teams available right now.`;
    }
    return 'No Sri Lanka sports teams found. Pull down or tap refresh to try again.';
  })();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={[typography.caption, styles.greeting]}>
            Athletica · Sri Lanka Sports
          </Text>
          <Text style={[typography.h2, styles.userName]} numberOfLines={1}>
            Hi, {displayName}
          </Text>
        </View>
        <IconButton
          iconName="menu"
          onPress={() => setMenuVisible(true)}
          accessibilityLabel="Open menu"
          color={colors.textPrimary}
          backgroundColor={colors.surfaceAlt}
        />
      </View>

      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}>
        <Pressable
          style={styles.menuBackdrop}
          onPress={() => setMenuVisible(false)}>
          <Pressable style={styles.menuCard} onPress={() => {}}>
            <View style={styles.menuUserSection}>
              <Text style={[typography.label, styles.menuUserName]}>
                {displayName}
              </Text>
              {user?.username ? (
                <Text style={[typography.caption, styles.menuUserHandle]}>
                  @{user.username}
                </Text>
              ) : null}
            </View>
            <View style={styles.menuDivider} />
            <Pressable
              onPress={toggleTheme}
              accessibilityRole="switch"
              accessibilityState={{ checked: isDark }}
              accessibilityLabel="Toggle dark mode"
              style={({ pressed }) => [
                styles.menuItem,
                styles.themeRow,
                pressed && styles.menuItemNeutralPressed,
              ]}>
              <View style={styles.themeRowLeft}>
                <Feather
                  name={isDark ? 'sun' : 'moon'}
                  size={18}
                  color={colors.accent}
                />
                <Text style={[typography.label, styles.menuItemLabel]}>
                  Dark Mode
                </Text>
              </View>
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{
                  false: colors.border,
                  true: colors.accent,
                }}
                thumbColor={colors.textInverse}
              />
            </Pressable>
            <View style={styles.menuDivider} />
            <Pressable
              onPress={handleLogout}
              accessibilityRole="button"
              accessibilityLabel="Logout"
              style={({ pressed }) => [
                styles.menuItem,
                pressed && styles.menuItemPressed,
              ]}>
              <Feather name="log-out" size={18} color={colors.danger} />
              <Text style={[typography.label, styles.logoutLabel]}>Logout</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      <View style={styles.controls}>
        <SearchBar
          value={searchInput}
          onChangeText={setSearchInput}
          onClear={() => setSearchInput('')}
          placeholder="Search Sri Lanka teams, leagues..."
          isSearching={isDebouncing || (isRemoteSearch && isSearchFetching)}
        />
        <FilterChips
          selected={selectedSport}
          onSelect={setSelectedSport}
          chips={availableChips}
        />
        <View style={styles.statusRow}>
          <Text style={[typography.caption, styles.statusText]}>
            {isDebouncing
              ? 'Waiting to search...'
              : isRemoteSearch
                ? `Search results for "${trimmedDebounced}" (${displayedTeams.length})`
                : `${displayedTeams.length} teams · ${selectedSport}`}
          </Text>
        </View>
      </View>

      {isLoading ? (
        <StateView
          mode="loading"
          message={
            isRemoteSearch
              ? `Searching for "${trimmedDebounced}"...`
              : 'Loading sports teams...'
          }
        />
      ) : isError ? (
        <StateView
          mode="error"
          title="Couldn't load sports data"
          message="Please check your internet connection and try again."
          actionLabel="Retry"
          onAction={handleRetry}
        />
      ) : (
        <FlatList
          key={`columns-${numColumns}`}
          data={displayedTeams}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          numColumns={numColumns}
          columnWrapperStyle={numColumns > 1 ? styles.gridRow : undefined}
          contentContainerStyle={[
            styles.listContent,
            displayedTeams.length === 0 && styles.emptyListContent,
          ]}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={handleRetry}
              tintColor={colors.accent}
              colors={[colors.accent]}
            />
          }
          ListEmptyComponent={
            <StateView
              mode="empty"
              iconName="search"
              title="No matching teams"
              message={emptyMessage}
              actionLabel={hasActiveFilters ? 'Clear Filters' : 'Refresh'}
              onAction={hasActiveFilters ? handleClearFilters : handleRetry}
            />
          }
        />
      )}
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
    greeting: {
      color: colors.accent,
      textTransform: 'uppercase',
      letterSpacing: 0.7,
      fontWeight: '600',
    },
    userName: {
      color: colors.textPrimary,
      marginTop: 2,
    },
    controls: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      paddingBottom: spacing.xs,
      backgroundColor: colors.background,
      gap: spacing.sm,
    },
    statusRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    statusText: {
      color: colors.textMuted,
    },
    listContent: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.xs,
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
    menuBackdrop: {
      flex: 1,
      backgroundColor: colors.overlay,
      alignItems: 'flex-end',
      paddingTop: 68,
      paddingRight: spacing.lg,
    },
    menuCard: {
      width: 230,
      backgroundColor: colors.surface,
      borderRadius: radii.md,
      borderWidth: 1,
      borderColor: colors.borderLight,
      overflow: 'hidden',
      elevation: 6,
    },
    menuUserSection: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
    },
    menuUserName: {
      color: colors.textPrimary,
    },
    menuUserHandle: {
      color: colors.textMuted,
      marginTop: 2,
    },
    menuDivider: {
      height: 1,
      backgroundColor: colors.borderLight,
    },
    menuItem: {
      minHeight: touchTarget,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing.md,
      gap: spacing.sm,
    },
    themeRow: {
      justifyContent: 'space-between',
    },
    themeRowLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    menuItemLabel: {
      color: colors.textPrimary,
    },
    menuItemNeutralPressed: {
      backgroundColor: colors.surfaceAlt,
    },
    menuItemPressed: {
      backgroundColor: colors.dangerSoft,
    },
    logoutLabel: {
      color: colors.danger,
    },
  });
