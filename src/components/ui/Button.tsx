import type { ReactNode } from 'react';
import { Pressable, Text, ActivityIndicator } from 'react-native';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/shared/lib/cn';
import { buttonColors } from '@/shared/constants/colors';

const buttonVariants = cva(
  'flex-row items-center justify-center rounded-xl active:opacity-75',
  {
    variants: {
      variant: {
        primary: 'bg-indigo-500 dark:bg-indigo-600',
        secondary: 'bg-gray-200 dark:bg-gray-700',
        ghost: 'bg-transparent',
        danger: 'bg-red-500',
        outline: 'border border-indigo-500 bg-transparent',
      },
      size: {
        sm: 'h-9 px-3',
        md: 'h-11 px-5',
        lg: 'h-14 px-7',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

const textVariants = cva('font-semibold', {
  variants: {
    variant: {
      primary: 'text-white',
      secondary: 'text-gray-900 dark:text-white',
      ghost: 'text-indigo-500',
      danger: 'text-white',
      outline: 'text-indigo-500',
    },
    size: {
      sm: 'text-sm',
      md: 'text-base',
      lg: 'text-lg',
    },
  },
  defaultVariants: { variant: 'primary', size: 'md' },
});

interface ButtonProps extends VariantProps<typeof buttonVariants> {
  onPress?: () => void;
  children: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  accessibilityLabel?: string;
  testID?: string;
}

export function Button({
  onPress,
  children,
  variant,
  size,
  loading = false,
  disabled = false,
  className,
  accessibilityLabel,
  testID,
}: ButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      className={cn(buttonVariants({ variant, size }), disabled && 'opacity-50', className)}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? (typeof children === 'string' ? children : undefined)}
      accessibilityState={{ disabled: disabled || loading }}
      testID={testID}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'secondary' ? buttonColors.secondaryText : buttonColors.primaryText}
          size="small"
          testID={testID ? `${testID}-loading-indicator` : 'button-loading-indicator'}
        />
      ) : (
        <Text
          className={textVariants({ variant, size })}
          testID={testID ? `${testID}-label` : undefined}
        >
          {children}
        </Text>
      )}
    </Pressable>
  );
}
