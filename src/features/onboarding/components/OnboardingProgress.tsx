import { View, Text } from 'react-native';
import Reanimated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { cn } from '@/shared/lib/cn';
import { ONBOARDING_TOTAL_STEPS } from '../constants';

interface OnboardingProgressProps {
  currentStep: number;
}

export function OnboardingProgress({ currentStep }: OnboardingProgressProps) {
  const progress = (currentStep - 1) / (ONBOARDING_TOTAL_STEPS - 1);
  const containerWidth = useSharedValue(0);

  const animatedBarStyle = useAnimatedStyle(() => ({
    width: withTiming(containerWidth.value * progress, { duration: 300 }),
  }));

  return (
    <View
      testID="progress-container"
      accessibilityLabel={`Крок ${currentStep} з ${ONBOARDING_TOTAL_STEPS}`}
      accessibilityRole="progressbar"
    >
      <View className="flex-row items-center justify-between px-4 pb-3">
        {Array.from({ length: ONBOARDING_TOTAL_STEPS }, (_, i) => {
          const step = i + 1;
          const isCompleted = step < currentStep;
          const isActive = step === currentStep;

          return (
            <View
              key={step}
              testID={`step-indicator-${step}`}
              className={cn(
                'h-7 w-7 items-center justify-center rounded-full border-2',
                isCompleted
                  ? 'border-green-500 bg-green-500'
                  : isActive
                    ? 'border-blue-500 bg-blue-500'
                    : 'border-gray-300 bg-transparent dark:border-gray-600',
              )}
            >
              {isCompleted ? (
                <Text className="text-xs font-bold text-white">✓</Text>
              ) : (
                <Text
                  className={cn(
                    'text-xs font-semibold',
                    isActive ? 'text-white' : 'text-gray-400 dark:text-gray-500',
                  )}
                >
                  {step}
                </Text>
              )}
            </View>
          );
        })}
      </View>

      <View
        testID="progress-bar-track"
        className="mx-4 h-1 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700"
        onLayout={(e) => { containerWidth.value = e.nativeEvent.layout.width; }}
      >
        <Reanimated.View
          testID="progress-bar-fill"
          style={animatedBarStyle}
          className="h-full rounded-full bg-blue-500"
        />
      </View>
    </View>
  );
}
