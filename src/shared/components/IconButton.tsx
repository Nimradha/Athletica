import React from 'react';
import { Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { radii, touchTarget, useTheme } from '../../theme';

interface IconButtonProps {
  iconName: string;
  onPress: () => void;
  accessibilityLabel: string;
  color?: string;
  size?: number;
  backgroundColor?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const IconButton: React.FC<IconButtonProps> = ({
  iconName,
  onPress,
  accessibilityLabel,
  color,
  size = 20,
  backgroundColor = 'transparent',
  style,
  testID,
}) => {
  const { colors } = useTheme();
  const iconColor = color ?? colors.textPrimary;

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={4}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor },
        pressed && styles.pressed,
        style,
      ]}>
      <Feather name={iconName} size={size} color={iconColor} />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    minWidth: touchTarget,
    minHeight: touchTarget,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
