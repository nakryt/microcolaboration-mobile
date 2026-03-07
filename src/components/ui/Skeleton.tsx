import { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import { cn } from '@/shared/lib/cn';

interface SkeletonProps {
  className?: string;
  width?: number | string;
  height?: number;
  rounded?: 'sm' | 'md' | 'lg' | 'full';
}

export function Skeleton({ className, rounded = 'md' }: SkeletonProps) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 800, useNativeDriver: true }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  const roundedClass = {
    sm: 'rounded',
    md: 'rounded-lg',
    lg: 'rounded-2xl',
    full: 'rounded-full',
  }[rounded];

  return (
    <Animated.View
      style={{ opacity }}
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
