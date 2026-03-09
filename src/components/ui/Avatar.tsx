import { View, Text } from 'react-native';
import { Image } from 'expo-image';
import { cn } from '@/shared/lib/cn';

const PLACEHOLDER_BLURHASH = 'L6PZfSi_.AyE_3t7t7R**0o#DgR4';

interface AvatarProps {
  uri?: string | null;
  name?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeMap = {
  sm: { container: 'h-8 w-8', text: 'text-sm' },
  md: { container: 'h-10 w-10', text: 'text-base' },
  lg: { container: 'h-14 w-14', text: 'text-xl' },
  xl: { container: 'h-20 w-20', text: 'text-2xl' },
};

const sizePixels = { sm: 32, md: 40, lg: 56, xl: 80 };

function getInitials(name?: string | null): string {
  if (!name) return '?';
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

export function Avatar({ uri, name, size = 'md', className }: AvatarProps) {
  const { container, text } = sizeMap[size];
  const px = sizePixels[size];

  return (
    <View
      className={cn(
        'items-center justify-center overflow-hidden rounded-full bg-indigo-100 dark:bg-indigo-900',
        container,
        className,
      )}
    >
      {uri ? (
        <Image
          source={{ uri }}
          style={{ width: px, height: px }}
          contentFit="cover"
          accessibilityLabel={name ?? 'Avatar'}
          transition={200}
          placeholder={{ blurhash: PLACEHOLDER_BLURHASH }}
        />
      ) : (
        <Text className={cn('font-semibold text-indigo-600 dark:text-indigo-300', text)}>
          {getInitials(name)}
        </Text>
      )}
    </View>
  );
}
