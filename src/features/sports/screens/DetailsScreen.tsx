import React from 'react';
import { StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../../../navigation/types';
import { StateView } from '../../../shared/components/StateView';
import { colors } from '../../../theme';

type Props = NativeStackScreenProps<HomeStackParamList, 'Details'>;

export const DetailsScreen: React.FC<Props> = ({ route }) => {
  const { itemId } = route.params;

  return (
    <View style={styles.container}>
      <StateView
        mode="empty"
        iconName="info"
        title={`Team Details (#${itemId})`}
        message="Details fetching from TheSportsDB and favourite toggle will be implemented in the Sports feature step."
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});

