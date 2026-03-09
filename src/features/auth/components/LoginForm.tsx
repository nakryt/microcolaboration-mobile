import { useState, useEffect } from 'react';
import { View, Pressable, Text } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react-native';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { LoginSchema } from '../utils/validation';
import type { LoginInput } from '../utils/validation';
import { iconColors } from '@/shared/constants/colors';
import { useTranslation } from '@/shared/i18n/useTranslation';

interface LoginFormProps {
  onSubmit: (data: LoginInput) => void;
  apiError?: string;
  isLoading: boolean;
}

export function LoginForm({ onSubmit, apiError, isLoading }: LoginFormProps): React.JSX.Element {
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(LoginSchema),
    defaultValues: { email: '', password: '' },
  });

  useEffect(() => {
    if (apiError) {
      setValue('password', '');
    }
  }, [apiError, setValue]);

  const togglePasswordVisibility = (): void => setShowPassword((prev) => !prev);

  return (
    <View className="gap-4">
      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label={t('auth.signIn.emailLabel')}
            placeholder={t('auth.signIn.emailPlaceholder')}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.email?.message}
            accessibilityLabel={t('auth.signIn.emailLabel')}
          />
        )}
      />

      <View>
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <View className="relative">
              <Input
                label={t('auth.signIn.passwordLabel')}
                placeholder={t('auth.signIn.passwordPlaceholder')}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoComplete="password"
                textContentType="password"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
                accessibilityLabel={t('auth.signIn.passwordLabel')}
              />
              <Pressable
                onPress={togglePasswordVisibility}
                className="absolute bottom-3 right-3"
                accessibilityRole="button"
                accessibilityLabel={showPassword ? 'Приховати пароль' : 'Показати пароль'}
                hitSlop={14}
              >
                {showPassword ? (
                  <EyeOff size={20} color={iconColors.muted} />
                ) : (
                  <Eye size={20} color={iconColors.muted} />
                )}
              </Pressable>
            </View>
          )}
        />
      </View>

      {apiError ? (
        <View
          className="rounded-xl bg-red-50 px-4 py-3 dark:bg-red-950"
          accessibilityRole="alert"
        >
          <Text className="text-sm text-red-600 dark:text-red-400">{apiError}</Text>
        </View>
      ) : null}

      <Button
        onPress={handleSubmit(onSubmit)}
        loading={isLoading}
        disabled={isLoading}
        variant="primary"
        size="lg"
        accessibilityLabel={t('auth.signIn.submitButton')}
      >
        {t('auth.signIn.submitButton')}
      </Button>
    </View>
  );
}
