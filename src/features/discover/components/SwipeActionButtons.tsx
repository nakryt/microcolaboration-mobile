import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '@/shared/i18n/useTranslation';
import type { SwipeDirection } from '../types/discover.types';

interface SwipeActionButtonsProps {
  onSwipe: (direction: SwipeDirection) => void;
  disabled?: boolean;
}

export function SwipeActionButtons({ onSwipe, disabled = false }: SwipeActionButtonsProps) {
  const { t } = useTranslation();

  return (
    <View className="flex-row items-center justify-center gap-6 py-4">
      {/* Skip / LEFT */}
      <Pressable
        onPress={() => onSwipe('LEFT')}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={t('discover.actions.skip')}
        className="h-[60px] w-[60px] items-center justify-center rounded-full border-2 border-red-400 bg-red-100 dark:bg-red-950"
        style={({ pressed }) => ({ opacity: pressed || disabled ? 0.5 : 1 })}
        testID="button-swipe-pass"
      >
        <Ionicons name="close" size={28} color="#ef4444" />
      </Pressable>

      {/* Super like / SUPER */}
      <Pressable
        onPress={() => onSwipe('SUPER')}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={t('discover.actions.superLike')}
        className="h-[60px] w-[60px] items-center justify-center rounded-full border-2 border-yellow-400 bg-yellow-100 dark:bg-yellow-950"
        style={({ pressed }) => ({ opacity: pressed || disabled ? 0.5 : 1 })}
        testID="button-swipe-super"
      >
        <Ionicons name="star" size={28} color="#eab308" />
      </Pressable>

      {/* Like / RIGHT */}
      <Pressable
        onPress={() => onSwipe('RIGHT')}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={t('discover.actions.like')}
        className="h-[60px] w-[60px] items-center justify-center rounded-full border-2 border-green-400 bg-green-100 dark:bg-green-950"
        style={({ pressed }) => ({ opacity: pressed || disabled ? 0.5 : 1 })}
        testID="button-swipe-like"
      >
        <Ionicons name="heart" size={28} color="#22c55e" />
      </Pressable>
    </View>
  );
}
