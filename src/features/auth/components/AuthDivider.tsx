import { View, Text } from 'react-native';

interface AuthDividerProps {
  label: string;
}

export function AuthDivider({ label }: AuthDividerProps): React.JSX.Element {
  return (
    <View className="my-6 flex-row items-center gap-3">
      <View className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
      <Text className="text-sm text-gray-400 dark:text-gray-500">{label}</Text>
      <View className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
    </View>
  );
}
