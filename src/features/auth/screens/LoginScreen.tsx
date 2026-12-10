import React, { useEffect, useState } from 'react';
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
import { useAppDispatch } from '../../../app/hooks';
import { AuthStackParamList } from '../../../navigation/types';
import { AppButton } from '../../../shared/components/AppButton';
import { colors, radii, spacing, touchTarget, typography } from '../../../theme';
import { useLoginMutation } from '../api/authApi';
import { FormField } from '../components/FormField';
import { LoginFormValues, loginSchema } from '../schemas/authSchemas';
import { persistAuthSession } from '../store/authSlice';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

function extractErrorMessage(err: unknown): string {
  if (
    typeof err === 'object' &&
    err !== null &&
    'data' in err &&
    typeof (err as { data?: { message?: string } }).data?.message === 'string'
  ) {
    return (err as { data: { message: string } }).data.message;
  }
  return 'Unable to sign in. Please check your credentials and connection.';
}

export const LoginScreen: React.FC<Props> = ({ navigation, route }) => {
  const dispatch = useAppDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const [apiError, setApiError] = useState<string | null>(null);

  const prefillUsername = route.params?.prefillUsername;
  const justRegistered = route.params?.registered;

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: prefillUsername ?? '',
      password: '',
    },
  });

  useEffect(() => {
    if (prefillUsername) {
      setValue('username', prefillUsername);
    }
  }, [prefillUsername, setValue]);

  const onSubmit = async (values: LoginFormValues) => {
    setApiError(null);
    try {
      const response = await login({
        username: values.username.trim(),
        password: values.password,
      }).unwrap();

      const token = response.accessToken ?? response.token;
      if (!token) {
        setApiError('Authentication succeeded without a valid access token.');
        return;
      }

      await dispatch(
        persistAuthSession({
          token,
          user: {
            id: response.id,
            username: response.username,
            email: response.email,
            firstName: response.firstName,
            lastName: response.lastName,
            image: response.image,
          },
        }),
      ).unwrap();
    } catch (err) {
      setApiError(extractErrorMessage(err));
    }
  };

  const fillDemoAccount = () => {
    setApiError(null);
    setValue('username', 'emilys', { shouldValidate: true });
    setValue('password', 'emilyspass', { shouldValidate: true });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <View style={styles.logoBadge}>
              <Feather name="award" size={28} color={colors.textInverse} />
            </View>
            <Text style={[typography.h1, styles.brand]}>Athletica</Text>
            <Text style={[typography.body, styles.subtitle]}>
              Discover sports teams, smart search leagues, and track your
              favourites.
            </Text>
          </View>

          {justRegistered ? (
            <View style={styles.successBanner}>
              <Feather name="check-circle" size={18} color={colors.success} />
              <Text style={[typography.bodySmall, styles.successText]}>
                Account created! Sign in with a DummyJSON account to continue.
              </Text>
            </View>
          ) : null}

          {apiError ? (
            <View style={styles.errorBanner}>
              <Feather name="alert-triangle" size={18} color={colors.danger} />
              <Text style={[typography.bodySmall, styles.errorBannerText]}>
                {apiError}
              </Text>
            </View>
          ) : null}

          <View style={styles.card}>
            <Text style={[typography.h2, styles.cardTitle]}>Sign In</Text>

            <FormField
              control={control}
              name="username"
              label="Username"
              iconName="user"
              placeholder="e.g. emilys"
              returnKeyType="next"
              errorMessage={errors.username?.message}
            />

            <FormField
              control={control}
              name="password"
              label="Password"
              iconName="lock"
              placeholder="Enter your password"
              isPassword
              returnKeyType="done"
              onSubmitEditing={() => {
                handleSubmit(onSubmit)();
              }}
              errorMessage={errors.password?.message}
            />

            <AppButton
              label="Sign In"
              iconName="log-in"
              loading={isLoading}
              onPress={handleSubmit(onSubmit)}
              style={styles.submitButton}
            />

            <Pressable
              onPress={fillDemoAccount}
              accessibilityRole="button"
              style={styles.demoChip}>
              <Feather name="zap" size={15} color={colors.accent} />
              <Text style={[typography.caption, styles.demoText]}>
                Use DummyJSON demo account (emilys / emilyspass)
              </Text>
            </Pressable>
          </View>

          <View style={styles.footer}>
            <Text style={[typography.bodySmall, styles.footerText]}>
              New to Athletica?
            </Text>
            <Pressable
              onPress={() => navigation.navigate('Register')}
              accessibilityRole="button"
              style={styles.linkButton}>
              <Text style={[typography.label, styles.linkText]}>
                Create an account
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logoBadge: {
    width: 60,
    height: 60,
    borderRadius: radii.lg,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  brand: {
    color: colors.textPrimary,
  },
  subtitle: {
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
    maxWidth: 320,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  cardTitle: {
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },
  submitButton: {
    marginTop: spacing.sm,
  },
  demoChip: {
    minHeight: touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.accentSoft,
    borderRadius: radii.md,
  },
  demoText: {
    color: colors.primary,
    marginLeft: spacing.xs,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accentSoft,
    borderRadius: radii.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  successText: {
    color: colors.primary,
    marginLeft: spacing.sm,
    flex: 1,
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

