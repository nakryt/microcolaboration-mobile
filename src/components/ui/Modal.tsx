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
}

export function Modal({ visible, onClose, title, children, className }: ModalProps) {
  return (
    <RNModal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
      accessibilityViewIsModal
    >
      <SafeAreaView className="flex-1 bg-white dark:bg-gray-950">
        <ModalHeader title={title ?? ''} onClose={onClose} />
        <ScrollView
          className={cn('flex-1 px-4 py-4', className)}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      </SafeAreaView>
    </RNModal>
  );
}
