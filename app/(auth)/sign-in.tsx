import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Pressable } from 'react-native';
import { AuthHeader } from '@/features/auth/components/AuthHeader';
import { LoginForm } from '@/features/auth/components/LoginForm';
import { GoogleSignInButton } from '@/features/auth/components/GoogleSignInButton';
import { useLoginMutation } from '@/features/auth/queries/useLoginMutation';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { LoginInput } from '@/features/auth/utils/validation';

export default function SignInScreen(): React.JSX.Element {
  const router = useRouter();
  const { t } = useTranslation();
  const { mutateAsync: login, isPending } = useLoginMutation();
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
              title="Увійдіть до MicroCollab"
              subtitle="Продовжте роботу зі своїми колаборами"
            />

            <LoginForm
              onSubmit={(data) => void handleSubmit(data)}
              apiError={apiError}
              isLoading={isPending}
            />

            {/* Divider */}
            <View className="my-6 flex-row items-center gap-3">
              <View className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
              <Text className="text-sm text-gray-400 dark:text-gray-500">{t('auth.signIn.orDivider')}</Text>
              <View className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
            </View>

            <View className="gap-3">
              <GoogleSignInButton onPress={handleGooglePress} />
            </View>

            {/* Footer */}
            <View className="mt-8 flex-row items-center justify-center gap-1">
              <Text className="text-sm text-gray-500 dark:text-gray-400">{t('auth.signIn.noAccount')}</Text>
              <Pressable
                onPress={() => router.push('/(auth)/sign-up')}
                accessibilityRole="link"
                accessibilityLabel={t('auth.signIn.signUpLink')}
                hitSlop={8}
              >
                <Text className="text-sm font-semibold text-indigo-500">{t('auth.signIn.signUpLink')}</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
