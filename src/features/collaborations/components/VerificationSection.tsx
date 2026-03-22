import React from 'react';
import { View, Text } from 'react-native';
import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/shared/i18n/useTranslation';

export type VerificationStatus = 'unverified' | 'pending' | 'verified' | 'rejected';

interface VerificationSectionProps {
  status: VerificationStatus;
  onVerify: () => void;
  isLoading?: boolean;
}

export function VerificationSection({ status, onVerify, isLoading = false }: VerificationSectionProps) {
  const { t } = useTranslation();

  const STATUS_LABELS: Record<VerificationStatus, string> = {
    unverified: t('verification.status.unverified'),
    pending: t('verification.status.pending'),
    verified: t('verification.status.verified'),
    rejected: t('verification.status.rejected'),
  };

  const canVerify = status === 'unverified' || status === 'rejected';

  return (
    <View testID="section-verification" className="gap-3 rounded-2xl bg-white p-4 dark:bg-gray-900">
      <Text
        testID="text-verification-status"
        className="text-sm font-semibold text-gray-900 dark:text-white"
      >
        {STATUS_LABELS[status]}
      </Text>

      {canVerify ? (
        <Button
          testID="button-verify"
          onPress={onVerify}
          loading={isLoading}
          variant="primary"
          size="md"
          accessibilityLabel={t('verification.actions.verify')}
        >
          {t('verification.actions.verify')}
        </Button>
      ) : null}
    </View>
  );
}
