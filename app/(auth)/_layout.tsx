import { Redirect, Stack } from 'expo-router';
import { useAuthStore } from '@/stores/useAuthStore';

export default function AuthLayout(): React.JSX.Element | null {
  const { isAuthenticated, isLoading } = useAuthStore();

  // Don't redirect while auth state is still loading — the native splash screen
  // covers the UI until AuthProvider calls SplashScreen.hideAsync().
  // Returning null here would leave Expo Router without a Stack, breaking
  // touch event delegation on Android.
  if (!isLoading && isAuthenticated) {
    return <Redirect href="/" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'none' }}>
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="sign-up" />
      <Stack.Screen name="verify-email" />
    </Stack>
  );
}
