import { View, Text, Pressable } from 'react-native';
import { useTranslation } from '@/shared/i18n/useTranslation';

interface ModalHeaderProps {
  title: string;
  onClose: () => void;
}

/**
 * Shared modal header — title on the left, close button on the right.
 * Used by Modal, Select, and DatePicker to avoid duplication.
 */
export function ModalHeader({ title, onClose }: ModalHeaderProps) {
  const { t } = useTranslation();

  return (
    <View className="flex-row items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-800">
      <Text className="text-lg font-semibold text-gray-900 dark:text-white">{title}</Text>
      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={t('common.close')}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        className="h-12 w-12 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800"
      >
        <Text className="text-lg font-medium text-gray-700 dark:text-gray-300">×</Text>
      </Pressable>
    </View>
  );
}
