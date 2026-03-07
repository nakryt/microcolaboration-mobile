import { View, Text } from 'react-native';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/shared/lib/cn';

const badgeVariants = cva('items-center justify-center rounded-full px-2.5 py-0.5', {
  variants: {
    variant: {
      default: 'bg-indigo-100 dark:bg-indigo-900',
      success: 'bg-green-100 dark:bg-green-900',
      warning: 'bg-yellow-100 dark:bg-yellow-900',
      danger: 'bg-red-100 dark:bg-red-900',
      neutral: 'bg-gray-100 dark:bg-gray-800',
    },
  },
  defaultVariants: { variant: 'default' },
});

const textVariants = cva('text-xs font-semibold', {
  variants: {
    variant: {
      default: 'text-indigo-700 dark:text-indigo-300',
      success: 'text-green-700 dark:text-green-300',
      warning: 'text-yellow-700 dark:text-yellow-300',
      danger: 'text-red-700 dark:text-red-300',
      neutral: 'text-gray-700 dark:text-gray-300',
    },
  },
  defaultVariants: { variant: 'default' },
});

interface BadgeProps extends VariantProps<typeof badgeVariants> {
  label: string;
  className?: string;
}

export function Badge({ label, variant, className }: BadgeProps) {
  return (
    <View className={cn(badgeVariants({ variant }), className)}>
      <Text className={textVariants({ variant })}>{label}</Text>
    </View>
  );
}
