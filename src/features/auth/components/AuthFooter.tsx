import { View, Text, Pressable } from 'react-native';

interface AuthFooterProps {
  prompt: string;
  linkLabel: string;
  onPress: () => void;
}

export function AuthFooter({ prompt, linkLabel, onPress }: AuthFooterProps): React.JSX.Element {
  return (
    <View className="mt-8 flex-row items-center justify-center gap-1">
      <Text className="text-sm text-gray-500 dark:text-gray-400">{prompt}</Text>
      <Pressable
        onPress={onPress}
        accessibilityRole="link"
        accessibilityLabel={linkLabel}
        hitSlop={8}
      >
        <Text className="text-sm font-semibold text-indigo-500">{linkLabel}</Text>
      </Pressable>
    </View>
  );
}
