import { Pressable, useColorScheme } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '@/shared/i18n/useTranslation';

interface BackButtonProps {
  color?: string;
  onPress?: () => void;
  testID?: string;
}

export function BackButton({ color, onPress, testID }: BackButtonProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const iconColor = color ?? (colorScheme === 'dark' ? '#ffffff' : '#374151');

  return (
    <Pressable
      onPress={onPress ?? (() => router.back())}
      accessibilityRole="button"
      accessibilityLabel={t('common.back')}
      className="h-12 w-12 items-center justify-center"
      testID={testID}
    >
      <Ionicons name="chevron-back" size={24} color={iconColor} />
    </Pressable>
  );
}
