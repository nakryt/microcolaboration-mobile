import { useEffect, useState, useCallback } from 'react';
import { View, Text, Alert, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { z } from 'zod';
import { Mail } from 'lucide-react-native';
import { Button } from '@/components/ui/Button';
import { authService } from '@/features/auth/services/auth.service';
import { useAuthStore } from '@/stores/useAuthStore';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { tabColors } from '@/shared/constants/colors';

const EmailSchema = z.string().email();

const COOLDOWN_SECONDS = 60;

export default function VerifyEmailScreen(): React.JSX.Element {
  const router = useRouter();
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ email?: string }>();
  const { user, setUser } = useAuthStore();

  // Prefer the trusted store value; fall back to the URL param only after
  // validating it as a well-formed email to prevent deep link injection.
  const emailParam = params.email ?? '';
  const email =
    user?.email ?? (EmailSchema.safeParse(emailParam).success ? emailParam : '');

  const [cooldown, setCooldown] = useState(0);
  const [isResending, setIsResending] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  // Countdown timer
  useEffect(() => {
    if (cooldown <= 0) return;

    const timer = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [cooldown]);

  const handleResend = useCallback(async (): Promise<void> => {
    if (!email || cooldown > 0 || isResending) return;

    setIsResending(true);
    try {
      const result = await authService.resendVerification(email);
      if (result.ok) {
        setCooldown(COOLDOWN_SECONDS);
        Alert.alert('Надіслано', 'Лист верифікації надіслано. Перевірте вашу поштову скриньку.');
      } else {
        Alert.alert('Помилка', result.error ?? 'Не вдалося надіслати лист. Спробуйте пізніше.');
      }
    } catch {
      Alert.alert('Помилка', 'Не вдалося надіслати лист. Спробуйте пізніше.');
    } finally {
      setIsResending(false);
    }
  }, [email, cooldown, isResending]);

  const handleCheckStatus = useCallback(async (): Promise<void> => {
    setIsChecking(true);
    try {
      const result = await authService.getProfile();

      if (result.ok) {
        if (result.data.isEmailVerified) {
          setUser({
            id: result.data.id,
            email: result.data.email,
            name: result.data.name,
            businessId: result.data.businessId,
            hasCompletedOnboarding: !!result.data.businessId,
          });
          // Redirect to main app — the auth gate in _layout will take over
          router.replace('/');
        } else {
          Alert.alert(
            'Ще не підтверджено',
            'Email ще не підтверджено. Перевірте вашу поштову скриньку і папку "Спам".',
          );
        }
      } else {
        Alert.alert('Помилка', 'Не вдалося перевірити статус. Спробуйте пізніше.');
      }
    } catch {
      Alert.alert('Помилка', 'Не вдалося перевірити статус. Спробуйте пізніше.');
    } finally {
      setIsChecking(false);
    }
  }, [router, setUser]);

  const resendLabel =
    cooldown > 0
      ? t('auth.verifyEmail.resendCooldown', { seconds: cooldown })
      : t('auth.verifyEmail.resendButton');

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-gray-950" edges={['bottom']}>
      <View className="flex-1 items-center justify-center px-6">
        {/* Mail icon */}
        <View
          className="mb-6 h-20 w-20 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-950"
          accessibilityRole="image"
          accessibilityLabel="Іконка електронної пошти"
        >
          <Mail size={40} color={tabColors.active} />
        </View>

        <Text className="mb-3 text-2xl font-bold text-gray-900 dark:text-white">
          {t('auth.verifyEmail.title')}
        </Text>

        <Text className="mb-2 text-center text-base text-gray-500 dark:text-gray-400">
          {t('auth.verifyEmail.subtitle')}{email ? ` ${email}` : ''}.
        </Text>
        <Text className="mb-8 text-center text-base text-gray-500 dark:text-gray-400">
          Перевірте папку {'"'}Спам{'"'} якщо лист не прийшов.
        </Text>

        <View className="w-full gap-3">
          <Button
            onPress={() => void handleCheckStatus()}
            loading={isChecking}
            disabled={isChecking || isResending}
            variant="primary"
            size="lg"
            accessibilityLabel={t('auth.verifyEmail.updateStatus')}
            testID="button-check-status"
          >
            {t('auth.verifyEmail.updateStatus')}
          </Button>

          <Button
            onPress={() => void handleResend()}
            loading={isResending}
            disabled={cooldown > 0 || isResending || isChecking}
            variant="outline"
            size="lg"
            accessibilityLabel={resendLabel}
            testID="button-resend"
          >
            {resendLabel}
          </Button>
        </View>

        <Pressable
          onPress={() => router.replace('/(auth)/sign-in')}
          accessibilityRole="link"
          accessibilityLabel={t('auth.verifyEmail.backToLogin')}
          testID="link-back-to-login"
          className="mt-6"
          hitSlop={12}
        >
          <Text className="text-center text-sm text-gray-500 dark:text-gray-400">
            {t('auth.verifyEmail.backToLoginPrompt')}{' '}
            <Text className="font-semibold text-indigo-600 dark:text-indigo-400">
              {t('auth.verifyEmail.backToLogin')}
            </Text>
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
