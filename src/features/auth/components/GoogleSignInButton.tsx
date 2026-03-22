import { Pressable, Text, View, ActivityIndicator } from 'react-native';
import { iconColors, brandColors } from '@/shared/constants/colors';
import { useTranslation } from '@/shared/i18n/useTranslation';

interface GoogleSignInButtonProps {
  onPress: () => void;
  loading?: boolean;
  mode?: 'signIn' | 'signUp';
}

export function GoogleSignInButton({ onPress, loading = false, mode = 'signIn' }: GoogleSignInButtonProps): React.JSX.Element {
  const { t } = useTranslation();
  const label = mode === 'signUp' ? t('auth.signUp.googleButton') : t('auth.signIn.googleButton');

  return (
    <Pressable
      testID="button-google-signin"
      onPress={onPress}
      disabled={loading}
      className="h-14 flex-row items-center justify-center rounded-xl border border-gray-200 bg-white active:opacity-75 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800"
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: loading, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator size="small" color={iconColors.spinner} />
      ) : (
        <View className="flex-row items-center gap-3">
          {/* Google "G" logo rendered with colored text segments */}
          <View className="h-5 w-5 items-center justify-center">
            <Text className="text-base font-bold" style={{ color: brandColors.google }}>
              G
            </Text>
          </View>
          <Text testID="text-google-label" className="text-base font-semibold text-gray-700 dark:text-gray-200">
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}
