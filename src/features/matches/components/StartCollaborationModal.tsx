import { forwardRef, useRef } from 'react';
import { Pressable, Text, View, ActivityIndicator } from 'react-native';
import BottomSheet, { BottomSheetView, BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { cn } from '@/shared/lib/cn';
import { placeholderColor } from '@/shared/constants/colors';
import { useCollabTemplates } from '../queries/useCollabTemplates';
import { matchesService } from '../services/matches.service';
import { useTranslation } from '@/shared/i18n/useTranslation';

const CollabSchema = z
  .object({
    templateId: z.string().min(1, 'Оберіть шаблон'),
    title: z
      .string()
      .min(2, "Назва обов'язкова")
      .max(100)
      .regex(/^[^\x00-\x1F<>&"']+$/, 'Недопустимі символи в назві'),
    startDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Формат: РРРР-ММ-ДД')
      .refine((d) => {
        const date = new Date(d);
        if (isNaN(date.getTime())) return false;
        // Allow today or future
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return date >= today;
      }, 'Дата початку не може бути в минулому'),
    endDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Формат: РРРР-ММ-ДД')
      .refine((d) => {
        const date = new Date(d);
        return !isNaN(date.getTime());
      }, 'Невірна дата')
      .optional()
      .or(z.literal('')),
  })
  .refine(
    (data) => {
      if (!data.endDate || data.endDate === '') return true;
      return new Date(data.endDate) > new Date(data.startDate);
    },
    {
      message: 'Дата закінчення має бути пізніше дати початку',
      path: ['endDate'],
    },
  );

type CollabFormValues = z.infer<typeof CollabSchema>;

interface StartCollaborationModalProps {
  partnerId: string;
  onClose: () => void;
  onSuccess: (collaborationId: string) => void;
}

const SNAP_POINTS = ['60%', '85%'];

const PARTNER_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

export const StartCollaborationModal = forwardRef<BottomSheet, StartCollaborationModalProps>(
  function StartCollaborationModal({ partnerId, onClose, onSuccess }, ref) {
  const { t } = useTranslation();
  // Fallback internal ref — used if no external ref is provided (shouldn't happen in practice)
  const internalRef = useRef<BottomSheet>(null);
  const sheetRef = (ref as React.RefObject<BottomSheet>) ?? internalRef;

  const { data: templates = [], isLoading: templatesLoading } = useCollabTemplates();

  const { mutate: createCollab, isPending, error: mutationError } = useMutation({
    mutationFn: matchesService.createCollaboration,
    onSuccess: (data) => {
      onSuccess(data.id);
      sheetRef.current?.close();
    },
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<CollabFormValues>({
    resolver: zodResolver(CollabSchema),
    defaultValues: {
      templateId: '',
      title: '',
      startDate: '',
      endDate: '',
    },
  });

  const selectedTemplateId = watch('templateId');

  function onSubmit(values: CollabFormValues) {
    // Guard: reject malformed partnerId before hitting the network
    if (!partnerId || !PARTNER_ID_REGEX.test(partnerId)) return;
    createCollab({
      partnerId,
      templateId: values.templateId,
      title: values.title,
      startDate: values.startDate,
      endDate: values.endDate || undefined,
    });
  }

  return (
    <BottomSheet
      ref={sheetRef}
      snapPoints={SNAP_POINTS}
      onClose={onClose}
      enablePanDownToClose
    >
      <BottomSheetView className="flex-1 px-5 pb-8">
        <Text className="mb-5 text-xl font-bold text-gray-900 dark:text-white">
          {t('matches.collab.title')}
        </Text>

        {/* Template selector */}
        <Text className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
          {t('matches.collab.templateLabel')} *
        </Text>
        {templatesLoading ? (
          <ActivityIndicator size="small" />
        ) : (
          <View className="mb-1 flex-row flex-wrap gap-2">
            {templates.map((tpl) => (
              <Pressable
                key={tpl.id}
                onPress={() => setValue('templateId', tpl.id, { shouldValidate: true })}
                accessibilityRole="button"
                accessibilityLabel={`${t('matches.collab.templateLabel')} ${tpl.name}`}
                accessibilityState={{ selected: selectedTemplateId === tpl.id }}
                className={cn(
                  'rounded-full border px-4 py-2',
                  selectedTemplateId === tpl.id
                    ? 'border-blue-500 bg-blue-500'
                    : 'border-gray-300 bg-white dark:border-gray-700 dark:bg-gray-800',
                )}
              >
                <Text
                  className={cn(
                    'text-sm font-medium',
                    selectedTemplateId === tpl.id
                      ? 'text-white'
                      : 'text-gray-700 dark:text-gray-300',
                  )}
                >
                  {tpl.name}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
        {errors.templateId && (
          <Text className="mb-2 text-xs text-red-500">{errors.templateId.message}</Text>
        )}

        {/* Title */}
        <Text className="mb-1 mt-4 text-sm font-medium text-gray-700 dark:text-gray-300">
          {t('matches.collab.titleLabel')} *
        </Text>
        <Controller
          control={control}
          name="title"
          render={({ field: { onChange, onBlur, value } }) => (
            <BottomSheetTextInput
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder={t('matches.collab.titleLabel')}
              placeholderTextColor={placeholderColor}
              className="mb-1 rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              maxLength={100}
            />
          )}
        />
        {errors.title && (
          <Text className="mb-2 text-xs text-red-500">{errors.title.message}</Text>
        )}

        {/* Start date */}
        <Text className="mb-1 mt-3 text-sm font-medium text-gray-700 dark:text-gray-300">
          {t('matches.collab.startDateLabel')} * ({t('matches.collab.startDateFormat')})
        </Text>
        <Controller
          control={control}
          name="startDate"
          render={({ field: { onChange, onBlur, value } }) => (
            <BottomSheetTextInput
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder="2024-01-01"
              placeholderTextColor={placeholderColor}
              className="mb-1 rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              keyboardType="numeric"
              maxLength={10}
            />
          )}
        />
        {errors.startDate && (
          <Text className="mb-2 text-xs text-red-500">{errors.startDate.message}</Text>
        )}

        {/* End date (optional) */}
        <Text className="mb-1 mt-3 text-sm font-medium text-gray-700 dark:text-gray-300">
          {t('matches.collab.endDateLabel')}
        </Text>
        <Controller
          control={control}
          name="endDate"
          render={({ field: { onChange, onBlur, value } }) => (
            <BottomSheetTextInput
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder="2024-12-31"
              placeholderTextColor={placeholderColor}
              className="mb-1 rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              keyboardType="numeric"
              maxLength={10}
            />
          )}
        />
        {errors.endDate && (
          <Text className="mb-2 text-xs text-red-500">{errors.endDate.message}</Text>
        )}

        {/* Server error */}
        {mutationError && (
          <Text className="mb-3 text-sm text-red-500">{mutationError.message}</Text>
        )}

        {/* Submit */}
        <Pressable
          onPress={() => void handleSubmit(onSubmit)()}
          disabled={isPending}
          accessibilityRole="button"
          accessibilityLabel={t('matches.collab.submitButton')}
          className="mt-5 rounded-xl bg-blue-500 py-3"
          style={({ pressed }) => ({ opacity: pressed || isPending ? 0.7 : 1 })}
        >
          {isPending ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text className="text-center text-base font-semibold text-white">{t('matches.collab.submitButton')}</Text>
          )}
        </Pressable>
      </BottomSheetView>
    </BottomSheet>
  );
});
