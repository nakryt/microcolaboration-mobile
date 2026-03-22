import { useEffect, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useToastStore, useToast, type Toast as ToastItem, type ToastType } from '@/stores/useToastStore';
import { cn } from '@/shared/lib/cn';

export { useToast };

const BG_CLASS: Record<ToastType, string> = {
  success: 'bg-green-500',
  error: 'bg-red-500',
  info: 'bg-blue-500',
};

interface ToastRowProps {
  toast: ToastItem;
  onDismiss: (id: string) => void;
}

function ToastRow({ toast, onDismiss }: ToastRowProps) {
  const [isDismissing, setIsDismissing] = useState(false);
  const translateY = useSharedValue(80);
  const opacity = useSharedValue(0);

  useEffect(() => {
    translateY.value = withSpring(0, { damping: 20, stiffness: 300 });
    opacity.value = withTiming(1, { duration: 200 });
  }, [opacity, translateY]);

  function handleDismiss() {
    if (isDismissing) return;
    setIsDismissing(true);
    translateY.value = withTiming(80, { duration: 250 });
    opacity.value = withTiming(0, { duration: 250 }, (finished) => {
      if (finished) {
        // runOnJS equivalent — Reanimated callback runs on JS thread by default
        // when using worklet-safe patterns; calling a plain function here is fine
        // because the callback itself already runs on the JS thread after completion.
      }
    });
    // Dismiss after animation completes
    setTimeout(() => {
      onDismiss(toast.id);
    }, 260);
  }

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={style} testID={`toast-row-${toast.id}`}>
      <Pressable onPress={handleDismiss} testID={`toast-dismiss-${toast.id}`}>
        <View
          className={cn(
            'mb-2 rounded-xl px-4 py-3 shadow-md',
            BG_CLASS[toast.type],
          )}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          testID={`toast-${toast.id}`}
        >
          <Text className="text-sm font-medium text-white" testID={`toast-message-${toast.id}`}>
            {toast.message}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

export function Toast() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);
  const insets = useSafeAreaInsets();

  if (toasts.length === 0) return null;

  return (
    <View
      className="absolute inset-x-0 px-4"
      style={{ bottom: insets.bottom + 16 }}
      pointerEvents="box-none"
      testID="toast-container"
    >
      {toasts.map((toast) => (
        <ToastRow key={toast.id} toast={toast} onDismiss={dismiss} />
      ))}
    </View>
  );
}
