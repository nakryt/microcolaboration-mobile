import { useCallback, useRef, useState } from 'react';
import { View, Text, ScrollView, RefreshControl, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import type BottomSheet from '@gorhom/bottom-sheet';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Skeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { Card } from '@/components/ui/Card';
import { CollaborationActions } from '@/features/collaborations/components/CollaborationActions';
import { QrCodeSection } from '@/features/collaborations/components/QrCodeSection';
import { VoucherStatsCard } from '@/features/collaborations/components/VoucherStatsCard';
import { VoucherIssueSheet } from '@/features/vouchers/components/VoucherIssueSheet';
import { EditTermsSheet } from '@/features/collaborations/components/EditTermsSheet';
import { useCollaborationDetail } from '@/features/collaborations/hooks/useCollaborationDetail';
import { toStatusType } from '@/features/collaborations/utils/statusMapping';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useAuthStore } from '@/stores/useAuthStore';
import { isSafeImageUrl } from '@/shared/lib/images';
import { formatDate } from '@/shared/lib/format';
import type { CollaborationTerms } from '@/shared/api/collaborations';
import { SAFE_ID_REGEX } from '@/shared/lib/validation';

function DetailSkeleton() {
  return (
    <View className="gap-4 px-4 pt-6">
      <View className="items-center gap-3">
        <Skeleton className="h-20 w-20" rounded="full" />
        <Skeleton className="h-6 w-48" rounded="md" />
        <Skeleton className="h-4 w-32" rounded="md" />
      </View>
      <Skeleton className="h-24 w-full" rounded="lg" />
      <Skeleton className="h-12 w-full" rounded="lg" />
      <Skeleton className="h-40 w-full" rounded="lg" />
    </View>
  );
}

interface InfoRowProps {
  label: string;
  value: string;
}

function InfoRow({ label, value }: InfoRowProps) {
  return (
    <View className="flex-row items-start justify-between gap-4 py-2">
      <Text className="text-sm text-gray-500 dark:text-gray-400">{label}</Text>
      <Text className="flex-1 text-right text-sm font-medium text-gray-900 dark:text-white">
        {value}
      </Text>
    </View>
  );
}

interface TermsCardProps {
  terms: CollaborationTerms | null;
  canEdit: boolean;
  onEdit: () => void;
}

function TermsCard({ terms, canEdit, onEdit }: TermsCardProps) {
  const { t } = useTranslation();
  const hasTerms = terms && (
    terms.discountPercent !== undefined ||
    terms.validDays !== undefined ||
    terms.maxCoupons !== undefined ||
    (terms.customTerms && terms.customTerms.length > 0)
  );

  return (
    <Card className="gap-3">
      <View className="flex-row items-center justify-between">
        <Text className="text-base font-semibold text-gray-900 dark:text-white">
          {t('collaborations.editTerms.title')}
        </Text>
        {canEdit ? (
          <Button
            onPress={onEdit}
            variant="outline"
            size="sm"
            accessibilityLabel={t('common.edit')}
          >
            {t('common.edit')}
          </Button>
        ) : null}
      </View>

      {hasTerms ? (
        <View className="gap-0">
          {terms.discountPercent !== undefined ? (
            <>
              <InfoRow
                label={t('collaborations.editTerms.discountPercent')}
                value={`${terms.discountPercent}%`}
              />
              <View className="h-px bg-gray-100 dark:bg-gray-800" />
            </>
          ) : null}
          {terms.validDays !== undefined ? (
            <>
              <InfoRow
                label={t('collaborations.editTerms.validDays')}
                value={`${terms.validDays}`}
              />
              <View className="h-px bg-gray-100 dark:bg-gray-800" />
            </>
          ) : null}
          {terms.maxCoupons !== undefined && terms.maxCoupons !== null ? (
            <>
              <InfoRow
                label={t('collaborations.editTerms.maxCoupons')}
                value={`${terms.maxCoupons}`}
              />
              <View className="h-px bg-gray-100 dark:bg-gray-800" />
            </>
          ) : null}
          {terms.customTerms && terms.customTerms.length > 0 ? (
            <View className="py-2">
              <Text className="mb-1 text-sm text-gray-500 dark:text-gray-400">
                {t('collaborations.editTerms.customTerms')}
              </Text>
              <Text className="text-sm text-gray-900 dark:text-white">
                {terms.customTerms}
              </Text>
            </View>
          ) : null}
        </View>
      ) : (
        <Text className="text-sm text-gray-400 dark:text-gray-500">
          {t('collaborations.editTerms.noTerms')}
        </Text>
      )}
    </Card>
  );
}

export default function CollaborationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const currentBusinessId = useAuthStore((state) => state.user?.businessId ?? null);

  const isValidId = typeof id === 'string' && SAFE_ID_REGEX.test(id);
  const safeId = isValidId ? id : '';

  const { data, isLoading, isError, refetch, isRefetching } = useCollaborationDetail(safeId);
  const editTermsRef = useRef<BottomSheet>(null);
  const [showEditTerms, setShowEditTerms] = useState(false);
  const [showIssueVoucher, setShowIssueVoucher] = useState(false);

  const handleRefresh = useCallback(() => {
    void refetch();
  }, [refetch]);

  if (!isValidId) {
    return (
      <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-white dark:bg-gray-950">
        <Stack.Screen options={{ title: t('collaborations.detail.title'), headerShown: true }} />
        <View className="flex-1 items-center justify-center gap-4 px-8">
          <Text className="text-center text-base text-gray-600 dark:text-gray-400">
            {t('common.loadError')}
          </Text>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel={t('common.back')}
            className="rounded-xl bg-indigo-500 px-6 py-3"
            style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
          >
            <Text className="font-semibold text-white">{t('common.back')}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (isLoading) {
    return (
      <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-white dark:bg-gray-950">
        <Stack.Screen options={{ title: t('collaborations.detail.title'), headerShown: true }} />
        <DetailSkeleton />
      </SafeAreaView>
    );
  }

  if (isError || !data) {
    return (
      <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-white dark:bg-gray-950">
        <Stack.Screen options={{ title: t('collaborations.detail.title'), headerShown: true }} />
        <ErrorState
          message={t('common.loadError')}
          onRetry={handleRefresh}
          retryLabel={t('common.retry')}
        />
      </SafeAreaView>
    );
  }

  const partnerName = data.partner?.name ?? '—';
  const logoUrl = data.partner?.logoUrl ?? null;
  const safeLogoUrl = isSafeImageUrl(logoUrl) ? logoUrl : null;
  const statusType = toStatusType(data.status);

  const screenTitle = data.title ?? partnerName;

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-gray-50 dark:bg-gray-950">
      <Stack.Screen options={{ title: screenTitle, headerShown: true }} />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={handleRefresh} />
        }
      >
        {/* Partner header */}
        <View className="items-center gap-3 bg-white px-5 pb-6 pt-5 dark:bg-gray-900">
          <Avatar
            uri={safeLogoUrl}
            name={partnerName}
            size="xl"
          />
          <View className="items-center gap-1">
            <Text className="text-xl font-bold text-gray-900 dark:text-white">
              {partnerName}
            </Text>
            {data.title ? (
              <Text className="text-sm text-gray-500 dark:text-gray-400">
                {data.title}
              </Text>
            ) : null}
          </View>
          <StatusBadge status={statusType} />
        </View>

        <View className="gap-4 px-4 pt-4">
          {/* Actions */}
          <CollaborationActions
            collaboration={data}
            currentBusinessId={currentBusinessId}
          />

          {/* Info card */}
          <Card>
            <Text className="mb-2 text-base font-semibold text-gray-900 dark:text-white">
              {t('collaborations.detail.title')}
            </Text>
            <View className="gap-0">
              {data.type ? (
                <>
                  <InfoRow label={t('collaborations.detail.type')} value={data.type} />
                  <View className="h-px bg-gray-100 dark:bg-gray-800" />
                </>
              ) : null}

              {data.template ? (
                <>
                  <InfoRow
                    label={t('collaborations.detail.template')}
                    value={data.template.name}
                  />
                  <View className="h-px bg-gray-100 dark:bg-gray-800" />
                </>
              ) : null}

              <InfoRow
                label={t('collaborations.detail.startDate')}
                value={data.startDate ? formatDate(data.startDate) : '—'}
              />
              <View className="h-px bg-gray-100 dark:bg-gray-800" />
              <InfoRow
                label={t('collaborations.detail.endDate')}
                value={data.endDate ? formatDate(data.endDate) : t('collaborations.detail.noEndDate')}
              />
            </View>
          </Card>

          {/* Terms section */}
          <TermsCard
            terms={(data.terms as CollaborationTerms | null) ?? null}
            canEdit={data.status === 'proposed' || data.status === 'active'}
            onEdit={() => {
              setShowEditTerms(true);
              editTermsRef.current?.snapToIndex(0);
            }}
          />

          {/* QR code section */}
          {data.qrCodes.length > 0 ? (
            <QrCodeSection
              qrCodes={data.qrCodes}
              collaborationTitle={data.title}
              collaborationId={data.id}
              businessId={currentBusinessId ?? ''}
            />
          ) : null}

          {/* Voucher stats */}
          {data.qrCodes.length > 0 ? (
            <VoucherStatsCard collaborationId={data.id} qrCodes={data.qrCodes} />
          ) : null}

          {/* Issue Voucher button — only for active collaborations with terms */}
          {data.status === 'active' && data.terms?.discountPercent ? (
            <Button
              onPress={() => setShowIssueVoucher(true)}
              size="lg"
              accessibilityLabel={t('vouchers.issue.button')}
            >
              {t('vouchers.issue.button')}
            </Button>
          ) : null}
        </View>
      </ScrollView>

      {/* Edit Terms Bottom Sheet */}
      {showEditTerms ? (
        <EditTermsSheet
          ref={editTermsRef}
          collaborationId={data.id}
          currentTerms={(data.terms as CollaborationTerms | null) ?? null}
          onClose={() => setShowEditTerms(false)}
          onSuccess={() => void refetch()}
        />
      ) : null}

      {/* Issue Voucher Sheet */}
      <VoucherIssueSheet
        visible={showIssueVoucher}
        onClose={() => setShowIssueVoucher(false)}
        collaborationId={data.id}
        discountPercent={data.terms?.discountPercent ?? 0}
        partnerName={partnerName}
      />
    </SafeAreaView>
  );
}
