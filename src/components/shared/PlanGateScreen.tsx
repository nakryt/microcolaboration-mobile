import type { ReactNode } from 'react';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { usePlanGate } from '@/shared/hooks/usePlanGate';
import { UpgradeModal } from './UpgradeModal';

interface PlanGateScreenProps {
  requiredPlan: 'business' | 'network';
  children: ReactNode;
}

export function PlanGateScreen({ requiredPlan, children }: PlanGateScreenProps): React.JSX.Element {
  const { t } = useTranslation();
  const { hasAccess, showUpgradeModal, dismissUpgrade, openUpgrade } = usePlanGate(requiredPlan);

  if (hasAccess) {
    return <>{children}</>;
  }

  return (
    <SafeAreaView className="flex-1 items-center justify-center bg-gray-50 px-6 dark:bg-gray-950">
      <View className="mb-6 h-20 w-20 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900/30">
        <Ionicons name="lock-closed" size={40} color="#9333ea" />
      </View>

      <Text
        className="mb-2 text-center text-2xl font-bold text-gray-900 dark:text-white"
        accessibilityRole="header"
      >
        {t('network.upgradeNeeded')}
      </Text>

      <Text className="mb-8 text-center text-base leading-6 text-gray-500 dark:text-gray-400">
        {t('common.upgradeDesc')}
      </Text>

      <Pressable
        onPress={openUpgrade}
        accessibilityRole="button"
        accessibilityLabel={t('common.upgradeNow')}
        className="w-full items-center rounded-2xl bg-purple-600 px-6 py-4 active:bg-purple-700"
        style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      >
        <Text className="text-base font-semibold text-white">{t('common.upgradeNow')}</Text>
      </Pressable>

      <UpgradeModal visible={showUpgradeModal} onDismiss={dismissUpgrade} />
    </SafeAreaView>
  );
}
