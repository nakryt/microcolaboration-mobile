import {
  Modal as RNModal,
  View,
  Text,
  Pressable,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { useTranslation } from '@/shared/i18n/useTranslation';

interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  className?: string;
}

export function Modal({ visible, onClose, title, children, className }: ModalProps) {
  const { t } = useTranslation();

  return (
    <RNModal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
      accessibilityViewIsModal
    >
      <SafeAreaView className="flex-1 bg-white dark:bg-gray-950">
        <View className="flex-row items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-800">
          {title ? (
            <Text className="text-lg font-semibold text-gray-900 dark:text-white">{title}</Text>
          ) : (
            <View />
          )}
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={t('common.close')}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            className="h-8 w-8 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800"
          >
            <Text className="text-lg font-medium text-gray-700 dark:text-gray-300">×</Text>
          </Pressable>
        </View>
        <ScrollView
          className={cn('flex-1 px-4 py-4', className)}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      </SafeAreaView>
    </RNModal>
  );
}
