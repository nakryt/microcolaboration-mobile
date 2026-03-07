import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { cn } from '@/shared/lib/cn';
import type { ReactNode } from 'react';

interface ScreenLayoutProps {
  children: ReactNode;
  scroll?: boolean;
  className?: string;
  contentClassName?: string;
}

export function ScreenLayout({
  children,
  scroll = false,
  className,
  contentClassName,
}: ScreenLayoutProps) {
  return (
    <SafeAreaView className={cn('flex-1 bg-white dark:bg-gray-950', className)}>
      {scroll ? (
        <ScrollView
          className={cn('flex-1', contentClassName)}
          contentContainerClassName="pb-6"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View className={cn('flex-1', contentClassName)}>{children}</View>
      )}
    </SafeAreaView>
  );
}
