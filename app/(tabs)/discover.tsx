import { useCallback, useMemo, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Skeleton } from '@/components/ui/Skeleton';
import { UpgradeModal } from '@/components/shared/UpgradeModal';
import { useCandidates } from '@/features/discover/queries/useCandidates';
import { useSwipe } from '@/features/discover/queries/useSwipe';
import { DiscoverEmptyState } from '@/features/discover/components/DiscoverEmptyState';
import { MatchModal } from '@/features/discover/components/MatchModal';
import { SwipeActionButtons } from '@/features/discover/components/SwipeActionButtons';
import { SwipeStack, type SwipeStackHandle } from '@/features/discover/components/SwipeStack';
import { useSubscriptionStore } from '@/stores/useSubscriptionStore';
import { useTranslation } from '@/shared/i18n/useTranslation';
import { NotificationBell } from '@/components/ui/NotificationBell';
import { ApiCallError } from '@/shared/api/client';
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

  const swipesRemaining = useSubscriptionStore((s) => s.swipesRemaining);
  const swipesLimit = useSubscriptionStore((s) => s.swipesLimit);
  const isFreePlan = useSubscriptionStore((s) => s.isFreePlan);

  const [matchModalData, setMatchModalData] = useState<SwipeResult | null>(null);
  const [swipeError, setSwipeError] = useState(false);
  const [rateLimitError, setRateLimitError] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  // Ref to the SwipeStack — used to trigger programmatic card animations from action buttons
  const stackRef = useRef<SwipeStackHandle>(null);

  // Tracks the card currently on top of the SwipeStack — kept in a ref so
  // action-button handlers always read the latest value without stale closure issues.
  const topCandidateRef = useRef<DiscoverCandidate | null>(null);

  // True once at least one card has appeared; lets us distinguish "not loaded yet"
  // from "all cards swiped".
  const hasEverHadTopCard = useRef(false);
  const [stackEmpty, setStackEmpty] = useState(false);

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
    (candidate: DiscoverCandidate, direction: SwipeDirection, restore: () => void = () => {}) => {
      // Swipe quota guard — show upgrade modal if no swipes remain
      if (swipesRemaining === 0) {
        setShowUpgradeModal(true);
        return;
      }

      // Rate-limit guard
      const now = Date.now();
      if (now - lastSwipeAt.current < SWIPE_COOLDOWN_MS) return;
      lastSwipeAt.current = now;

      // Pending guard — do not queue another mutation while one is in-flight
      if (isSwipePending) return;

      // Validate candidate ID before hitting the network
      if (!BUSINESS_ID_REGEX.test(candidate.id)) return;

      swipeMutate(
        { targetBusinessId: candidate.id, interested: direction !== 'LEFT' },
        {
          onSuccess: (result) => {
            if (result.matched) {
              setMatchModalData(result);
            }
          },
          onError: (error) => {
            // Put the card back so the user can retry
            restore();
            const status = error instanceof ApiCallError ? error.status : 0;
            if (status === 429) {
              setRateLimitError(true);
              setTimeout(() => setRateLimitError(false), 4000);
            } else {
              setSwipeError(true);
              setTimeout(() => setSwipeError(false), 3000);
            }
          },
        },
      );
    },
    [swipeMutate, isSwipePending, swipesRemaining],
  );

  const handleTopCandidateChange = useCallback((candidate: DiscoverCandidate | null) => {
    topCandidateRef.current = candidate;
    if (candidate !== null) hasEverHadTopCard.current = true;
    setStackEmpty(hasEverHadTopCard.current && candidate === null);
  }, []);

  const handleActionSwipe = useCallback(
    (direction: SwipeDirection) => {
      // Swipe quota guard
      if (swipesRemaining === 0) {
        setShowUpgradeModal(true);
        return;
      }

      // Rate-limit guard
      const now = Date.now();
      if (now - lastSwipeAt.current < SWIPE_COOLDOWN_MS) return;

      // Pending guard
      if (isSwipePending) return;

      // No top card — nothing to swipe
      const top = topCandidateRef.current;
      if (!top) return;

      // Validate candidate ID
      if (!BUSINESS_ID_REGEX.test(top.id)) return;

      // Record rate-limit timestamp before triggering animation
      lastSwipeAt.current = now;

      // Delegate to SwipeStack — animates the card and then calls handleSwipe via the normal chain
      stackRef.current?.triggerSwipe(direction);
    },
    [isSwipePending, swipesRemaining],
  );

  const handleModalChat = useCallback(() => {
    setMatchModalData(null);
    router.push('/(tabs)/chat');
  }, [router]);

  const handleModalContinue = useCallback(() => {
    setMatchModalData(null);
  }, []);

  const showSwipeCounter = swipesLimit !== null;
  const swipesDepletd = swipesRemaining === 0;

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

    if (allCandidates.length === 0 || stackEmpty) {
      return (
        <DiscoverEmptyState
          onRefresh={() => {
            hasEverHadTopCard.current = false;
            setStackEmpty(false);
            void refetch();
          }}
        />
      );
    }

    return (
      <>
        <View className="flex-1 px-4">
          <SwipeStack
            ref={stackRef}
            candidates={allCandidates}
            onSwipe={handleSwipe}
            onNeedMore={handleNeedMore}
            onTopCandidateChange={handleTopCandidateChange}
          />
        </View>
        <SwipeActionButtons onSwipe={handleActionSwipe} disabled={isSwipePending || swipesDepletd} />
      </>
    );
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-white dark:bg-gray-950">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3">
        <Text className="text-2xl font-bold text-gray-900 dark:text-white" accessibilityRole="header">
          {t('discover.header')}
        </Text>
        <NotificationBell />
      </View>

      {/* Swipe counter pill — only visible when a quota is in effect */}
      {showSwipeCounter && (
        <View className="px-4 pb-2">
          {swipesDepletd ? (
            <View className="flex-row items-center justify-between rounded-xl bg-red-50 px-4 py-2 dark:bg-red-900/20">
              <Text className="text-sm font-medium text-red-600 dark:text-red-400">
                {t('discover.noSwipesLeft')}
              </Text>
              <Pressable
                onPress={() => setShowUpgradeModal(true)}
                accessibilityRole="button"
                accessibilityLabel={t('discover.upgradeForMore')}
                style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
              >
                <Text className="text-sm font-semibold text-purple-600 dark:text-purple-400">
                  {t('discover.upgradeForMore')}
                </Text>
              </Pressable>
            </View>
          ) : (
            <View className="self-start rounded-full bg-gray-100 px-3 py-1 dark:bg-gray-800">
              <Text className="text-xs font-medium text-gray-600 dark:text-gray-400">
                {swipesRemaining}/{swipesLimit} {t('discover.swipesLeft')}
              </Text>
            </View>
          )}
        </View>
      )}

      {renderContent()}

      {/* Swipe error banner */}
      {swipeError && (
        <View className="absolute left-4 right-4 top-4 rounded-xl bg-red-500 px-4 py-2">
          <Text className="text-center text-sm font-medium text-white">
            {t('discover.swipeError')}
          </Text>
        </View>
      )}

      {/* Rate limit banner */}
      {rateLimitError && (
        <View className="absolute left-4 right-4 top-4 rounded-xl bg-orange-500 px-4 py-2">
          <Text className="text-center text-sm font-medium text-white">
            {t('discover.errorRateLimit')}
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

      {/* Upgrade modal */}
      <UpgradeModal
        visible={showUpgradeModal}
        onDismiss={() => setShowUpgradeModal(false)}
        title={isFreePlan ? t('discover.upgradeToContinue') : undefined}
        description={isFreePlan ? t('discover.upgradeModalDesc') : undefined}
      />
    </SafeAreaView>
  );
}
