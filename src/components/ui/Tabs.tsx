import { ScrollView, View, Text, Pressable } from 'react-native';
import { cn } from '@/shared/lib/cn';

export interface TabItem {
  key: string;
  label: string;
}

interface TabsProps {
  tabs: TabItem[];
  activeKey: string;
  onTabChange: (key: string) => void;
  className?: string;
  testID?: string;
}

export function Tabs({ tabs, activeKey, onTabChange, className, testID }: TabsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className={cn('flex-grow-0', className)}
      contentContainerClassName="px-4 gap-1"
      accessibilityRole="tablist"
      testID={testID ?? 'tabs-container'}
    >
      {tabs.map((tab) => {
        const isActive = tab.key === activeKey;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onTabChange(tab.key)}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: isActive }}
            testID={testID ? `${testID}-tab-${tab.key}` : `tab-${tab.key}`}
            className="min-h-[48px] items-center justify-center px-4 py-3"
          >
            <Text
              className={cn(
                'text-sm font-medium',
                isActive
                  ? 'text-blue-500 dark:text-blue-400'
                  : 'text-gray-500 dark:text-gray-400',
              )}
            >
              {tab.label}
            </Text>
            <View
              className={cn(
                'mt-1 h-0.5 w-full rounded-full',
                isActive ? 'bg-blue-500 dark:bg-blue-400' : 'bg-transparent',
              )}
            />
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
