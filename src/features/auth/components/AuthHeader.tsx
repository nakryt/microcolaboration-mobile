import { View, Text } from 'react-native';
import { brandColors } from '@/shared/constants/colors';

interface AuthHeaderProps {
  title: string;
  subtitle?: string;
}

export function AuthHeader({ title, subtitle }: AuthHeaderProps): React.JSX.Element {
  return (
    <View testID="header-auth" className="mb-8 items-center">
      {/* App logo wordmark */}
      <View
        testID="image-logo"
        className="mb-6 h-16 w-16 items-center justify-center rounded-2xl"
        style={{ backgroundColor: brandColors.primary }}
        accessibilityRole="image"
        accessibilityLabel="MicroCollab logo"
      >
        <Text className="text-2xl font-bold text-white">MC</Text>
      </View>

      <Text testID="text-title" className="text-2xl font-bold text-gray-900 dark:text-white">{title}</Text>

      {subtitle ? (
        <Text className="mt-2 text-center text-base text-gray-500 dark:text-gray-400">
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}
