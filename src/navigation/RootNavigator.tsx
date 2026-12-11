import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { hydrateAuth } from '../features/auth/store/authSlice';
import { hydrateFavourites } from '../features/favourites/store/favouritesSlice';
import { StateView } from '../shared/components/StateView';
import { useTheme } from '../theme';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';

export const RootNavigator: React.FC = () => {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const { token, user, isHydrated } = useAppSelector(state => state.auth);

  useEffect(() => {
    dispatch(hydrateAuth());
    dispatch(hydrateFavourites());
  }, [dispatch]);

  if (!isHydrated) {
    return (
      <View style={[styles.splash, { backgroundColor: colors.background }]}>
        <StateView mode="loading" message="Restoring your session..." />
      </View>
    );
  }

  return token && user ? <MainTabNavigator /> : <AuthNavigator />;
};

const styles = StyleSheet.create({
  splash: {
    flex: 1,
  },
});
