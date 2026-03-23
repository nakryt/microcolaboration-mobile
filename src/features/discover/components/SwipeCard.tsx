import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { useWindowDimensions, ViewStyle } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
} from 'react-native-reanimated';
import { BusinessCard } from './BusinessCard';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { DiscoverCandidate, SwipeDirection } from '../types/discover.types';

export interface SwipeCardHandle {
  programmaticSwipe: (direction: SwipeDirection) => void;
}

const SWIPE_X_THRESHOLD = 100;
const SWIPE_Y_THRESHOLD = -100;
const EXIT_DURATION = 250;

interface SwipeCardProps {
  candidate: DiscoverCandidate;
  onSwipe: (direction: SwipeDirection) => void;
  isTop: boolean;
  style?: ViewStyle;
}

export const SwipeCard = forwardRef<SwipeCardHandle, SwipeCardProps>(function SwipeCard(
  { candidate, onSwipe, isTop, style },
  ref,
) {
  const { width: SCREEN_WIDTH } = useWindowDimensions();
  const { t } = useTranslation();

  // Always use the latest onSwipe to avoid stale closures in programmaticSwipe
  const onSwipeRef = useRef(onSwipe);
  useEffect(() => { onSwipeRef.current = onSwipe; }, [onSwipe]);

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  const cardAnimatedStyle = useAnimatedStyle(() => {
    const rotate = interpolate(translateX.value, [-150, 0, 150], [-15, 0, 15]);
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
      ],
    };
  });

  const rightOverlayStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, 80], [0, 1], 'clamp'),
  }));

  const leftOverlayStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-80, 0], [1, 0], 'clamp'),
  }));

  const superOverlayStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateY.value, [-80, 0], [1, 0], 'clamp'),
  }));

  useImperativeHandle(ref, () => ({
    programmaticSwipe: (direction: SwipeDirection) => {
      const cb = onSwipeRef.current;
      if (direction === 'RIGHT') {
        translateX.value = withTiming(SCREEN_WIDTH * 1.5, { duration: EXIT_DURATION }, (finished) => {
          'worklet';
          if (finished) runOnJS(cb)('RIGHT');
        });
      } else if (direction === 'LEFT') {
        translateX.value = withTiming(-SCREEN_WIDTH * 1.5, { duration: EXIT_DURATION }, (finished) => {
          'worklet';
          if (finished) runOnJS(cb)('LEFT');
        });
      } else {
        translateY.value = withTiming(-SCREEN_WIDTH * 1.5, { duration: EXIT_DURATION }, (finished) => {
          'worklet';
          if (finished) runOnJS(cb)('SUPER');
        });
      }
    },
  }));

  const panGesture = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY;
    })
    .onEnd(() => {
      if (translateX.value > SWIPE_X_THRESHOLD) {
        // Animate off to the right, then call onSwipe
        translateX.value = withTiming(
          SCREEN_WIDTH * 1.5,
          { duration: EXIT_DURATION },
          (finished) => {
            'worklet';
            if (finished) runOnJS(onSwipe)('RIGHT');
          },
        );
      } else if (translateX.value < -SWIPE_X_THRESHOLD) {
        // Animate off to the left, then call onSwipe
        translateX.value = withTiming(
          -SCREEN_WIDTH * 1.5,
          { duration: EXIT_DURATION },
          (finished) => {
            'worklet';
            if (finished) runOnJS(onSwipe)('LEFT');
          },
        );
      } else if (translateY.value < SWIPE_Y_THRESHOLD) {
        // Animate off upward, then call onSwipe
        translateY.value = withTiming(
          -SCREEN_WIDTH * 1.5,
          { duration: EXIT_DURATION },
          (finished) => {
            'worklet';
            if (finished) runOnJS(onSwipe)('SUPER');
          },
        );
      } else {
        // Snap back to center
        translateX.value = withSpring(0, { damping: 15, stiffness: 120 });
        translateY.value = withSpring(0, { damping: 15, stiffness: 120 });
      }
    });

  const card = (
    <Animated.View testID="card-swipe" className="flex-1" style={[style, cardAnimatedStyle]}>
      <BusinessCard candidate={candidate} />

      {/* RIGHT swipe overlay */}
      <Animated.View
        testID="overlay-swipe-right"
        className="absolute inset-0 items-center justify-center rounded-3xl bg-green-500/40"
        style={rightOverlayStyle}
        pointerEvents="none"
      >
        <Animated.Text testID="text-overlay-match" className="text-5xl font-black text-white">{t('discover.matchLabel')}</Animated.Text>
      </Animated.View>

      {/* LEFT swipe overlay */}
      <Animated.View
        testID="overlay-swipe-left"
        className="absolute inset-0 items-center justify-center rounded-3xl bg-red-500/40"
        style={leftOverlayStyle}
        pointerEvents="none"
      >
        <Animated.Text testID="text-overlay-skip" className="text-5xl font-black text-white">{t('discover.skipLabel')}</Animated.Text>
      </Animated.View>

      {/* SUPER swipe overlay */}
      <Animated.View
        testID="overlay-swipe-super"
        className="absolute inset-0 items-center justify-center rounded-3xl bg-yellow-400/40"
        style={superOverlayStyle}
        pointerEvents="none"
      >
        <Animated.Text testID="text-overlay-super" className="text-5xl font-black text-white">{t('discover.superLabel')}</Animated.Text>
      </Animated.View>
    </Animated.View>
  );

  if (!isTop) {
    return card;
  }

  return <GestureDetector gesture={panGesture}>{card}</GestureDetector>;
});
