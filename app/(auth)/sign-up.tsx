import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { AuthHeader } from '@/features/auth/components/AuthHeader';
import { RegisterForm } from '@/features/auth/components/RegisterForm';
import { GoogleSignInButton } from '@/features/auth/components/GoogleSignInButton';
import { AuthDivider } from '@/features/auth/components/AuthDivider';
import { AuthFooter } from '@/features/auth/components/AuthFooter';
import { useRegisterMutation } from '@/features/auth/queries/useRegisterMutation';
import { useGoogleSignIn } from '@/features/auth/hooks/useGoogleSignIn';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { RegisterInput } from '@/features/auth/utils/validation';

export default function SignUpScreen(): React.JSX.Element {
  const router = useRouter();
  const { t } = useTranslation();
  const { mutate: register, isPending, data: mutationResult } = useRegisterMutation();
  const { signIn: googleSignIn, isLoading: isGoogleLoading } = useGoogleSignIn();

  const apiError =
    mutationResult && !mutationResult.ok ? mutationResult.error : undefined;

  const handleSubmit = (data: RegisterInput): void => {
    register(
      { email: data.email, password: data.password, name: data.name || undefined },
      {
        onSuccess: (result) => {
          if (result.ok) {
            router.replace(`/(auth)/verify-email?email=${encodeURIComponent(data.email)}`);
          }
        },
      },
    );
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
              title="Створіть акаунт"
              subtitle="Приєднуйтесь до MicroCollab"
            />

            <RegisterForm
              onSubmit={handleSubmit}
              apiError={apiError}
              isLoading={isPending}
            />

            <AuthDivider label={t('auth.signUp.orDivider')} />

            <GoogleSignInButton
              onPress={() => void googleSignIn()}
              loading={isGoogleLoading}
            />

            <AuthFooter
              prompt={t('auth.signUp.hasAccount')}
              linkLabel={t('auth.signUp.signInLink')}
              onPress={() => router.push('/(auth)/sign-in')}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
