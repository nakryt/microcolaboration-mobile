import { Modal, Pressable, Text, View, useColorScheme } from 'react-native';
import { Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useLanguageStore, SUPPORTED_LANGUAGES } from '@/stores/useLanguageStore';
import { ENV } from '@/shared/config/env';
import { upgradeColors } from '@/shared/constants/colors';

interface UpgradeModalProps {
  visible: boolean;
  onDismiss: () => void;
  title?: string;
  description?: string;
}

export function UpgradeModal({ visible, onDismiss, title, description }: UpgradeModalProps) {
  const { t } = useTranslation();
  const { language } = useLanguageStore();

  const colorScheme = useColorScheme();
  const iconColor = colorScheme === 'dark' ? upgradeColors.iconDark : upgradeColors.iconLight;
  const modalTitle = title ?? t('common.upgradeTitle');
  const modalDesc = description ?? t('common.upgradeDesc');

  function handleUpgradePress() {
    const validLang = SUPPORTED_LANGUAGES.some((l) => l.code === language) ? language : 'en';
    const url = `${ENV.APP_URL}/${validLang}/dashboard/billing`;
    // P0-FG01: Validate URL hostname to prevent open redirect
    try {
      const parsed = new URL(url);
      const allowed = new URL(ENV.APP_URL);
      if (parsed.hostname !== allowed.hostname) return;
      void Linking.openURL(url);
    } catch {
      // Malformed URL — do nothing
    }
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
      statusBarTranslucent
    >
      <Pressable
        className="flex-1 items-center justify-center bg-black/50"
        onPress={onDismiss}
        accessibilityRole="button"
        accessibilityLabel={t('common.maybeLater')}
      >
        {/* Stop propagation so tapping the card itself doesn't dismiss */}
        <Pressable
          className="mx-6 w-full max-w-sm rounded-3xl bg-white p-6 dark:bg-gray-900"
          onPress={(e) => e.stopPropagation()}
          accessibilityViewIsModal
        >
          {/* Lock icon */}
          <View className="mb-4 items-center">
            <View className="h-16 w-16 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900/30">
              <Ionicons name="lock-closed" size={32} color={iconColor} />
            </View>
          </View>

          {/* Title */}
          <Text className="mb-2 text-center text-xl font-bold text-gray-900 dark:text-white">
            {modalTitle}
          </Text>

          {/* Description */}
          <Text className="mb-6 text-center text-sm leading-5 text-gray-500 dark:text-gray-400">
            {modalDesc}
          </Text>

          {/* Upgrade button */}
          <Pressable
            onPress={handleUpgradePress}
            accessibilityRole="button"
            accessibilityLabel={t('common.upgradeNow')}
            className="mb-3 items-center rounded-2xl bg-purple-600 px-6 py-3.5 active:bg-purple-700"
            style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
          >
            <Text className="text-base font-semibold text-white">{t('common.upgradeNow')}</Text>
          </Pressable>

          {/* Dismiss button */}
          <Pressable
            onPress={onDismiss}
            accessibilityRole="button"
            accessibilityLabel={t('common.maybeLater')}
            className="items-center rounded-2xl px-6 py-3 active:bg-gray-100 dark:active:bg-gray-800"
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
          >
            <Text className="text-base font-medium text-gray-500 dark:text-gray-400">
              {t('common.maybeLater')}
            </Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
