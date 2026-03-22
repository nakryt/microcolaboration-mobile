import {
  Modal as RNModal,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { ModalHeader } from './ModalHeader';

interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  className?: string;
  testID?: string;
}

export function Modal({ visible, onClose, title, children, className, testID }: ModalProps) {
  return (
    <RNModal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
      accessibilityViewIsModal
      testID={testID}
    >
      <SafeAreaView className="flex-1 bg-white dark:bg-gray-950">
        <ModalHeader
          title={title ?? ''}
          onClose={onClose}
          testID={testID ? `${testID}-header` : 'modal-header'}
        />
        <ScrollView
          className={cn('flex-1 px-4 py-4', className)}
          keyboardShouldPersistTaps="handled"
          testID={testID ? `${testID}-content` : 'modal-content'}
        >
          {children}
        </ScrollView>
      </SafeAreaView>
    </RNModal>
  );
}
