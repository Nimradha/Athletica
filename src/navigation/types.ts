import { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: { prefillUsername?: string; registered?: boolean } | undefined;
  Register: undefined;
};

export type HomeStackParamList = {
  Home: undefined;
  Details: { itemId: string };
};

export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  FavouritesTab: undefined;
};

