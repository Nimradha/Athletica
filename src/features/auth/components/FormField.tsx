import React, { useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { Control, Controller, FieldValues, Path } from 'react-hook-form';
import Feather from 'react-native-vector-icons/Feather';
import {
  radii,
  spacing,
  ThemeColors,
  touchTarget,
  typography,
  useTheme,
} from '../../../theme';

interface FormFieldProps<T extends FieldValues>
  extends Omit<TextInputProps, 'value' | 'onChangeText' | 'onBlur'> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  iconName: string;
  errorMessage?: string;
  isPassword?: boolean;
}

export function FormField<T extends FieldValues>({
  control,
  name,
  label,
  iconName,
  errorMessage,
  isPassword = false,
  ...inputProps
}: FormFieldProps<T>) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [hidePassword, setHidePassword] = useState(isPassword);

  return (
    <View style={styles.container}>
      <Text style={[typography.label, styles.label]}>{label}</Text>
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, onBlur, value } }) => (
          <View
            style={[
              styles.inputWrapper,
              errorMessage ? styles.inputError : undefined,
            ]}>
            <Feather
              name={iconName}
              size={18}
              color={errorMessage ? colors.danger : colors.textMuted}
              style={styles.leftIcon}
            />
            <TextInput
              style={[typography.body, styles.input]}
              placeholderTextColor={colors.textMuted}
              value={typeof value === 'string' ? value : ''}
              onChangeText={onChange}
              onBlur={onBlur}
              secureTextEntry={hidePassword}
              autoCapitalize="none"
              autoCorrect={false}
              {...inputProps}
            />
            {isPassword ? (
              <Pressable
                onPress={() => setHidePassword(prev => !prev)}
                accessibilityRole="button"
                accessibilityLabel={
                  hidePassword ? 'Show password' : 'Hide password'
                }
                style={styles.eyeButton}>
                <Feather
                  name={hidePassword ? 'eye' : 'eye-off'}
                  size={18}
                  color={colors.textMuted}
                />
              </Pressable>
            ) : null}
          </View>
        )}
      />
      {errorMessage ? (
        <View style={styles.errorRow}>
          <Feather name="alert-circle" size={14} color={colors.danger} />
          <Text style={[typography.caption, styles.errorText]}>
            {errorMessage}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      marginBottom: spacing.md,
    },
    label: {
      color: colors.textPrimary,
      marginBottom: spacing.xs,
    },
    inputWrapper: {
      minHeight: touchTarget,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1.5,
      borderColor: colors.border,
      borderRadius: radii.md,
      paddingLeft: spacing.md,
      paddingRight: spacing.xs,
    },
    inputError: {
      borderColor: colors.danger,
    },
    leftIcon: {
      marginRight: spacing.sm,
    },
    input: {
      flex: 1,
      color: colors.textPrimary,
      paddingVertical: spacing.sm,
    },
    eyeButton: {
      minWidth: touchTarget,
      minHeight: touchTarget,
      alignItems: 'center',
      justifyContent: 'center',
    },
    errorRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: spacing.xs,
    },
    errorText: {
      color: colors.danger,
      marginLeft: spacing.xs,
      flex: 1,
    },
  });
