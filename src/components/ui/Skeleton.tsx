import { useEffect } from 'react';
import { View } from 'react-native';
import type { ViewStyle } from 'react-native';
import Reanimated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { cn } from '@/shared/lib/cn';

interface SkeletonProps {
  className?: string;
  width?: number | string;
  height?: number;
  rounded?: 'sm' | 'md' | 'lg' | 'full';
}

export function Skeleton({ className, width, height, rounded = 'md' }: SkeletonProps) {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 800 }),
        withTiming(0.3, { duration: 800 }),
      ),
      -1,
    );
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  const roundedClass = {
    sm: 'rounded',
    md: 'rounded-lg',
    lg: 'rounded-2xl',
    full: 'rounded-full',
  }[rounded];

  return (
    <Reanimated.View
      style={[
        animatedStyle,
        width !== undefined ? ({ width } as ViewStyle) : undefined,
        height !== undefined ? ({ height } as ViewStyle) : undefined,
      ]}
      className={cn('bg-gray-200 dark:bg-gray-700', roundedClass, className)}
    />
  );
}

interface SkeletonGroupProps {
  count?: number;
  className?: string;
}

export function SkeletonList({ count = 3, className }: SkeletonGroupProps) {
  return (
    <View className={cn('gap-3', className)}>
      {Array.from({ length: count }).map((_, i) => (
        <View key={i} className="flex-row items-center gap-3">
          <Skeleton className="h-12 w-12" rounded="full" />
          <View className="flex-1 gap-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </View>
        </View>
      ))}
    </View>
  );
}
