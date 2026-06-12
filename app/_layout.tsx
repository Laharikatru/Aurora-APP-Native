import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { useAppStore } from '../store';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { loadFromStorage } = useAppStore();

  const [loaded] = useFonts({
    // Using system fonts for simplicity - add custom fonts here if needed
  });

  useEffect(() => {
    loadFromStorage().then(() => {
      if (loaded) SplashScreen.hideAsync();
    });
  }, [loaded]);

  if (!loaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="onboarding" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="auth/login" options={{ animation: 'slide_from_bottom' }} />
          <Stack.Screen name="auth/signup" options={{ animation: 'slide_from_bottom' }} />
          <Stack.Screen name="tabs" options={{ animation: 'fade' }} />
          <Stack.Screen name="companion/index" options={{ animation: 'slide_from_bottom', presentation: 'modal' }} />
          <Stack.Screen name="hydration/index" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="sleep/index" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="habits/index" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="nutrition/index" options={{ animation: 'slide_from_right' }} />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
