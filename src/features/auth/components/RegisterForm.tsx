import { useState, useEffect } from 'react';
import { View, Pressable, Text } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react-native';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { RegisterSchema } from '../utils/validation';
import type { RegisterInput } from '../utils/validation';
import { iconColors } from '@/shared/constants/colors';
import { useTranslation } from '@/shared/i18n/useTranslation';

interface RegisterFormProps {
  onSubmit: (data: RegisterInput) => void;
  apiError?: string;
  isLoading: boolean;
}

type PasswordStrength = 'weak' | 'fair' | 'strong';

function getPasswordStrength(password: string): PasswordStrength {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return 'weak';
  if (score === 2) return 'fair';
  return 'strong';
}

const strengthConfig: Record<PasswordStrength, { label: string; color: string; bars: number }> = {
  weak: { label: 'Слабкий', color: 'bg-red-500', bars: 1 },
  fair: { label: 'Середній', color: 'bg-yellow-500', bars: 2 },
  strong: { label: 'Надійний', color: 'bg-green-500', bars: 3 },
};

interface PasswordStrengthIndicatorProps {
  password: string;
}

function PasswordStrengthIndicator({ password }: PasswordStrengthIndicatorProps): React.JSX.Element | null {
  if (!password) return null;

  const strength = getPasswordStrength(password);
  const config = strengthConfig[strength];

  return (
    <View
      className="mt-1.5"
      accessibilityRole="progressbar"
      accessibilityLabel={`Надійність пароля: ${config.label}`}
      accessibilityLiveRegion="polite"
    >
      <View className="flex-row gap-1">
        {[1, 2, 3].map((bar) => (
          <View
            key={bar}
            className={`h-1 flex-1 rounded-full ${bar <= config.bars ? config.color : 'bg-gray-200 dark:bg-gray-700'}`}
          />
        ))}
      </View>
      <Text className="mt-1 text-xs text-gray-500 dark:text-gray-400">{config.label} пароль</Text>
    </View>
  );
}

export function RegisterForm({ onSubmit, apiError, isLoading }: RegisterFormProps): React.JSX.Element {
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const passwordValue = watch('password');

  useEffect(() => {
    if (apiError) {
      setValue('password', '');
      setValue('confirmPassword', '');
    }
  }, [apiError, setValue]);

  const togglePassword = (): void => setShowPassword((prev) => !prev);
  const toggleConfirm = (): void => setShowConfirm((prev) => !prev);

  return (
    <View className="gap-4">
      <Controller
        control={control}
        name="name"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Імʼя (необовʼязково)"
            placeholder="Ваше імʼя"
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
            value={value ?? ''}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.name?.message}
            accessibilityLabel="Імʼя"
          />
        )}
      />

      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label={t('auth.signUp.emailLabel')}
            placeholder={t('auth.signUp.emailPlaceholder')}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.email?.message}
            accessibilityLabel={t('auth.signUp.emailLabel')}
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
                label={t('auth.signUp.passwordLabel')}
                placeholder={t('auth.signUp.passwordPlaceholder')}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
                accessibilityLabel={t('auth.signUp.passwordLabel')}
              />
              <Pressable
                onPress={togglePassword}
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
        <PasswordStrengthIndicator password={passwordValue} />
      </View>

      <View>
        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { onChange, onBlur, value } }) => (
            <View className="relative">
              <Input
                label={t('auth.signUp.confirmPasswordLabel')}
                placeholder={t('auth.signUp.confirmPasswordPlaceholder')}
                secureTextEntry={!showConfirm}
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.confirmPassword?.message}
                accessibilityLabel={t('auth.signUp.confirmPasswordLabel')}
              />
              <Pressable
                onPress={toggleConfirm}
                className="absolute bottom-3 right-3"
                accessibilityRole="button"
                accessibilityLabel={showConfirm ? 'Приховати підтвердження' : 'Показати підтвердження'}
                hitSlop={14}
              >
                {showConfirm ? (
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
        accessibilityLabel={t('auth.signUp.submitButton')}
      >
        {t('auth.signUp.submitButton')}
      </Button>
    </View>
  );
}
