import { View, Text, Pressable, Modal, FlatList } from 'react-native';
import { useState } from 'react';
import { useTranslation } from '@/shared/i18n/useTranslation';
import {
  useLanguageStore,
  SUPPORTED_LANGUAGES,
  type LanguageCode,
} from '@/stores/useLanguageStore';
import { cn } from '@/shared/lib/cn';

export function LanguageSwitcher() {
  const { t } = useTranslation();
  const { language, setLanguage } = useLanguageStore();
  const [modalVisible, setModalVisible] = useState(false);

  const current = SUPPORTED_LANGUAGES.find((l) => l.code === language);

  const handleSelect = async (code: LanguageCode) => {
    await setLanguage(code);
    setModalVisible(false);
  };

  return (
    <>
      <Pressable
        onPress={() => setModalVisible(true)}
        accessibilityRole="button"
        accessibilityLabel={t('settings.language')}
        accessibilityHint={current?.label}
        className="flex-row items-center justify-between rounded-xl bg-white px-4 py-4 dark:bg-gray-900"
      >
        <View className="flex-row items-center gap-3">
          <Text className="text-xl">{current?.flag}</Text>
          <Text className="text-base font-medium text-gray-900 dark:text-white">
            {t('settings.language')}
          </Text>
        </View>
        <View className="flex-row items-center gap-2">
          <Text className="text-sm text-gray-500 dark:text-gray-400">{current?.label}</Text>
          <Text className="text-gray-400 dark:text-gray-500">›</Text>
        </View>
      </Pressable>

      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 bg-gray-50 dark:bg-gray-950">
          {/* Header */}
          <View className="flex-row items-center justify-between border-b border-gray-200 bg-white px-4 py-4 dark:border-gray-800 dark:bg-gray-900">
            <Text className="text-lg font-bold text-gray-900 dark:text-white">
              {t('settings.languageTitle')}
            </Text>
            <Pressable
              onPress={() => setModalVisible(false)}
              accessibilityRole="button"
              accessibilityLabel={t('common.close')}
              hitSlop={12}
            >
              <Text className="text-base font-medium text-blue-500">{t('common.close')}</Text>
            </Pressable>
          </View>

          {/* Language list */}
          <FlatList
            testID="list-languages"
            data={SUPPORTED_LANGUAGES}
            keyExtractor={(item) => item.code}
            contentContainerClassName="p-4 gap-2"
            renderItem={({ item }) => {
              const isSelected = item.code === language;
              return (
                <Pressable
                  testID={`item-language-${item.code}`}
                  onPress={() => void handleSelect(item.code)}
                  accessibilityRole="radio"
                  accessibilityLabel={item.label}
                  accessibilityState={{ selected: isSelected }}
                  className={cn(
                    'flex-row items-center justify-between rounded-xl px-4 py-4',
                    isSelected
                      ? 'bg-blue-50 dark:bg-blue-950'
                      : 'bg-white dark:bg-gray-900',
                  )}
                >
                  <View className="flex-row items-center gap-3">
                    <Text className="text-2xl">{item.flag}</Text>
                    <Text
                      className={cn(
                        'text-base font-medium',
                        isSelected
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-gray-900 dark:text-white',
                      )}
                    >
                      {item.label}
                    </Text>
                  </View>
                  {isSelected && (
                    <Text testID={`icon-check-${item.code}`} className="text-lg text-blue-500">✓</Text>
                  )}
                </Pressable>
              );
            }}
          />
        </View>
      </Modal>
    </>
  );
}
