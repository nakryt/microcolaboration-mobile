import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { formatDate } from '@/shared/lib/format';

interface VoucherCodeDisplayProps {
  code: string;
  discountPercent: number;
  businessName: string;
  expiresAt?: string | null;
}

export function VoucherCodeDisplay({
  code,
  discountPercent,
  businessName,
  expiresAt,
}: VoucherCodeDisplayProps) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await Clipboard.setStringAsync(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <View className="items-center gap-4 rounded-2xl bg-white p-6 shadow-sm dark:bg-gray-900">
      {/* Discount highlight */}
      <View className="items-center gap-1">
        <Text className="text-5xl font-extrabold text-green-500">
          {discountPercent}%
        </Text>
        <Text className="text-sm font-medium text-gray-500 dark:text-gray-400">
          {t('vouchers.claim.discount', { percent: String(discountPercent) })}
        </Text>
        <Text className="text-sm text-gray-500 dark:text-gray-400">
          {t('vouchers.claim.at', { business: businessName })}
        </Text>
      </View>

      {/* Code box */}
      <View className="w-full items-center gap-2">
        <Text className="text-xs font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-500">
          {t('vouchers.claim.showCode')}
        </Text>
        {/* CR-V12: accessible group prevents VoiceOver from reading code char-by-char */}
        <View
          className="w-full rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-700 dark:bg-gray-800"
          accessible
          accessibilityLabel={t('vouchers.code.accessibilityLabel', { code })}
        >
          <Text
            className="text-center font-mono text-2xl font-bold tracking-widest text-gray-900 dark:text-white"
            accessibilityElementsHidden
            testID="text-voucher-code"
          >
            {code}
          </Text>
        </View>
      </View>

      {/* Copy button */}
      <Pressable
        onPress={() => void handleCopy()}
        accessibilityRole="button"
        accessibilityLabel={copied ? t('vouchers.code.copied') : t('vouchers.code.copy')}
        className="w-full items-center rounded-xl bg-gray-100 px-4 py-3 active:opacity-75 dark:bg-gray-800"
        testID="button-copy-code"
      >
        <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          {copied ? t('vouchers.code.copied') : t('vouchers.code.copy')}
        </Text>
      </Pressable>

      {/* Expiry info */}
      {expiresAt ? (
        <Text className="text-xs text-gray-400 dark:text-gray-500">
          {t('vouchers.expiresAt', { date: formatDate(expiresAt) })}
        </Text>
      ) : null}
    </View>
  );
}
