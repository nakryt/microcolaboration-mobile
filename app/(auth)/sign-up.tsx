import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { AuthHeader } from '@/features/auth/components/AuthHeader';
import { RegisterForm } from '@/features/auth/components/RegisterForm';
import { GoogleSignInButton } from '@/features/auth/components/GoogleSignInButton';
import { useRegisterMutation } from '@/features/auth/queries/useRegisterMutation';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { RegisterInput } from '@/features/auth/utils/validation';

export default function SignUpScreen(): React.JSX.Element {
  const router = useRouter();
  const { t } = useTranslation();
  const { mutate: register, isPending, data: mutationResult } = useRegisterMutation();

  const apiError =
    mutationResult && !mutationResult.ok ? mutationResult.error : undefined;

  const handleSubmit = (data: RegisterInput): void => {
    register(
      { email: data.email, password: data.password, name: data.name || undefined },
      {
        onSuccess: (result) => {
          if (result.ok) {
            router.replace('/(auth)/verify-email');
          }
        },
      },
    );
  };

  const handleGooglePress = (): void => {
    Alert.alert('Незабаром', 'Google автентифікація буде доступна в наступному оновленні.');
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

            {/* Divider */}
            <View className="my-6 flex-row items-center gap-3">
              <View className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
              <Text className="text-sm text-gray-400 dark:text-gray-500">{t('auth.signUp.orDivider')}</Text>
              <View className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
            </View>

            <GoogleSignInButton onPress={handleGooglePress} />

            {/* Footer */}
            <View className="mt-8 flex-row items-center justify-center gap-1">
              <Text className="text-sm text-gray-500 dark:text-gray-400">{t('auth.signUp.hasAccount')}</Text>
              <Pressable
                onPress={() => router.push('/(auth)/sign-in')}
                accessibilityRole="link"
                accessibilityLabel={t('auth.signUp.signInLink')}
                hitSlop={8}
              >
                <Text className="text-sm font-semibold text-indigo-500">{t('auth.signUp.signInLink')}</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
