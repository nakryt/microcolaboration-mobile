import { useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useClaimVoucher } from '../queries/useClaimVoucher';
import { VoucherCodeDisplay } from './VoucherCodeDisplay';
import type { ClaimPreviewResponse, ClaimVoucherResponse } from '@/shared/api/vouchers';

interface VoucherClaimCardProps {
  preview: ClaimPreviewResponse;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function VoucherClaimCard({ preview }: VoucherClaimCardProps) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [claimedVoucher, setClaimedVoucher] = useState<ClaimVoucherResponse | null>(null);

  const { mutate: claimVoucher, isPending, error } = useClaimVoucher(preview.claimToken);

  const trimmedEmail = email.trim();
  const isEmailInvalid = trimmedEmail.length > 0 && !EMAIL_REGEX.test(trimmedEmail);

  function handleClaim() {
    claimVoucher(
      {
        customerEmail: email.trim() || undefined,
        customerPhone: phone.trim() || undefined,
      },
      {
        onSuccess: (data) => {
          setClaimedVoucher(data);
        },
      },
    );
  }

  if (claimedVoucher) {
    return (
      <View className="gap-4">
        <Text className="text-center text-xl font-bold text-green-500">
          {t('vouchers.claim.success')}
        </Text>
        <VoucherCodeDisplay
          code={claimedVoucher.code}
          discountPercent={claimedVoucher.discountPercent}
          businessName={claimedVoucher.redeemableAtBusinessName}
          expiresAt={claimedVoucher.expiresAt}
        />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1"
    >
      <ScrollView
        contentContainerClassName="gap-6 pb-8"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Offer card */}
        <View className="items-center gap-2 rounded-2xl bg-white p-6 shadow-sm dark:bg-gray-900">
          <Text className="text-6xl font-extrabold text-indigo-500" testID="text-voucher-title">
            {preview.discountPercent}%
          </Text>
          <Text className="text-lg font-semibold text-gray-900 dark:text-white">
            {t('vouchers.claim.discount', { percent: String(preview.discountPercent) })}
          </Text>
          <Text className="text-base text-gray-600 dark:text-gray-400">
            {t('vouchers.claim.at', { business: preview.redeemableAtBusinessName })}
          </Text>
          {preview.redeemableAtBusinessCity ? (
            <Text className="text-sm text-gray-400 dark:text-gray-500">
              {t('vouchers.claim.city', { city: preview.redeemableAtBusinessCity })}
            </Text>
          ) : null}
        </View>

        {/* Optional contact fields */}
        <View className="gap-4">
          <Input
            label={t('vouchers.claim.emailLabel')}
            placeholder={t('vouchers.claim.emailPlaceholder')}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="emailAddress"
            accessibilityLabel={t('vouchers.claim.emailLabel')}
            testID="input-customer-email"
          />
          {isEmailInvalid ? (
            <Text className="text-sm text-red-500">
              {t('auth.validation.emailInvalid')}
            </Text>
          ) : null}
          <Input
            label={t('vouchers.claim.phoneLabel')}
            placeholder={t('vouchers.claim.phonePlaceholder')}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            textContentType="telephoneNumber"
            accessibilityLabel={t('vouchers.claim.phoneLabel')}
            testID="input-customer-phone"
          />
        </View>

        {/* Error */}
        {error ? (
          <Text className="text-center text-sm text-red-500">
            {t('vouchers.claim.error')}
          </Text>
        ) : null}

        {/* Claim button */}
        <Button
          onPress={handleClaim}
          loading={isPending}
          disabled={isPending || isEmailInvalid}
          size="lg"
          accessibilityLabel={t('vouchers.claim.claimButton')}
          className="w-full"
          testID="button-claim"
        >
          {isPending ? t('vouchers.claim.claiming') : t('vouchers.claim.claimButton')}
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
