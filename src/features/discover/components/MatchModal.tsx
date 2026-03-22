import { useEffect } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { isSafeImageUrl } from '@/shared/lib/images';
import { DEFAULT_BLURHASH } from '@/shared/constants/images';
import { useTranslation } from '@/shared/i18n/useTranslation';

interface MatchModalProps {
  visible: boolean;
  partnerName: string;
  partnerLogo: string | null;
  myLogo: string | null;
  onChat: () => void;
  onContinue: () => void;
}

export function MatchModal({
  visible,
  partnerName,
  partnerLogo,
  myLogo,
  onChat,
  onContinue,
}: MatchModalProps) {
  const { t } = useTranslation();
  const scale = useSharedValue(0.8);

  useEffect(() => {
    if (visible) {
      scale.value = withSpring(1, { damping: 14, stiffness: 120 });
    } else {
      scale.value = 0.8;
    }
  }, [visible, scale]);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const partnerLogoSrc = isSafeImageUrl(partnerLogo) ? partnerLogo : null;
  const myLogoSrc = isSafeImageUrl(myLogo) ? myLogo : null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onContinue}
      accessibilityViewIsModal
    >
      <View testID="modal-match-backdrop" className="flex-1 items-center justify-center bg-black/70 px-6">
        <Animated.View
          testID="modal-match"
          className="w-full rounded-3xl bg-white p-8 dark:bg-gray-900"
          style={cardStyle}
        >
          {/* Title */}
          <Text testID="text-match-title" className="text-center text-2xl font-bold text-gray-900 dark:text-white">
            {t('discover.matchModal.title')}
          </Text>

          {/* Logos */}
          <View className="mt-6 flex-row items-center justify-center gap-4">
            <Image
              source={myLogoSrc}
              placeholder={DEFAULT_BLURHASH}
              style={{ width: 80, height: 80, borderRadius: 40 }}
              contentFit="cover"
              transition={200}
              accessibilityLabel="Мій логотип"
            />
            <Text className="text-3xl">❤️</Text>
            <Image
              source={partnerLogoSrc}
              placeholder={DEFAULT_BLURHASH}
              style={{ width: 80, height: 80, borderRadius: 40 }}
              contentFit="cover"
              transition={200}
              accessibilityLabel={`${partnerName} лого`}
            />
          </View>

          {/* Partner name */}
          <Text testID="text-match-partner-name" className="mt-4 text-center text-lg font-semibold text-gray-800 dark:text-gray-200">
            {partnerName}
          </Text>

          {/* Write button */}
          <Pressable
            testID="button-match-chat"
            onPress={onChat}
            accessibilityRole="button"
            accessibilityLabel={t('discover.matchModal.chat')}
            className="mt-6 rounded-xl bg-blue-500 py-3"
            style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
          >
            <Text className="text-center text-base font-semibold text-white">{t('discover.matchModal.chat')}</Text>
          </Pressable>

          {/* Continue button */}
          <Pressable
            testID="button-match-continue"
            onPress={onContinue}
            accessibilityRole="button"
            accessibilityLabel={t('discover.matchModal.continue')}
            className="mt-3 rounded-xl border border-gray-300 py-3 dark:border-gray-700"
            style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
          >
            <Text className="text-center text-base font-semibold text-gray-700 dark:text-gray-300">
              {t('discover.matchModal.continue')}
            </Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}
