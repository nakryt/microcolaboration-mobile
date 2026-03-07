import { useCallback, useMemo, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCandidates } from '@/features/discover/queries/useCandidates';
import { useSwipe } from '@/features/discover/queries/useSwipe';
import { DiscoverEmptyState } from '@/features/discover/components/DiscoverEmptyState';
import { MatchModal } from '@/features/discover/components/MatchModal';
import { SwipeActionButtons } from '@/features/discover/components/SwipeActionButtons';
import { SwipeStack } from '@/features/discover/components/SwipeStack';
import type { DiscoverCandidate, SwipeDirection, SwipeResult } from '@/features/discover/types/discover.types';

function DiscoverSkeleton() {
  return (
    <View className="flex-1 gap-4 px-4 pt-4">
      <Skeleton className="h-full w-full rounded-3xl" rounded="lg" />
    </View>
  );
}

export default function DiscoverScreen() {
  const router = useRouter();
  const { data, isLoading, isError, fetchNextPage, hasNextPage, refetch } = useCandidates();
  const { mutate: swipeMutate, isPending: isSwipePending } = useSwipe();

  const [matchModalData, setMatchModalData] = useState<SwipeResult | null>(null);

  // Tracks the card currently on top of the SwipeStack — kept in a ref so
  // action-button handlers always read the latest value without stale closure issues.
  const topCandidateRef = useRef<DiscoverCandidate | null>(null);

  // Flatten all pages into a single array
  const allCandidates = useMemo<DiscoverCandidate[]>(
    () => data?.pages.flatMap((page) => page.candidates) ?? [],
    [data],
  );

  const handleNeedMore = useCallback(() => {
    if (hasNextPage) {
      void fetchNextPage();
    }
  }, [hasNextPage, fetchNextPage]);

  const handleSwipe = useCallback(
    (candidate: DiscoverCandidate, direction: SwipeDirection) => {
      swipeMutate(
        { targetBusinessId: candidate.id, direction },
        {
          onSuccess: (result) => {
            if (result.matched) {
              setMatchModalData(result);
            }
          },
        },
      );
    },
    [swipeMutate],
  );

  const handleTopCandidateChange = useCallback((candidate: DiscoverCandidate | null) => {
    topCandidateRef.current = candidate;
  }, []);

  const handleActionSwipe = useCallback(
    (direction: SwipeDirection) => {
      // Use the ref so we always read the current top card, not a stale allCandidates[0]
      const top = topCandidateRef.current;
      if (top) {
        handleSwipe(top, direction);
      }
    },
    [handleSwipe],
  );

  const handleModalChat = useCallback(() => {
    setMatchModalData(null);
    router.push('/(tabs)/chat');
  }, [router]);

  const handleModalContinue = useCallback(() => {
    setMatchModalData(null);
  }, []);

  const renderContent = () => {
    if (isLoading) {
      return <DiscoverSkeleton />;
    }

    if (isError) {
      return (
        <View className="flex-1 items-center justify-center gap-4">
          <Text className="text-base text-gray-600 dark:text-gray-400">
            Помилка завантаження
          </Text>
          <Pressable
            onPress={() => void refetch()}
            accessibilityRole="button"
            accessibilityLabel="Повторити спробу"
            className="rounded-xl bg-blue-500 px-6 py-3"
            style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
          >
            <Text className="font-semibold text-white">Спробувати ще раз</Text>
          </Pressable>
        </View>
      );
    }

    if (allCandidates.length === 0) {
      return <DiscoverEmptyState onRefresh={() => void refetch()} />;
    }

    return (
      <>
        <View className="flex-1 px-4">
          <SwipeStack
            candidates={allCandidates}
            onSwipe={handleSwipe}
            onNeedMore={handleNeedMore}
            onTopCandidateChange={handleTopCandidateChange}
          />
        </View>
        <SwipeActionButtons onSwipe={handleActionSwipe} disabled={isSwipePending} />
      </>
    );
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-white dark:bg-gray-950">
      {/* Header */}
      <View className="px-4 py-3">
        <Text className="text-2xl font-bold text-gray-900 dark:text-white">Дискавері</Text>
      </View>

      {renderContent()}

      {/* Match modal */}
      <MatchModal
        visible={matchModalData !== null}
        partnerName={matchModalData?.partnerName ?? ''}
        partnerLogo={matchModalData?.partnerLogo ?? null}
        myLogo={matchModalData?.myLogo ?? null}
        onChat={handleModalChat}
        onContinue={handleModalContinue}
      />
    </SafeAreaView>
  );
}
