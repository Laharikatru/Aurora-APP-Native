import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { useAppStore } from '../store';
import { Colors } from '../constants/theme';

export default function Index() {
  const { isAuthenticated, hasCompletedOnboarding } = useAppStore();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!isAuthenticated) {
        router.replace('/intro');
      } else if (!hasCompletedOnboarding) {
        router.replace('/onboarding');
      } else {
        router.replace('/tabs');
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [isAuthenticated, hasCompletedOnboarding]);

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator color={Colors.primary} size="large" />
    </View>
  );
}
