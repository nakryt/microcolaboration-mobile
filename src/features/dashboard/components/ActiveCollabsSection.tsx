import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Skeleton } from '@/components/ui/Skeleton';
import { CollabCard } from './CollabCard';
import type { ActiveCollaboration } from '../types/dashboard.types';

interface ActiveCollabsSectionProps {
  collabs: ActiveCollaboration[];
  loading: boolean;
}

export function ActiveCollabsSection({ collabs, loading }: ActiveCollabsSectionProps) {
  const router = useRouter();

  return (
    <View className="gap-3 px-4">
      <View className="flex-row items-center justify-between">
        <Text className="text-lg font-bold text-gray-900 dark:text-white">
          Активні колаборації
        </Text>
        <Pressable
          onPress={() => router.push('/campaigns' as never)}
          accessibilityRole="button"
          accessibilityLabel="Всі колаборації"
          className="py-3 px-2"
        >
          <Text className="text-sm font-medium text-blue-500">Всі →</Text>
        </Pressable>
      </View>

      {loading ? (
        <View className="gap-3">
          <Skeleton className="h-20 w-full" rounded="lg" />
          <Skeleton className="h-20 w-full" rounded="lg" />
        </View>
      ) : collabs.length === 0 ? (
        <View className="items-center py-6">
          <Text className="text-sm text-gray-400 dark:text-gray-500">
            Немає активних колаборацій
          </Text>
        </View>
      ) : (
        <View className="gap-3">
          {collabs.slice(0, 5).map((collab) => (
            <CollabCard key={collab.id} collab={collab} />
          ))}
        </View>
      )}
    </View>
  );
}
