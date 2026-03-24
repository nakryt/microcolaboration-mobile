import { Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '@/shared/i18n/useTranslation';

interface BackButtonProps {
  color?: string;
  onPress?: () => void;
}

export function BackButton({ color = '#374151', onPress }: BackButtonProps) {
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <Pressable
      onPress={onPress ?? (() => router.back())}
      accessibilityRole="button"
      accessibilityLabel={t('common.back')}
      className="h-12 w-12 items-center justify-center"
    >
      <Ionicons name="chevron-back" size={24} color={color} />
    </Pressable>
  );
}
