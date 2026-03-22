import React from 'react';
import { View } from 'react-native';
import { Skeleton } from '@/components/ui/Skeleton';

export const AnalyticsSkeleton = React.memo(function AnalyticsSkeleton() {
  return (
    <View testID="skeleton-analytics" className="gap-6">
      {/* Stats grid skeleton */}
      <View className="gap-3 px-4">
        <View className="flex-row gap-3">
          <Skeleton className="h-24 flex-1 rounded-xl" />
          <Skeleton className="h-24 flex-1 rounded-xl" />
        </View>
        <View className="flex-row gap-3">
          <Skeleton className="h-24 flex-1 rounded-xl" />
          <Skeleton className="h-24 flex-1 rounded-xl" />
        </View>
        <View className="flex-row gap-3">
          <Skeleton className="h-24 flex-1 rounded-xl" />
          <Skeleton className="h-24 flex-1 rounded-xl" />
        </View>
        <Skeleton className="h-24 w-full rounded-xl" />
      </View>

      {/* Chart skeleton */}
      <View className="px-4">
        <Skeleton className="mb-3 h-5 w-36 rounded" />
        <Skeleton className="h-52 w-full rounded-xl" />
      </View>

      {/* Partners skeleton */}
      <View className="px-4">
        <Skeleton className="mb-3 h-5 w-28 rounded" />
        <View className="overflow-hidden rounded-xl">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="mb-px h-16 w-full rounded-none" />
          ))}
        </View>
      </View>
    </View>
  );
});
