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
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { DiscoverCandidate, SwipeDirection, SwipeResult } from '@/features/discover/types/discover.types';

const BUSINESS_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;
const SWIPE_COOLDOWN_MS = 600;

function DiscoverSkeleton() {
  return (
    <View className="flex-1 gap-4 px-4 pt-4">
      <Skeleton className="h-full w-full rounded-3xl" rounded="lg" />
    </View>
  );
}

export default function DiscoverScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { data, isLoading, isError, fetchNextPage, hasNextPage, refetch } = useCandidates();
  const { mutate: swipeMutate, isPending: isSwipePending } = useSwipe();

  const [matchModalData, setMatchModalData] = useState<SwipeResult | null>(null);
  const [swipeError, setSwipeError] = useState(false);

  // Tracks the card currently on top of the SwipeStack — kept in a ref so
  // action-button handlers always read the latest value without stale closure issues.
  const topCandidateRef = useRef<DiscoverCandidate | null>(null);

  // Rate-limit ref — prevents API spam from rapid swipes
  const lastSwipeAt = useRef<number>(0);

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
      // Rate-limit guard
      const now = Date.now();
      if (now - lastSwipeAt.current < SWIPE_COOLDOWN_MS) return;
      lastSwipeAt.current = now;

      // Pending guard — do not queue another mutation while one is in-flight
      if (isSwipePending) return;

      // Validate candidate ID before hitting the network
      if (!BUSINESS_ID_REGEX.test(candidate.id)) return;

      swipeMutate(
        { targetBusinessId: candidate.id, direction },
        {
          onSuccess: (result) => {
            if (result.matched) {
              setMatchModalData(result);
            }
          },
          onError: () => {
            // Card was already removed from the queue — show a brief error banner
            setSwipeError(true);
            setTimeout(() => setSwipeError(false), 3000);
          },
        },
      );
    },
    [swipeMutate, isSwipePending],
  );

  const handleTopCandidateChange = useCallback((candidate: DiscoverCandidate | null) => {
    topCandidateRef.current = candidate;
  }, []);

  const handleActionSwipe = useCallback(
    (direction: SwipeDirection) => {
      // Rate-limit guard
      const now = Date.now();
      if (now - lastSwipeAt.current < SWIPE_COOLDOWN_MS) return;

      // Pending guard
      if (isSwipePending) return;

      // Use the ref so we always read the current top card, not a stale allCandidates[0]
      const top = topCandidateRef.current;
      if (!top) return;

      // Validate candidate ID before delegating to handleSwipe
      if (!BUSINESS_ID_REGEX.test(top.id)) return;

      handleSwipe(top, direction);
    },
    [handleSwipe, isSwipePending],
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
            {t('discover.loadError')}
          </Text>
          <Pressable
            onPress={() => void refetch()}
            accessibilityRole="button"
            accessibilityLabel={t('discover.retry')}
            className="rounded-xl bg-blue-500 px-6 py-3"
            style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
          >
            <Text className="font-semibold text-white">{t('discover.retry')}</Text>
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
        <Text className="text-2xl font-bold text-gray-900 dark:text-white" accessibilityRole="header">{t('discover.header')}</Text>
      </View>

      {renderContent()}

      {/* Swipe error banner */}
      {swipeError && (
        <View className="absolute left-4 right-4 top-4 rounded-xl bg-red-500 px-4 py-2">
          <Text className="text-center text-sm font-medium text-white">
            {t('discover.swipeError')}
          </Text>
        </View>
      )}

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
