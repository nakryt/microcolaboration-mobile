import { Modal, View, Text, Pressable } from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { Bell } from 'lucide-react-native';
import { useColorScheme } from 'react-native';
import { useTranslation } from '@/shared/i18n/useTranslation';

interface PushPromptModalProps {
  visible: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

export function PushPromptModal({ visible, onAccept, onDecline }: PushPromptModalProps): React.ReactElement | null {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useTranslation();

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      accessibilityViewIsModal
      onRequestClose={onDecline}
    >
      <Animated.View
        entering={FadeIn.duration(250)}
        className="flex-1 justify-end bg-black/50"
      >
        <Animated.View
          entering={SlideInDown.duration(350).springify().damping(20)}
          className="bg-white dark:bg-gray-900 rounded-t-3xl px-6 pt-8 pb-10"
        >
          {/* Bell icon with colored circle background */}
          <View className="items-center mb-6">
            <View
              className="w-20 h-20 rounded-full bg-indigo-100 dark:bg-indigo-900 items-center justify-center"
              accessible={false}
            >
              <Bell
                size={36}
                color={isDark ? '#a5b4fc' : '#4f46e5'}
                strokeWidth={1.75}
              />
            </View>
          </View>

          {/* Title */}
          <Text className="text-2xl font-bold text-center text-gray-900 dark:text-white mb-3">
            {t('pushPrompt.title')}
          </Text>

          {/* Body text */}
          <Text className="text-base text-center text-gray-500 dark:text-gray-400 leading-6 mb-8">
            {t('pushPrompt.body')}
          </Text>

          {/* Primary CTA */}
          <Pressable
            onPress={onAccept}
            className="h-12 w-full bg-indigo-600 active:bg-indigo-700 dark:bg-indigo-500 dark:active:bg-indigo-600 rounded-xl items-center justify-center mb-4"
            accessibilityRole="button"
            accessibilityLabel={t('pushPrompt.accept')}
            testID="push-prompt-accept-btn"
          >
            <Text className="text-white font-semibold text-base">
              {t('pushPrompt.accept')}
            </Text>
          </Pressable>

          {/* Secondary / dismiss */}
          <Pressable
            onPress={onDecline}
            className="h-12 items-center justify-center"
            accessibilityRole="button"
            accessibilityLabel={t('pushPrompt.decline')}
            testID="push-prompt-decline-btn"
          >
            <Text className="text-gray-500 dark:text-gray-400 text-base">
              {t('pushPrompt.decline')}
            </Text>
          </Pressable>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}
