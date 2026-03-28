import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { BackButton } from '@/components/ui/BackButton';
import { PlanGateScreen } from '@/components/shared/PlanGateScreen';
import { AuditLogScreen } from '@/features/network/components/AuditLogScreen';

export default function AuditLogRoute(): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <PlanGateScreen requiredPlan="network">
      <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-950">
        <View className="flex-row items-center justify-between px-4 pb-2 pt-6">
          <BackButton />
          <Text className="text-xl font-bold text-gray-900 dark:text-white" accessibilityRole="header">
            {t('network.auditLog.title')}
          </Text>
          <View className="w-12" />
        </View>
        <AuditLogScreen />
      </SafeAreaView>
    </PlanGateScreen>
  );
}
