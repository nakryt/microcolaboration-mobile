import { Pressable, Text } from 'react-native';
import { useBiometric } from '../hooks/useBiometric';
import { useTranslation } from '@/shared/i18n/useTranslation';

interface BiometricButtonProps {
  onSuccess: () => void;
}

export function BiometricButton({ onSuccess }: BiometricButtonProps): React.JSX.Element | null {
  const { t } = useTranslation();
  const { isAvailable, isEnabled, authenticate } = useBiometric();

  if (!isAvailable || !isEnabled) return null;

  const handlePress = async (): Promise<void> => {
    const success = await authenticate();
    if (success) {
      onSuccess();
    }
  };

  return (
    <Pressable
      testID="button-biometric"
      onPress={() => void handlePress()}
      className="h-14 items-center justify-center rounded-xl border border-gray-200 bg-white active:opacity-75 dark:border-gray-700 dark:bg-gray-800"
      accessibilityRole="button"
      accessibilityLabel={t('auth.signIn.biometricButton')}
    >
      <Text testID="icon-biometric" className="text-2xl">🔐</Text>
    </Pressable>
  );
}
