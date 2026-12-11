import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Feather from 'react-native-vector-icons/Feather';
import { useAppSelector } from '../app/hooks';
import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import { selectFavouritesCount } from '../features/favourites/store/favouritesSlice';
import { spacing, useTheme } from '../theme';
import { HomeStackNavigator } from './HomeStackNavigator';
import { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const renderHomeIcon = ({ color, size }: { color: string; size: number }) => (
  <Feather name="compass" size={size} color={color} />
);

const renderFavouritesIcon = ({
  color,
  size,
}: {
  color: string;
  size: number;
}) => <Feather name="heart" size={size} color={color} />;

export const MainTabNavigator: React.FC = () => {
  const { colors } = useTheme();
  const favouritesCount = useAppSelector(selectFavouritesCount);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.borderLight,
          minHeight: 60,
          paddingBottom: spacing.xs,
          paddingTop: spacing.xs,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}>
      <Tab.Screen
        name="HomeTab"
        component={HomeStackNavigator}
        options={{
          title: 'Discover',
          tabBarIcon: renderHomeIcon,
        }}
      />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesScreen}
        options={{
          title: 'Favourites',
          tabBarIcon: renderFavouritesIcon,
          tabBarBadge: favouritesCount > 0 ? favouritesCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: colors.accent,
            color: colors.textInverse,
            fontSize: 11,
            fontWeight: '700',
          },
        }}
      />
    </Tab.Navigator>
  );
};
