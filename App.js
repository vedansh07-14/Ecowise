import React, { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import { SettingsProvider } from './src/context/SettingsContext';
import { ApplianceProvider } from './src/context/ApplianceContext';
import AppNavigator from './src/navigation/AppNavigator';
import { navigationRef } from './src/navigation/navigationRef';
import notificationService from './src/services/notifications/notificationService';

const defaultMetrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 44, left: 0, right: 0, bottom: 34 },
};

export default function App() {
  const appStateRef = useRef(AppState.currentState);

  useEffect(() => {
    // 1. Initialize notification service and Android notification channels
    notificationService.initialize(navigationRef);

    // 2. Cold-start notification check (deep linking when launched from terminated state)
    notificationService.checkColdStartNotification(navigationRef);

    // 3. Notification response listener (foreground & background notification taps)
    const responseSub = Notifications.addNotificationResponseReceivedListener((response) => {
      notificationService.handleNotificationResponse(response, navigationRef);
    });

    // 4. React Native AppState lifecycle listener (active, background, inactive)
    const appStateSubscription = AppState.addEventListener('change', (nextAppState) => {
      const previousState = appStateRef.current;
      appStateRef.current = nextAppState;

      if (
        previousState &&
        previousState.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        // App transitioned from background to active foreground
        // Safe moment to refresh notifications and active sync without resetting user screen
      }
    });

    return () => {
      if (responseSub?.remove) {
        responseSub.remove();
      }
      if (appStateSubscription?.remove) {
        appStateSubscription.remove();
      }
    };
  }, []);

  return (
    <SafeAreaProvider initialMetrics={defaultMetrics}>
      <SettingsProvider>
        <ApplianceProvider>
          <StatusBar style="dark" />
          <AppNavigator />
        </ApplianceProvider>
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
