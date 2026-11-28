import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SettingsProvider } from './src/context/SettingsContext';
import { ApplianceProvider } from './src/context/ApplianceContext';
import AppNavigator from './src/navigation/AppNavigator';

const defaultMetrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 44, left: 0, right: 0, bottom: 34 },
};

export default function App() {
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
