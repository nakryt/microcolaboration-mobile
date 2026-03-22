import { forwardRef, useRef } from 'react';
import { Text } from 'react-native';
import BottomSheet, { BottomSheetTextInput, BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { placeholderColor } from '@/shared/constants/colors';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useUpdateCollaboration } from '../hooks/useUpdateCollaboration';
import type { CollaborationTerms } from '@/shared/api/collaborations';

const TermsSchema = z.object({
  discountPercent: z.string().refine(
    (v) => v === '' || (/^\d+$/.test(v) && Number(v) >= 0 && Number(v) <= 100),
    'Must be 0–100',
  ),
  validDays: z.string().refine(
    (v) => v === '' || (/^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 365),
    'Must be 1–365',
  ),
  maxCoupons: z.string().refine(
    (v) => v === '' || (/^\d+$/.test(v) && Number(v) >= 1),
    'Must be 1 or more',
  ),
  customTerms: z.string().max(5000).optional(),
});

type TermsFormValues = z.infer<typeof TermsSchema>;

interface EditTermsSheetProps {
  collaborationId: string;
  currentTerms: CollaborationTerms | null;
  onClose: () => void;
  onSuccess: () => void;
}

const SNAP_POINTS = ['65%', '90%'];

export const EditTermsSheet = forwardRef<BottomSheet, EditTermsSheetProps>(
  function EditTermsSheet({ collaborationId, currentTerms, onClose, onSuccess }, ref) {
    const { t } = useTranslation();
    const internalRef = useRef<BottomSheet>(null);
    const sheetRef = (ref as React.RefObject<BottomSheet>) ?? internalRef;

    const { mutate: updateCollab, isPending } = useUpdateCollaboration(collaborationId);

    const {
      control,
      handleSubmit,
      formState: { errors },
    } = useForm<TermsFormValues>({
      resolver: zodResolver(TermsSchema),
      defaultValues: {
        discountPercent: currentTerms?.discountPercent?.toString() ?? '',
        validDays: currentTerms?.validDays?.toString() ?? '',
        maxCoupons: currentTerms?.maxCoupons?.toString() ?? '',
        customTerms: currentTerms?.customTerms ?? '',
      },
    });

    function onSubmit(values: TermsFormValues) {
      const terms: CollaborationTerms = {};

      if (values.discountPercent !== '') terms.discountPercent = Number(values.discountPercent);
      if (values.validDays !== '') terms.validDays = Number(values.validDays);
      if (values.maxCoupons !== '') terms.maxCoupons = Number(values.maxCoupons);
      if (values.customTerms && values.customTerms !== '') terms.customTerms = values.customTerms;

      updateCollab(
        { terms },
        {
          onSuccess: () => {
            onSuccess();
            sheetRef.current?.close();
          },
        },
      );
    }

    return (
      <BottomSheet
        ref={sheetRef}
        snapPoints={SNAP_POINTS}
        onClose={onClose}
        enablePanDownToClose
        testID="sheet-edit-terms"
      >
        <BottomSheetScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}>
          <Text className="mb-5 text-xl font-bold text-gray-900 dark:text-white">
            {t('collaborations.editTerms.title')}
          </Text>

          {/* Discount Percent */}
          <Text className="mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
            {t('collaborations.editTerms.discountPercent')}
          </Text>
          <Controller
            control={control}
            name="discountPercent"
            render={({ field: { onChange, onBlur, value } }) => (
              <BottomSheetTextInput
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder="0–100"
                placeholderTextColor={placeholderColor}
                keyboardType="numeric"
                maxLength={3}
                className="mb-1 rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            )}
          />
          {errors.discountPercent && (
            <Text className="mb-2 text-xs text-red-500">{errors.discountPercent.message}</Text>
          )}

          {/* Valid Days */}
          <Text className="mb-1 mt-3 text-sm font-medium text-gray-700 dark:text-gray-300">
            {t('collaborations.editTerms.validDays')}
          </Text>
          <Controller
            control={control}
            name="validDays"
            render={({ field: { onChange, onBlur, value } }) => (
              <BottomSheetTextInput
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder="1–365"
                placeholderTextColor={placeholderColor}
                keyboardType="numeric"
                maxLength={3}
                className="mb-1 rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            )}
          />
          {errors.validDays && (
            <Text className="mb-2 text-xs text-red-500">{errors.validDays.message}</Text>
          )}

          {/* Max Coupons */}
          <Text className="mb-1 mt-3 text-sm font-medium text-gray-700 dark:text-gray-300">
            {t('collaborations.editTerms.maxCoupons')}
          </Text>
          <Controller
            control={control}
            name="maxCoupons"
            render={({ field: { onChange, onBlur, value } }) => (
              <BottomSheetTextInput
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder={t('collaborations.editTerms.unlimited')}
                placeholderTextColor={placeholderColor}
                keyboardType="numeric"
                maxLength={6}
                className="mb-1 rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            )}
          />
          {errors.maxCoupons && (
            <Text className="mb-2 text-xs text-red-500">{errors.maxCoupons.message}</Text>
          )}

          {/* Custom Terms */}
          <Text className="mb-1 mt-3 text-sm font-medium text-gray-700 dark:text-gray-300">
            {t('collaborations.editTerms.customTerms')}
          </Text>
          <Controller
            control={control}
            name="customTerms"
            render={({ field: { onChange, onBlur, value } }) => (
              <BottomSheetTextInput
                value={value ?? ''}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder={t('collaborations.editTerms.customTermsPlaceholder')}
                placeholderTextColor={placeholderColor}
                multiline
                numberOfLines={4}
                maxLength={5000}
                className="mb-1 min-h-[100px] rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                style={{ textAlignVertical: 'top' }}
              />
            )}
          />
          {errors.customTerms && (
            <Text className="mb-2 text-xs text-red-500">{errors.customTerms.message}</Text>
          )}

          {/* Submit */}
          <Button
            testID="button-save-terms"
            onPress={() => void handleSubmit(onSubmit)()}
            loading={isPending}
            variant="primary"
            size="lg"
            className="mt-5"
            accessibilityLabel={t('common.save')}
          >
            {t('common.save')}
          </Button>
        </BottomSheetScrollView>
      </BottomSheet>
    );
  },
);
