import { View, Text, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Skeleton } from '@/components/ui/Skeleton';
import { RecentMatchCard } from './RecentMatchCard';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { RecentMatch } from '../types/dashboard.types';

interface RecentMatchesSectionProps {
  matches: RecentMatch[];
  loading: boolean;
}

export function RecentMatchesSection({ matches, loading }: RecentMatchesSectionProps) {
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <View testID="section-recent-matches" className="gap-3">
      <View className="flex-row items-center justify-between px-4">
        <Text testID="text-recent-matches-title" className="text-lg font-bold text-gray-900 dark:text-white">
          {t('dashboard.recentMatches.title')}
        </Text>
        <Pressable
          testID="button-recent-matches-see-all"
          onPress={() => router.push('/(tabs)/matches')}
          accessibilityRole="button"
          accessibilityLabel={t('dashboard.recentMatches.seeAll')}
          className="py-3 px-2"
        >
          <Text className="text-sm font-medium text-blue-500">{t('dashboard.recentMatches.seeAll')}</Text>
        </Pressable>
      </View>

      {loading ? (
        <ScrollView
          testID="skeleton-recent-matches"
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16 }}
        >
          <View className="flex-row gap-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <View key={i} style={{ width: 160 }}>
                <Skeleton className="h-[120px] w-full" rounded="lg" />
              </View>
            ))}
          </View>
        </ScrollView>
      ) : matches.length === 0 ? (
        <View testID="empty-state-recent-matches" className="items-center py-6">
          <Text className="text-sm text-gray-400 dark:text-gray-500">{t('dashboard.recentMatches.empty')}</Text>
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16 }}
        >
          <View className="flex-row gap-3">
            {matches.slice(0, 5).map((match) => (
              <RecentMatchCard key={match.id} match={match} />
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}
