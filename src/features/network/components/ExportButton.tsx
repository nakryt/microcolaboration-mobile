import { Pressable, Text, ActivityIndicator } from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '@/shared/i18n/useTranslation';

interface ExportButtonProps {
  onExport: () => Promise<void>;
}

export function ExportButton({ onExport }: ExportButtonProps): React.JSX.Element {
  const { t } = useTranslation();
  const [isExporting, setIsExporting] = useState(false);

  const handlePress = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      await onExport();
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Pressable
      onPress={() => void handlePress()}
      disabled={isExporting}
      accessibilityRole="button"
      accessibilityLabel={t('network.analytics.export')}
      accessibilityState={{ busy: isExporting, disabled: isExporting }}
      className="flex-row items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 active:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:active:bg-gray-800"
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
    >
      {isExporting ? (
        <ActivityIndicator size="small" color="#6b7280" />
      ) : (
        <Ionicons name="download-outline" size={18} color="#6b7280" />
      )}
      <Text className="text-sm font-medium text-gray-700 dark:text-gray-300">
        {t('network.analytics.export')}
      </Text>
    </Pressable>
  );
}
