import { Text } from 'react-native';

interface FormErrorProps {
  message: string | null | undefined;
}

/**
 * Shared inline form error message. Renders nothing when message is falsy.
 */
export function FormError({ message }: FormErrorProps) {
  if (!message) return null;
  return <Text className="text-sm text-red-500">{message}</Text>;
}
