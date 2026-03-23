import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { SwipeCard, type SwipeCardHandle } from './SwipeCard';
import type { DiscoverCandidate, SwipeDirection } from '../types/discover.types';

export interface SwipeStackHandle {
  triggerSwipe: (direction: SwipeDirection) => void;
}

const STACK_VISIBLE = 3;
const NEED_MORE_THRESHOLD = 5;

interface SwipeStackProps {
  candidates: DiscoverCandidate[];
  onSwipe: (candidate: DiscoverCandidate, direction: SwipeDirection, restore: () => void) => void;
  onNeedMore: () => void;
  onTopCandidateChange?: (candidate: DiscoverCandidate | null) => void;
}

const BEHIND_TRANSFORMS: [
  { scale: number; offsetY: number },
  { scale: number; offsetY: number },
  { scale: number; offsetY: number },
] = [
  { scale: 1, offsetY: 0 },
  { scale: 0.95, offsetY: 10 },
  { scale: 0.9, offsetY: 20 },
];

const DEFAULT_BEHIND_TRANSFORM = BEHIND_TRANSFORMS[2];

export const SwipeStack = forwardRef<SwipeStackHandle, SwipeStackProps>(function SwipeStack(
  { candidates, onSwipe, onNeedMore, onTopCandidateChange },
  ref,
) {
  const { height } = useWindowDimensions();
  const CARD_HEIGHT = height * 0.63;

  // Ref to the top card — used for programmatic swipes triggered by action buttons
  const topCardRef = useRef<SwipeCardHandle>(null);

  useImperativeHandle(ref, () => ({
    triggerSwipe: (direction: SwipeDirection) => {
      topCardRef.current?.programmaticSwipe(direction);
    },
  }));

  // Tracks IDs that have already been swiped so they never re-enter the queue
  const swipedIds = useRef<Set<string>>(new Set());

  // Local display queue — we keep a slice of the first STACK_VISIBLE items
  const [queue, setQueue] = useState<DiscoverCandidate[]>([]);

  // Sync queue when candidates changes (new pages loaded)
  useEffect(() => {
    setQueue((prev) => {
      // Only fill slots up to STACK_VISIBLE; avoid removing cards in progress
      const existing = prev.filter(Boolean).map((c) => c.id);
      const toAdd = candidates.filter(
        (c) => c != null && !existing.includes(c.id) && !swipedIds.current.has(c.id),
      );
      const merged = [...prev, ...toAdd].slice(0, STACK_VISIBLE);
      return merged;
    });
  }, [candidates]);

  // Notify parent of the current top candidate whenever the queue changes
  useEffect(() => {
    onTopCandidateChange?.(queue[0] ?? null);
  }, [queue, onTopCandidateChange]);

  // Trigger fetch-more when the source list is running low
  useEffect(() => {
    if (candidates.length <= NEED_MORE_THRESHOLD) {
      onNeedMore();
    }
  }, [candidates.length, onNeedMore]);

  const handleSwipe = useCallback(
    (direction: SwipeDirection) => {
      const top = queue[0];
      if (!top) return;

      // Track this ID so it is never refilled into the queue
      swipedIds.current.add(top.id);

      // Remove the swiped card and refill from remaining candidates, excluding swiped ones
      setQueue((prev) => {
        const next = prev.slice(1);
        const queueIds = new Set(next.map((c) => c.id));
        const refill = candidates.find(
          (c) => c != null && !queueIds.has(c.id) && !swipedIds.current.has(c.id),
        );
        if (refill) return [...next, refill];
        return next;
      });

      // Restore puts the card back at the top of the queue (used when the API fails)
      const restore = () => {
        swipedIds.current.delete(top.id);
        setQueue((prev) => [top, ...prev.slice(0, STACK_VISIBLE - 1)]);
      };

      onSwipe(top, direction, restore);
    },
    [queue, candidates, onSwipe],
  );

  // Render at most STACK_VISIBLE cards, back-to-front so top card is last in DOM (highest z-index)
  const visible = queue.slice(0, STACK_VISIBLE);

  return (
    <View testID="stack-swipe" style={{ height: CARD_HEIGHT, position: 'relative' }}>
      {visible
        .slice()
        .reverse()
        .map((candidate, reversedIdx) => {
          // reversedIdx 0 = bottom of stack, reversedIdx (visible.length-1) = top
          const stackIdx = visible.length - 1 - reversedIdx;
          const isTop = stackIdx === 0;
          const transform = BEHIND_TRANSFORMS[stackIdx] ?? DEFAULT_BEHIND_TRANSFORM;
          return (
            <View
              key={candidate.id}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                transform: [{ scale: transform.scale }, { translateY: transform.offsetY }],
                zIndex: visible.length - stackIdx,
              }}
            >
              <SwipeCard
                ref={isTop ? topCardRef : undefined}
                candidate={candidate}
                onSwipe={handleSwipe}
                isTop={isTop}
              />
            </View>
          );
        })}
    </View>
  );
});
