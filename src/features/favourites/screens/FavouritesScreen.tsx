import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StateView } from '../../../shared/components/StateView';
import { colors } from '../../../theme';

export const FavouritesScreen: React.FC = () => {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StateView
        mode="empty"
        iconName="heart"
        title="No Favourites Yet"
        message="Your saved teams will appear here and persist across restarts once the Favourites feature is added."
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});

