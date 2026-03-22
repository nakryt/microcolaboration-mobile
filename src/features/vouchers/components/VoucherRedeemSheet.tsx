import { useState } from 'react';
import { View, Text } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useValidateVoucher } from '../queries/useValidateVoucher';
import { useRedeemVoucher } from '../queries/useRedeemVoucher';
import { VoucherStatusBadge } from './VoucherStatusBadge';
import { SAFE_CODE_REGEX } from '@/shared/lib/validation';
import { formatDate } from '@/shared/lib/format';
import { queryKeys } from '@/shared/api/queryKeys';

interface VoucherRedeemSheetProps {
  visible: boolean;
  onClose: () => void;
}

export function VoucherRedeemSheet({ visible, onClose }: VoucherRedeemSheetProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [codeInput, setCodeInput] = useState('');
  const [validatedCode, setValidatedCode] = useState('');
  const [staffNote, setStaffNote] = useState('');
  const [redeemSuccess, setRedeemSuccess] = useState(false);

  const trimmedCode = codeInput.trim().toUpperCase();
  const isCodeSafe = SAFE_CODE_REGEX.test(trimmedCode);

  const {
    data: voucherData,
    isFetching: isValidating,
    error: validateError,
    refetch: runValidate,
  } = useValidateVoucher(validatedCode);

  const { mutate: redeemVoucher, isPending: isRedeeming, error: redeemError } = useRedeemVoucher();

  function handleValidate() {
    if (!isCodeSafe) return;
    setValidatedCode(trimmedCode);
    // If the same code is already set, manually trigger refetch
    if (validatedCode === trimmedCode) {
      void runValidate();
    }
  }

  function handleRedeem() {
    if (!voucherData) return;
    redeemVoucher(
      { code: voucherData.code, payload: staffNote.trim() ? { staffNote: staffNote.trim() } : undefined },
      {
        onSuccess: () => {
          setRedeemSuccess(true);
        },
      },
    );
  }

  function handleClose() {
    setCodeInput('');
    setValidatedCode('');
    setStaffNote('');
    setRedeemSuccess(false);
    onClose();
  }

  return (
    <Modal visible={visible} onClose={handleClose} title={t('vouchers.redeem.title')} testID="sheet-redeem-voucher">
      {redeemSuccess ? (
        /* ── Success state ── */
        <View className="flex-1 items-center justify-center gap-4 py-12">
          <Text className="text-5xl" accessibilityElementsHidden>
            🎉
          </Text>
          <Text className="text-center text-xl font-bold text-green-500">
            {t('vouchers.redeem.success')}
          </Text>
          <Button
            onPress={handleClose}
            variant="secondary"
            accessibilityLabel={t('common.close')}
          >
            {t('common.close')}
          </Button>
        </View>
      ) : (
        <View className="gap-4">
          {/* Code input row */}
          <View className="gap-2">
            <Input
              label={t('vouchers.redeem.enterCode')}
              placeholder={t('vouchers.redeem.codePlaceholder')}
              value={codeInput}
              testID="input-redeem-code"
              onChangeText={(text) => {
                setCodeInput(text);
                // CR-V19: clear stale validation data immediately when code changes
                if (validatedCode && text.trim().toUpperCase() !== validatedCode) {
                  setValidatedCode('');
                  void queryClient.removeQueries({
                    queryKey: queryKeys.vouchers.validate(validatedCode),
                  });
                }
              }}
              autoCapitalize="characters"
              autoCorrect={false}
              accessibilityLabel={t('vouchers.redeem.enterCode')}
            />
            <Button
              onPress={handleValidate}
              loading={isValidating}
              disabled={!isCodeSafe || isValidating}
              variant="outline"
              accessibilityLabel={t('vouchers.redeem.validateButton')}
            >
              {isValidating
                ? t('vouchers.redeem.validating')
                : t('vouchers.redeem.validateButton')}
            </Button>
          </View>

          {/* Validate error */}
          {validateError && validatedCode ? (
            <Text className="text-center text-sm text-red-500">
              {t('vouchers.redeem.error')}
            </Text>
          ) : null}

          {/* Validated voucher details */}
          {voucherData && !validateError ? (
            <View className="gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900">
              <View className="flex-row items-center justify-between">
                <Text className="font-mono text-lg font-bold text-gray-900 dark:text-white">
                  {voucherData.code}
                </Text>
                <VoucherStatusBadge status={voucherData.status} />
              </View>

              <View className="gap-1">
                <Text className="text-2xl font-extrabold text-green-500">
                  {voucherData.discountPercent}%
                </Text>
                <Text className="text-sm text-gray-500 dark:text-gray-400">
                  {t('vouchers.redeem.issuedBy', { business: voucherData.issuedByBusinessName })}
                </Text>
                <Text className="text-sm text-gray-500 dark:text-gray-400">
                  {t('vouchers.redeem.redemptions', {
                    used: voucherData.redemptionCount,
                    max: voucherData.maxRedemptions,
                  })}
                </Text>
                {voucherData.expiresAt ? (
                  <Text className="text-sm text-gray-500 dark:text-gray-400">
                    {t('vouchers.expiresAt', { date: formatDate(voucherData.expiresAt) })}
                  </Text>
                ) : null}
              </View>

              {/* Staff note */}
              <Input
                label={t('vouchers.redeem.staffNote')}
                placeholder={t('vouchers.redeem.staffNotePlaceholder')}
                value={staffNote}
                onChangeText={setStaffNote}
                accessibilityLabel={t('vouchers.redeem.staffNote')}
                maxLength={500}
              />

              {/* Redeem button */}
              <Button
                onPress={handleRedeem}
                loading={isRedeeming}
                disabled={isRedeeming || voucherData.status !== 'active'}
                size="lg"
                accessibilityLabel={t('vouchers.redeem.redeemButton')}
                testID="button-redeem-submit"
              >
                {isRedeeming
                  ? t('vouchers.redeem.redeeming')
                  : t('vouchers.redeem.redeemButton')}
              </Button>


              {/* Redeem error */}
              {redeemError ? (
                <Text className="text-center text-sm text-red-500">
                  {t('vouchers.redeem.error')}
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>
      )}
    </Modal>
  );
}
