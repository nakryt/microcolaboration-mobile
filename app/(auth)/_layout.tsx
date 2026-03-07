import { Redirect, Stack } from 'expo-router';
import { useAuthStore } from '@/stores/useAuthStore';

export default function AuthLayout(): React.JSX.Element | null {
  const { isAuthenticated, isLoading } = useAuthStore();

  // While auth state is hydrating, render nothing to avoid a flash of auth screens
  if (isLoading) return null;

  // Redirect authenticated users away from auth screens
  if (isAuthenticated) {
    return <Redirect href="/" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="sign-up" />
      <Stack.Screen name="verify-email" />
    </Stack>
  );
}
