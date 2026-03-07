import { View } from 'react-native';
import type { ViewProps } from 'react-native';
import { cn } from '@/shared/lib/cn';

interface CardProps extends ViewProps {
  className?: string;
}

export function Card({ className, children, ...props }: CardProps) {
  return (
    <View
      className={cn('rounded-2xl bg-white p-4 shadow-sm dark:bg-gray-900', className)}
      {...props}
    >
      {children}
    </View>
  );
}
