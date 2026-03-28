import { useTranslation } from '@/shared/i18n/useTranslation';
import { SettingsLayout } from '@/components/ui/SettingsLayout';
import { PlanGateScreen } from '@/components/shared/PlanGateScreen';
import { BrandingScreen } from '@/features/network/components/BrandingScreen';

export default function BrandingRoute(): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <PlanGateScreen requiredPlan="network">
      <SettingsLayout title={t('network.branding.title')}>
        <BrandingScreen />
      </SettingsLayout>
    </PlanGateScreen>
  );
}
