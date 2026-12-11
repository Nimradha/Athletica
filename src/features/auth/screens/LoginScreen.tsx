import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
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
import {
  layout,
  radii,
  spacing,
  ThemeColors,
  touchTarget,
  typography,
  useTheme,
} from '../../../theme';
import { useLoginMutation } from '../api/authApi';
import { FormField } from '../components/FormField';
import { LoginFormValues, loginSchema } from '../schemas/authSchemas';
import { findRegisteredAccount } from '../services/tokenStorage';
import { persistAuthSession } from '../store/authSlice';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

const athleticaLogo = require('../../../assets/images/athletica-logo.png');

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
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const dispatch = useAppDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const [apiError, setApiError] = useState<string | null>(null);

  const prefillUsername = route.params?.prefillUsername;
  const [showRegisteredBanner, setShowRegisteredBanner] = useState(
    Boolean(route.params?.registered),
  );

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
    if (route.params?.registered) {
      setShowRegisteredBanner(true);
    }
  }, [prefillUsername, route.params?.registered, setValue]);

  const onSubmit = async (values: LoginFormValues) => {
    setApiError(null);
    setShowRegisteredBanner(false);
    const trimmedUsername = values.username.trim();
    try {
      const response = await login({
        username: trimmedUsername,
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
      const registeredUser = await findRegisteredAccount(
        trimmedUsername,
        values.password,
      );
      if (registeredUser) {
        await dispatch(
          persistAuthSession({
            token: `athletica-registered-${registeredUser.id}-${Date.now()}`,
            user: registeredUser,
          }),
        ).unwrap();
        return;
      }
      setApiError(extractErrorMessage(err));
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
              <Image
                source={athleticaLogo}
                style={styles.logo}
                resizeMode="contain"
                accessibilityLabel="Athletica logo"
              />
              <Text style={[typography.h1, styles.brand]}>Athletica</Text>
              <Text style={[typography.body, styles.subtitle]}>
                Discover sports teams, smart search leagues, and track your
                favourites.
              </Text>
            </View>

            {showRegisteredBanner ? (
              <View style={styles.successBanner}>
                <Feather name="check-circle" size={18} color={colors.success} />
                <Text style={[typography.bodySmall, styles.successText]}>
                  Account created successfully. Sign in with your account.
                </Text>
              </View>
            ) : null}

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
                loading={isLoading}
                onPress={handleSubmit(onSubmit)}
                style={styles.submitButton}
              />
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
      justifyContent: 'center',
      padding: spacing.lg,
    },
    contentWrap: {
      width: '100%',
      maxWidth: layout.authMaxWidth,
      alignSelf: 'center',
    },
    header: {
      alignItems: 'center',
      marginBottom: spacing.xl,
    },
    logo: {
      width: 96,
      height: 96,
      marginBottom: spacing.sm,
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
    },
    cardTitle: {
      color: colors.textPrimary,
      marginBottom: spacing.lg,
    },
    submitButton: {
      marginTop: spacing.sm,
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
