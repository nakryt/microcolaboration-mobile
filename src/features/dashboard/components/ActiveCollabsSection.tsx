import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Skeleton } from '@/components/ui/Skeleton';
import { CollabCard } from './CollabCard';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { ActiveCollaboration } from '../types/dashboard.types';

interface ActiveCollabsSectionProps {
  collabs: ActiveCollaboration[];
  loading: boolean;
}

export function ActiveCollabsSection({ collabs, loading }: ActiveCollabsSectionProps) {
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <View testID="section-active-collabs" className="gap-3 px-4">
      <View className="flex-row items-center justify-between">
        <Text testID="text-active-collabs-title" className="text-lg font-bold text-gray-900 dark:text-white">
          {t('dashboard.activeCollabs.title')}
        </Text>
        <Pressable
          testID="button-active-collabs-see-all"
          // typed-routes: /campaigns exists at app/campaigns/index.tsx — cast needed until .expo/types is regenerated
          onPress={() => router.push('/campaigns' as never)}
          accessibilityRole="button"
          accessibilityLabel={t('dashboard.activeCollabs.seeAll')}
          className="py-3 px-2"
        >
          <Text className="text-sm font-medium text-blue-500">{t('dashboard.activeCollabs.seeAll')}</Text>
        </Pressable>
      </View>

      {loading ? (
        <View testID="skeleton-active-collabs" className="gap-3">
          <Skeleton className="h-20 w-full" rounded="lg" />
          <Skeleton className="h-20 w-full" rounded="lg" />
        </View>
      ) : collabs.length === 0 ? (
        <View testID="empty-state-active-collabs" className="items-center py-6">
          <Text className="text-sm text-gray-400 dark:text-gray-500">
            {t('dashboard.activeCollabs.empty')}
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
