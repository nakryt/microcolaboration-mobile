import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { AuthHeader } from '@/features/auth/components/AuthHeader';
import { LoginForm } from '@/features/auth/components/LoginForm';
import { GoogleSignInButton } from '@/features/auth/components/GoogleSignInButton';
import { AuthDivider } from '@/features/auth/components/AuthDivider';
import { AuthFooter } from '@/features/auth/components/AuthFooter';
import { useLoginMutation } from '@/features/auth/queries/useLoginMutation';
import { useGoogleSignIn } from '@/features/auth/hooks/useGoogleSignIn';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { LoginInput } from '@/features/auth/utils/validation';

export default function SignInScreen(): React.JSX.Element {
  const router = useRouter();
  const { t } = useTranslation();
  const { mutateAsync: login, isPending } = useLoginMutation();
  const { signIn: googleSignIn, isLoading: isGoogleLoading } = useGoogleSignIn();
  const [apiError, setApiError] = useState<string | undefined>(undefined);

  const handleSubmit = async (data: LoginInput): Promise<void> => {
    setApiError(undefined);
    try {
      const result = await login(data);
      if (!result.ok) {
        setApiError(result.error ?? t('auth.signIn.error'));
      }
      // On success, setUser() in useLoginMutation updates Zustand which triggers
      // AuthGate in root layout to redirect automatically.
    } catch {
      setApiError(t('auth.signIn.error'));
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-gray-950" edges={['bottom']}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="flex-grow px-6 py-8"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-1 justify-center">
            <AuthHeader
              title="Увійдіть до MicroCollab"
              subtitle="Продовжте роботу зі своїми колаборами"
            />

            <LoginForm
              onSubmit={(data) => void handleSubmit(data)}
              apiError={apiError}
              isLoading={isPending}
            />

            <AuthDivider label={t('auth.signIn.orDivider')} />

            <GoogleSignInButton
              onPress={() => void googleSignIn()}
              loading={isGoogleLoading}
            />

            <AuthFooter
              prompt={t('auth.signIn.noAccount')}
              linkLabel={t('auth.signIn.signUpLink')}
              onPress={() => router.push('/(auth)/sign-up')}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
