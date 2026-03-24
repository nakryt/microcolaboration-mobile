import { Modal, View, Text, Pressable } from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { Settings, ChevronRight } from 'lucide-react-native';
import { useColorScheme } from 'react-native';
import { useTranslation } from '@/shared/i18n/useTranslation';

interface MiuiInstructionModalProps {
  visible: boolean;
  onOpenSettings: () => void;
  onDismiss: () => void;
}

export function MiuiInstructionModal({
  visible,
  onOpenSettings,
  onDismiss,
}: MiuiInstructionModalProps): React.ReactElement | null {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useTranslation();

  const steps = [
    { number: '1', label: t('pushPrompt.miuiStep1') },
    { number: '2', label: t('pushPrompt.miuiStep2') },
    { number: '3', label: t('pushPrompt.miuiStep3') },
  ];

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      accessibilityViewIsModal
      onRequestClose={onDismiss}
    >
      <Animated.View
        entering={FadeIn.duration(250)}
        className="flex-1 justify-end bg-black/50"
      >
        <Animated.View
          entering={SlideInDown.duration(350).springify().damping(20)}
          className="bg-white dark:bg-gray-900 rounded-t-3xl px-6 pt-8 pb-10"
        >
          {/* Settings icon with colored circle */}
          <View className="items-center mb-6">
            <View
              className="w-20 h-20 rounded-full bg-orange-100 dark:bg-orange-900 items-center justify-center"
              accessible={false}
            >
              <Settings
                size={36}
                color={isDark ? '#fdba74' : '#ea580c'}
                strokeWidth={1.75}
              />
            </View>
          </View>

          {/* Title */}
          <Text className="text-2xl font-bold text-center text-gray-900 dark:text-white mb-2">
            {t('pushPrompt.miuiTitle')}
          </Text>

          {/* Subtitle */}
          <Text className="text-sm text-center text-gray-500 dark:text-gray-400 mb-8">
            {t('pushPrompt.miuiBody')}
          </Text>

          {/* Step-by-step instructions */}
          <View className="gap-3 mb-8">
            {steps.map((step, index) => (
              <View
                key={step.number}
                className="flex-row items-center bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-3"
                accessible
                accessibilityLabel={`${step.number}. ${step.label}`}
              >
                {/* Step number badge */}
                <View className="w-8 h-8 rounded-full bg-orange-100 dark:bg-orange-900 items-center justify-center mr-3 flex-shrink-0">
                  <Text className="text-sm font-bold text-orange-600 dark:text-orange-300">
                    {step.number}
                  </Text>
                </View>

                <Text className="flex-1 text-base font-medium text-gray-800 dark:text-gray-200">
                  {step.label}
                </Text>

                {/* Arrow except on last step */}
                {index < steps.length - 1 && (
                  <ChevronRight
                    size={18}
                    color={isDark ? '#6b7280' : '#9ca3af'}
                    strokeWidth={2}
                  />
                )}
              </View>
            ))}
          </View>

          {/* Open Settings CTA */}
          <Pressable
            onPress={onOpenSettings}
            className="h-12 w-full bg-orange-600 active:bg-orange-700 dark:bg-orange-500 dark:active:bg-orange-600 rounded-xl items-center justify-center mb-4"
            accessibilityRole="button"
            accessibilityLabel={t('pushPrompt.miuiOpenSettings')}
            testID="miui-open-settings-btn"
          >
            <Text className="text-white font-semibold text-base">
              {t('pushPrompt.miuiOpenSettings')}
            </Text>
          </Pressable>

          {/* Done / dismiss */}
          <Pressable
            onPress={onDismiss}
            className="h-12 items-center justify-center"
            accessibilityRole="button"
            accessibilityLabel={t('pushPrompt.miuiDone')}
            testID="miui-done-btn"
          >
            <Text className="text-gray-500 dark:text-gray-400 text-base">
              {t('pushPrompt.miuiDone')}
            </Text>
          </Pressable>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}
