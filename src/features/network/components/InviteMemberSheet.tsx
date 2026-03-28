import { forwardRef, useCallback } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator, Alert } from 'react-native';
import BottomSheet, { BottomSheetView, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import type { BottomSheetBackdropProps } from '@gorhom/bottom-sheet';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { useInviteMember } from '../queries/useOrganization';
import { placeholderColor } from '@/shared/constants/colors';

const InviteSchema = z.object({
  email: z.string().email(),
  role: z.enum(['admin', 'member']),
});

type InviteFormValues = z.infer<typeof InviteSchema>;

const ROLE_OPTIONS: Array<{ value: InviteFormValues['role'] }> = [
  { value: 'member' },
  { value: 'admin' },
];

interface InviteMemberSheetProps {
  orgId: string;
  onSuccess: () => void;
}

export const InviteMemberSheet = forwardRef<BottomSheet, InviteMemberSheetProps>(
  function InviteMemberSheet({ orgId, onSuccess }, ref) {
    const { t } = useTranslation();
    const { mutate: invite, isPending } = useInviteMember(orgId);

    // Role label lookup — avoids unsafe dynamic key construction
    const roleLabels: Record<InviteFormValues['role'], string> = {
      member: t('network.team.roleMember'),
      admin: t('network.team.roleAdmin'),
    };

    const {
      control,
      handleSubmit,
      reset,
      formState: { errors },
    } = useForm<InviteFormValues>({
      resolver: zodResolver(InviteSchema),
      defaultValues: { email: '', role: 'member' },
    });

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop {...props} disappearsOnIndex={-1} appearsOnIndex={0} />
      ),
      [],
    );

    const onSubmit = handleSubmit((data) => {
      invite(
        { email: data.email, role: data.role },
        {
          onSuccess: () => {
            reset();
            onSuccess();
          },
          onError: () => {
            Alert.alert('', t('common.genericError'));
          },
        },
      );
    });

    return (
      <BottomSheet
        ref={ref}
        index={-1}
        snapPoints={['55%']}
        enableDynamicSizing={false}
        enablePanDownToClose
        backdropComponent={renderBackdrop}
      >
        <BottomSheetView className="flex-1 px-4 pb-8 pt-2">
          <Text
            className="mb-6 text-lg font-bold text-gray-900 dark:text-white"
            accessibilityRole="header"
          >
            {t('network.team.inviteTitle')}
          </Text>

          {/* Email field */}
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <View className="mb-4">
                <Text className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                  {t('network.team.emailPlaceholder')}
                </Text>
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  placeholder={t('network.team.emailPlaceholder')}
                  placeholderTextColor={placeholderColor}
                  accessibilityLabel={t('network.team.emailPlaceholder')}
                  className="min-h-[48px] rounded-xl border border-gray-200 bg-white px-4 text-base text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                />
                {errors.email && (
                  <Text className="mt-1 text-xs text-red-500">{t('common.required')}</Text>
                )}
              </View>
            )}
          />

          {/* Role picker */}
          <Controller
            control={control}
            name="role"
            render={({ field: { onChange, value } }) => (
              <View className="mb-6">
                <Text className="mb-2 text-xs font-medium text-gray-500 dark:text-gray-400">
                  {t('network.team.selectRole')}
                </Text>
                <View className="flex-row gap-3">
                  {ROLE_OPTIONS.map((opt) => (
                    <Pressable
                      key={opt.value}
                      onPress={() => onChange(opt.value)}
                      accessibilityRole="radio"
                      accessibilityLabel={roleLabels[opt.value]}
                      accessibilityState={{ checked: value === opt.value }}
                      className={`flex-1 items-center rounded-xl border py-3 ${
                        value === opt.value
                          ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                          : 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900'
                      }`}
                    >
                      <Text
                        className={`text-sm font-medium ${
                          value === opt.value
                            ? 'text-purple-600 dark:text-purple-400'
                            : 'text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        {roleLabels[opt.value]}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}
          />

          {/* Submit */}
          <Pressable
            onPress={() => void onSubmit()}
            disabled={isPending}
            accessibilityRole="button"
            accessibilityLabel={t('network.team.sendInvite')}
            accessibilityState={{ busy: isPending, disabled: isPending }}
            className="h-14 items-center justify-center rounded-xl bg-purple-600 active:bg-purple-700 disabled:opacity-50"
          >
            {isPending ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-base font-semibold text-white">
                {t('network.team.sendInvite')}
              </Text>
            )}
          </Pressable>
        </BottomSheetView>
      </BottomSheet>
    );
  },
);
