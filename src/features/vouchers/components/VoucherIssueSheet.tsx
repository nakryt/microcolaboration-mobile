import { useEffect, useRef, useState } from 'react';
import { View, Text } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useIssueVoucher } from '../queries/useIssueVoucher';
import type { IssueVoucherResponse } from '@/shared/api/vouchers';

interface VoucherIssueSheetProps {
  visible: boolean;
  onClose: () => void;
  collaborationId: string;
  discountPercent: number;
  partnerName: string;
}

function formatCountdown(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function VoucherIssueSheet({
  visible,
  onClose,
  collaborationId,
  discountPercent,
  partnerName,
}: VoucherIssueSheetProps) {
  const { t } = useTranslation();
  const { mutate: issueVoucher, isPending } = useIssueVoucher();

  const [voucher, setVoucher] = useState<IssueVoucherResponse | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [error, setError] = useState('');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Countdown timer
  useEffect(() => {
    if (!voucher?.expiresAt) return;

    const expiresAt = new Date(voucher.expiresAt).getTime();
    const tick = () => {
      const remaining = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0 && timerRef.current) {
        clearInterval(timerRef.current);
      }
    };

    tick();
    timerRef.current = setInterval(tick, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [voucher]);

  function handleIssue() {
    setError('');
    issueVoucher(
      { collaborationId, issuanceType: 'manual' },
      {
        onSuccess: (data) => {
          setVoucher(data);
          setSecondsLeft(300);
        },
        onError: () => {
          setError(t('vouchers.issue.error'));
        },
      },
    );
  }

  function handleReset() {
    setVoucher(null);
    setError('');
    setSecondsLeft(300);
    if (timerRef.current) clearInterval(timerRef.current);
  }

  function handleClose() {
    handleReset();
    onClose();
  }

  const claimUrl = voucher?.claimUrl ?? '';

  return (
    <Modal visible={visible} onClose={handleClose} title={t('vouchers.issue.title')} testID="sheet-issue-voucher">
      {voucher ? (
        /* ── Success: QR code + countdown ── */
        <View className="items-center gap-6 py-4">
          {/* Discount badge */}
          <View className="rounded-2xl border border-green-500/30 bg-green-500/10 px-6 py-3">
            <Text className="text-center text-3xl font-bold text-green-500">
              -{voucher.discountPercent}%
            </Text>
            <Text className="mt-1 text-center text-sm text-green-600 dark:text-green-400">
              {t('vouchers.issue.discountOffer', {
                percent: String(voucher.discountPercent),
                business: voucher.redeemableAtBusinessName,
              })}
            </Text>
          </View>

          {/* QR code */}
          <View className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-700">
            <QRCode
              value={claimUrl}
              size={240}
              backgroundColor="white"
              color="#0f172a"
            />
          </View>

          {/* Instruction */}
          <Text className="text-center text-base font-medium text-gray-600 dark:text-gray-400">
            {t('vouchers.issue.scanInstruction')}
          </Text>

          {/* Countdown */}
          <View
            className={`rounded-xl border px-4 py-2 ${
              secondsLeft < 60
                ? 'border-red-500/40 bg-red-500/10'
                : 'border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900'
            }`}
          >
            <Text
              className={`text-center font-mono text-sm font-semibold ${
                secondsLeft < 60
                  ? 'text-red-500'
                  : 'text-gray-500 dark:text-gray-400'
              }`}
              accessibilityLiveRegion="polite"
            >
              {t('vouchers.issue.expiresIn')} {formatCountdown(secondsLeft)}
            </Text>
          </View>

          {/* Issue another */}
          <Button onPress={handleReset} variant="outline">
            {t('vouchers.issue.issueAnother')}
          </Button>
        </View>
      ) : (
        /* ── Idle: preview + issue button ── */
        <View className="items-center gap-6 py-8">
          {/* Discount preview */}
          <View className="rounded-2xl border border-gray-200 bg-gray-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-900">
            <Text className="text-center text-2xl font-bold text-gray-900 dark:text-white">
              {t('vouchers.issue.discountOffer', {
                percent: String(discountPercent),
                business: partnerName,
              })}
            </Text>
          </View>

          {/* Issue button */}
          <Button
            onPress={handleIssue}
            loading={isPending}
            disabled={isPending}
            size="lg"
            testID="button-issue-submit"
          >
            {isPending ? t('vouchers.issue.issuing') : t('vouchers.issue.button')}
          </Button>

          {/* Error */}
          {error ? (
            <Text className="text-center text-sm text-red-500" accessibilityRole="alert">
              {error}
            </Text>
          ) : null}
        </View>
      )}
    </Modal>
  );
}
