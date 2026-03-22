import React from 'react';
import { View, Alert } from 'react-native';
import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useUpdateCollaboration } from '../hooks/useUpdateCollaboration';
import type { CollaborationDetail } from '@/shared/api/collaborations';

interface CollaborationActionsProps {
  collaboration: CollaborationDetail;
  currentBusinessId: string | null;
}

export function CollaborationActions({
  collaboration,
  currentBusinessId,
}: CollaborationActionsProps) {
  const { t } = useTranslation();
  const { mutate: updateCollaboration, isPending } = useUpdateCollaboration(collaboration.id);

  const { status, businessAId, businessBId } = collaboration;
  const isBusinessA = currentBusinessId === businessAId;
  const isBusinessB = currentBusinessId === businessBId;
  const isParticipant = isBusinessA || isBusinessB;

  function confirmAndUpdate(message: string, newStatus: CollaborationDetail['status']) {
    Alert.alert(
      message,
      undefined,
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.confirm'),
          style: newStatus === 'cancelled' || newStatus === 'rejected' ? 'destructive' : 'default',
          onPress: () => updateCollaboration({ status: newStatus }),
        },
      ],
    );
  }

  if (status === 'proposed') {
    if (isBusinessB) {
      return (
        <View testID="section-actions" className="flex-row gap-3">
          <Button
            testID="button-action-accept"
            onPress={() => confirmAndUpdate(t('collaborations.actions.confirmAccept'), 'active')}
            variant="primary"
            size="md"
            loading={isPending}
            className="flex-1"
            accessibilityLabel={t('collaborations.actions.accept')}
          >
            {t('collaborations.actions.accept')}
          </Button>
          <Button
            testID="button-action-reject"
            onPress={() => confirmAndUpdate(t('collaborations.actions.confirmReject'), 'rejected')}
            variant="danger"
            size="md"
            loading={isPending}
            className="flex-1"
            accessibilityLabel={t('collaborations.actions.reject')}
          >
            {t('collaborations.actions.reject')}
          </Button>
        </View>
      );
    }

    if (isBusinessA) {
      return (
        <View testID="section-actions">
          <Button
            testID="button-action-cancel"
            onPress={() => confirmAndUpdate(t('collaborations.actions.confirmCancel'), 'cancelled')}
            variant="danger"
            size="md"
            loading={isPending}
            accessibilityLabel={t('collaborations.actions.cancel')}
          >
            {t('collaborations.actions.cancel')}
          </Button>
        </View>
      );
    }

    return null;
  }

  if (status === 'active' && isParticipant) {
    return (
      <View testID="section-actions" className="flex-row gap-3">
        <Button
          testID="button-action-pause"
          onPress={() => confirmAndUpdate(t('collaborations.actions.confirmPause'), 'paused')}
          variant="secondary"
          size="md"
          loading={isPending}
          className="flex-1"
          accessibilityLabel={t('collaborations.actions.pause')}
        >
          {t('collaborations.actions.pause')}
        </Button>
        <Button
          testID="button-action-complete"
          onPress={() => confirmAndUpdate(t('collaborations.actions.confirmComplete'), 'completed')}
          variant="primary"
          size="md"
          loading={isPending}
          className="flex-1"
          accessibilityLabel={t('collaborations.actions.complete')}
        >
          {t('collaborations.actions.complete')}
        </Button>
      </View>
    );
  }

  if (status === 'paused' && isParticipant) {
    return (
      <View testID="section-actions" className="flex-row gap-3">
        <Button
          testID="button-action-resume"
          onPress={() => confirmAndUpdate(t('collaborations.actions.confirmResume'), 'active')}
          variant="primary"
          size="md"
          loading={isPending}
          className="flex-1"
          accessibilityLabel={t('collaborations.actions.resume')}
        >
          {t('collaborations.actions.resume')}
        </Button>
        <Button
          testID="button-action-cancel"
          onPress={() => confirmAndUpdate(t('collaborations.actions.confirmCancel'), 'cancelled')}
          variant="danger"
          size="md"
          loading={isPending}
          className="flex-1"
          accessibilityLabel={t('collaborations.actions.cancel')}
        >
          {t('collaborations.actions.cancel')}
        </Button>
      </View>
    );
  }

  return null;
}
