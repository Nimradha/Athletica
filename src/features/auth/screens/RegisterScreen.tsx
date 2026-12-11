import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Feather from 'react-native-vector-icons/Feather';
import { AuthStackParamList } from '../../../navigation/types';
import { AppButton } from '../../../shared/components/AppButton';
import {
  layout,
  radii,
  spacing,
  ThemeColors,
  touchTarget,
  typography,
  useTheme,
} from '../../../theme';
import { useRegisterMutation } from '../api/authApi';
import { FormField } from '../components/FormField';
import { RegisterFormValues, registerSchema } from '../schemas/authSchemas';
import { saveRegisteredAccount } from '../services/tokenStorage';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [registerUser, { isLoading }] = useRegisterMutation();
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      username: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setApiError(null);
    try {
      const created = await registerUser({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        username: values.username.trim(),
        password: values.password,
      }).unwrap();

      await saveRegisteredAccount(
        {
          id: created.id ?? Date.now(),
          firstName: values.firstName.trim(),
          lastName: values.lastName.trim(),
          email: values.email.trim(),
          username: values.username.trim(),
        },
        values.password,
      );

      navigation.navigate('Login', {
        prefillUsername: values.username.trim(),
        registered: true,
      });
    } catch {
      setApiError('Registration failed. Please check your network and retry.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          <View style={styles.contentWrap}>
            <View style={styles.header}>
              <Text style={[typography.h1, styles.title]}>Create Account</Text>
              <Text style={[typography.body, styles.subtitle]}>
                Join Athletica to explore global sports teams and save your
                favourites.
              </Text>
            </View>

            {apiError ? (
              <View style={styles.errorBanner}>
                <Feather
                  name="alert-triangle"
                  size={18}
                  color={colors.danger}
                />
                <Text style={[typography.bodySmall, styles.errorBannerText]}>
                  {apiError}
                </Text>
              </View>
            ) : null}

            <View style={styles.card}>
              <FormField
                control={control}
                name="firstName"
                label="First Name"
                iconName="user"
                placeholder="Emily"
                autoCapitalize="words"
                errorMessage={errors.firstName?.message}
              />

              <FormField
                control={control}
                name="lastName"
                label="Last Name"
                iconName="user"
                placeholder="Johnson"
                autoCapitalize="words"
                errorMessage={errors.lastName?.message}
              />

              <FormField
                control={control}
                name="email"
                label="Email"
                iconName="mail"
                placeholder="emily@example.com"
                keyboardType="email-address"
                errorMessage={errors.email?.message}
              />

              <FormField
                control={control}
                name="username"
                label="Username"
                iconName="at-sign"
                placeholder="emily_sports"
                errorMessage={errors.username?.message}
              />

              <FormField
                control={control}
                name="password"
                label="Password"
                iconName="lock"
                placeholder="At least 6 chars with letters & numbers"
                isPassword
                errorMessage={errors.password?.message}
              />

              <FormField
                control={control}
                name="confirmPassword"
                label="Confirm Password"
                iconName="shield"
                placeholder="Re-enter your password"
                isPassword
                onSubmitEditing={() => {
                  handleSubmit(onSubmit)();
                }}
                errorMessage={errors.confirmPassword?.message}
              />

              <AppButton
                label="Register"
                iconName="user-plus"
                loading={isLoading}
                onPress={handleSubmit(onSubmit)}
                style={styles.submitButton}
              />
            </View>

            <View style={styles.footer}>
              <Text style={[typography.bodySmall, styles.footerText]}>
                Already have an account?
              </Text>
              <Pressable
                onPress={() => navigation.navigate('Login')}
                accessibilityRole="button"
                style={styles.linkButton}>
                <Text style={[typography.label, styles.linkText]}>Sign In</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.authBackground,
    },
    flex: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      padding: spacing.lg,
    },
    contentWrap: {
      width: '100%',
      maxWidth: layout.authMaxWidth,
      alignSelf: 'center',
    },
    header: {
      marginBottom: spacing.lg,
    },
    title: {
      color: colors.textPrimary,
    },
    subtitle: {
      color: colors.textSecondary,
      marginTop: spacing.xs,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: radii.lg,
      padding: spacing.lg,
    },
    submitButton: {
      marginTop: spacing.sm,
    },
    errorBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.dangerSoft,
      borderRadius: radii.md,
      padding: spacing.md,
      marginBottom: spacing.md,
    },
    errorBannerText: {
      color: colors.danger,
      marginLeft: spacing.sm,
      flex: 1,
    },
    footer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: spacing.lg,
      marginBottom: spacing.lg,
    },
    footerText: {
      color: colors.textSecondary,
    },
    linkButton: {
      minHeight: touchTarget,
      justifyContent: 'center',
      paddingHorizontal: spacing.sm,
    },
    linkText: {
      color: colors.accent,
    },
  });
