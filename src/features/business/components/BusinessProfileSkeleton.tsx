import React from 'react';
import { View } from 'react-native';
import { Skeleton } from '@/components/ui/Skeleton';

// CR-B26: removed React.memo — the component takes no props so memoisation provides no benefit
export function BusinessProfileSkeleton() {
  return (
    <View testID="skeleton-business-profile" className="gap-4">
      {/* Header skeleton */}
      <View className="items-center gap-3 px-4 py-6">
        <Skeleton className="h-24 w-24 rounded-full" />
        <Skeleton className="h-7 w-48 rounded-lg" />
        <Skeleton className="h-5 w-32 rounded-lg" />
        <Skeleton className="h-6 w-24 rounded-full" />
      </View>

      {/* Info section skeleton */}
      <View className="mx-4 overflow-hidden rounded-xl bg-white dark:bg-gray-900">
        <Skeleton className="mx-4 mb-3 mt-4 h-5 w-40 rounded" />
        <View className="gap-1 px-4 pb-4">
          <Skeleton className="h-12 w-full rounded-lg" />
          <Skeleton className="h-16 w-full rounded-lg" />
          <Skeleton className="h-12 w-full rounded-lg" />
          <Skeleton className="h-12 w-3/4 rounded-lg" />
        </View>
      </View>

      {/* Social section skeleton */}
      <View className="mx-4 overflow-hidden rounded-xl bg-white dark:bg-gray-900">
        <Skeleton className="mx-4 mb-3 mt-4 h-5 w-36 rounded" />
        <View className="gap-1 px-4 pb-4">
          <Skeleton className="h-12 w-full rounded-lg" />
          <Skeleton className="h-12 w-full rounded-lg" />
          <Skeleton className="h-12 w-full rounded-lg" />
        </View>
      </View>

      {/* Verification section skeleton */}
      <View className="mx-4 overflow-hidden rounded-xl bg-white dark:bg-gray-900">
        <Skeleton className="mx-4 mb-3 mt-4 h-5 w-28 rounded" />
        <View className="px-4 pb-4">
          <Skeleton className="h-12 w-full rounded-lg" />
        </View>
      </View>
    </View>
  );
}
