import { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { VoucherStatusBadge } from '@/features/vouchers/components/VoucherStatusBadge';
import { useValidateVoucher } from '@/features/vouchers/queries/useValidateVoucher';
import { useRedeemVoucher } from '@/features/vouchers/queries/useRedeemVoucher';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { SAFE_CODE_REGEX } from '@/shared/lib/validation';
import { formatDate } from '@/shared/lib/format';
import { queryKeys } from '@/shared/api/queryKeys';

export default function VoucherRedeemScreen() {
  const { t } = useTranslation();
  const router = useRouter();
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
    if (validatedCode === trimmedCode) {
      void runValidate();
    }
  }

  function handleRedeem() {
    if (!voucherData) return;
    redeemVoucher(
      { code: voucherData.code, payload: staffNote.trim() ? { staffNote: staffNote.trim() } : undefined },
      { onSuccess: () => setRedeemSuccess(true) },
    );
  }

  function handleRedeemAnother() {
    setCodeInput('');
    setValidatedCode('');
    setStaffNote('');
    setRedeemSuccess(false);
  }

  return (
    <SafeAreaView edges={['bottom']} className="flex-1 bg-gray-50 dark:bg-gray-950">
      <Stack.Screen options={{ title: t('vouchers.redeem.title'), headerShown: true }} />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
        >
          {redeemSuccess ? (
            /* ── Success state ── */
            <View className="items-center gap-6 py-16">
              <View className="h-20 w-20 items-center justify-center rounded-full bg-green-500/15">
                <Text className="text-4xl">✓</Text>
              </View>
              <Text className="text-center text-2xl font-bold text-green-500">
                {t('vouchers.redeem.success')}
              </Text>
              <View className="gap-3">
                <Button onPress={handleRedeemAnother} variant="outline">
                  {t('vouchers.redeem.redeemAnother')}
                </Button>
                <Button onPress={() => router.back()} variant="secondary">
                  {t('common.back')}
                </Button>
              </View>
            </View>
          ) : (
            <View className="gap-5">
              {/* Code input */}
              <Card className="gap-3">
                <Text className="text-base font-semibold text-gray-900 dark:text-white">
                  {t('vouchers.redeem.enterCode')}
                </Text>
                <Input
                  placeholder={t('vouchers.redeem.codePlaceholder')}
                  value={codeInput}
                  onChangeText={(text) => {
                    setCodeInput(text);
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
                >
                  {isValidating ? t('vouchers.redeem.validating') : t('vouchers.redeem.validateButton')}
                </Button>

                {validateError && validatedCode ? (
                  <Text className="text-center text-sm text-red-500" accessibilityRole="alert">
                    {t('vouchers.redeem.error')}
                  </Text>
                ) : null}
              </Card>

              {/* Validated voucher details */}
              {voucherData && !validateError ? (
                <Card className="gap-4 border-2 border-green-500/30 bg-green-50 dark:bg-green-950/20">
                  <View className="flex-row items-center justify-between">
                    <Text className="font-mono text-xl font-bold text-gray-900 dark:text-white">
                      {voucherData.code}
                    </Text>
                    <VoucherStatusBadge status={voucherData.status} />
                  </View>

                  <View className="items-center py-2">
                    <Text className="text-4xl font-extrabold text-green-500">
                      {voucherData.discountPercent}%
                    </Text>
                    <Text className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      {t('vouchers.redeem.issuedBy', { business: voucherData.issuedByBusinessName })}
                    </Text>
                  </View>

                  <View className="h-px bg-gray-200 dark:bg-gray-700" />

                  <View className="gap-2">
                    <View className="flex-row justify-between">
                      <Text className="text-sm text-gray-500 dark:text-gray-400">
                        {t('vouchers.redeem.redemptionsLabel')}
                      </Text>
                      <Text className="text-sm font-medium text-gray-900 dark:text-white">
                        {voucherData.redemptionCount}/{voucherData.maxRedemptions}
                      </Text>
                    </View>
                    {voucherData.expiresAt ? (
                      <View className="flex-row justify-between">
                        <Text className="text-sm text-gray-500 dark:text-gray-400">
                          {t('vouchers.redeem.expiresLabel')}
                        </Text>
                        <Text className="text-sm font-medium text-gray-900 dark:text-white">
                          {formatDate(voucherData.expiresAt)}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  <View className="h-px bg-gray-200 dark:bg-gray-700" />

                  {/* Staff note */}
                  <Input
                    label={t('vouchers.redeem.staffNote')}
                    placeholder={t('vouchers.redeem.staffNotePlaceholder')}
                    value={staffNote}
                    onChangeText={setStaffNote}
                    maxLength={500}
                    multiline
                  />

                  {/* Redeem button */}
                  <Button
                    onPress={handleRedeem}
                    loading={isRedeeming}
                    disabled={isRedeeming || voucherData.status !== 'active'}
                    size="lg"
                  >
                    {isRedeeming ? t('vouchers.redeem.redeeming') : t('vouchers.redeem.redeemButton')}
                  </Button>

                  {redeemError ? (
                    <Text className="text-center text-sm text-red-500" accessibilityRole="alert">
                      {t('vouchers.redeem.error')}
                    </Text>
                  ) : null}
                </Card>
              ) : null}
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
