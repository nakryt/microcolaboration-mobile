import { Pressable, Text, View, ActivityIndicator } from 'react-native';
import { iconColors, brandColors } from '@/shared/constants/colors';

interface GoogleSignInButtonProps {
  onPress: () => void;
  loading?: boolean;
}

export function GoogleSignInButton({ onPress, loading = false }: GoogleSignInButtonProps): React.JSX.Element {
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      className="h-14 flex-row items-center justify-center rounded-xl border border-gray-200 bg-white active:opacity-75 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800"
      accessibilityRole="button"
      accessibilityLabel="Продовжити з Google"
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
          <Text className="text-base font-semibold text-gray-700 dark:text-gray-200">
            Продовжити з Google
          </Text>
        </View>
      )}
    </Pressable>
  );
}
