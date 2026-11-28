import React, { useContext } from 'react';
import { StyleSheet, View, Text, ActivityIndicator, Pressable } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import TabNavigator from './TabNavigator';
import linking from './linking';
import { navigationRef } from './navigationRef';
import { SettingsContext } from '../context/SettingsContext';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS } from '../constants/theme';

import OnboardingScreen from '../screens/onboarding/OnboardingScreen';
import DashboardScreen from '../screens/dashboard/DashboardScreen';
import ApplianceListScreen from '../screens/appliances/ApplianceListScreen';
import ApplianceDetailsScreen from '../screens/appliances/ApplianceDetailsScreen';
import AddApplianceScreen from '../screens/appliances/AddApplianceScreen';
import EditApplianceScreen from '../screens/appliances/EditApplianceScreen';
import ResourceAuditScreen from '../screens/audit/ResourceAuditScreen';
import AuditResultsScreen from '../screens/audit/AuditResultsScreen';
import RecommendationsScreen from '../screens/recommendations/RecommendationsScreen';
import WeatherInsightsScreen from '../screens/weather/WeatherInsightsScreen';
import NotificationsScreen from '../screens/notifications/NotificationsScreen';
import ReminderDetailsScreen from '../screens/notifications/ReminderDetailsScreen';
import SettingsScreen from '../screens/settings/SettingsScreen';
import LogUsageScreen from '../screens/appliances/LogUsageScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator({ initialRouteName }) {
  const settingsContext = useContext(SettingsContext);
  const loading = settingsContext?.loading ?? false;
  const isOnboardingCompleted = settingsContext?.isOnboardingCompleted ?? true;
  const onboardingError = settingsContext?.onboardingError ?? null;
  const retryOnboardingCheck = settingsContext?.retryOnboardingCheck;

  const isExplicitRoute = Boolean(initialRouteName);

  // 1. Loading Splash Screen to prevent Dashboard flash on app launch
  if (!isExplicitRoute && (loading || isOnboardingCompleted === null)) {
    return (
      <View style={styles.splashContainer} testID="app-splash-screen">
        <View style={styles.splashIconCircle}>
          <Ionicons name="leaf" size={44} color={COLORS.emeraldGlow} />
        </View>
        <Text style={styles.splashTitle}>EcoWise</Text>
        <Text style={styles.splashSubtitle}>Smart Resource Conservation</Text>
        <ActivityIndicator
          size="small"
          color={COLORS.emeraldGlow}
          style={styles.splashSpinner}
          testID="splash-activity-indicator"
        />
      </View>
    );
  }

  // 2. Safe Recoverable Error State if AsyncStorage failure occurs during startup
  if (!isExplicitRoute && onboardingError && isOnboardingCompleted === false) {
    return (
      <View style={styles.errorContainer} testID="onboarding-error-screen">
        <Ionicons name="alert-circle-outline" size={48} color={COLORS.crimsonAlert} />
        <Text style={styles.errorTitle}>Unable to Load Preferences</Text>
        <Text style={styles.errorSubtitle}>{onboardingError}</Text>
        {retryOnboardingCheck && (
          <Pressable
            onPress={retryOnboardingCheck}
            style={({ pressed }) => [styles.retryBtn, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Text style={styles.retryBtnText}>Retry</Text>
          </Pressable>
        )}
      </View>
    );
  }

  // 3. Routing determination
  const determinedInitialRoute = isExplicitRoute
    ? initialRouteName
    : isOnboardingCompleted
    ? 'MainTabs'
    : 'Onboarding';

  return (
    <NavigationContainer ref={navigationRef} linking={linking}>
      <Stack.Navigator
        initialRouteName={determinedInitialRoute}
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          gestureEnabled: true,
        }}
      >
        {/* Onboarding Flow: Rendered for first-time users or explicit route testing */}
        {(!isOnboardingCompleted || isExplicitRoute) && (
          <Stack.Screen
            name="Onboarding"
            component={OnboardingScreen}
            options={{ gestureEnabled: false }}
          />
        )}

        {/* 5-Tab Shell */}
        <Stack.Screen name="MainTabs" component={TabNavigator} />

        {/* Stack Screens */}
        <Stack.Screen name="Dashboard" component={DashboardScreen} />
        <Stack.Screen name="ApplianceList" component={ApplianceListScreen} />
        <Stack.Screen name="ApplianceDetails" component={ApplianceDetailsScreen} />
        <Stack.Screen name="AddAppliance" component={AddApplianceScreen} />
        <Stack.Screen name="EditAppliance" component={EditApplianceScreen} />
        <Stack.Screen name="ResourceAudit" component={ResourceAuditScreen} />
        <Stack.Screen name="AuditResults" component={AuditResultsScreen} />
        <Stack.Screen name="Recommendations" component={RecommendationsScreen} />
        <Stack.Screen name="WeatherInsights" component={WeatherInsightsScreen} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        <Stack.Screen name="ReminderDetails" component={ReminderDetailsScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="LogUsage" component={LogUsageScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: COLORS.forestDeep,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  splashIconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  splashTitle: {
    fontSize: TYPOGRAPHY.sizes.xxl,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textInverse,
    letterSpacing: -0.5,
  },
  splashSubtitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.emeraldGlow,
    marginTop: 6,
    fontWeight: TYPOGRAPHY.weights.medium,
  },
  splashSpinner: {
    marginTop: SPACING.xl,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: COLORS.backgroundSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  errorTitle: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
  },
  errorSubtitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: SPACING.lg,
  },
  retryBtn: {
    backgroundColor: COLORS.forestPrimary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: BORDER_RADIUS.md,
  },
  retryBtnText: {
    color: COLORS.textInverse,
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.bold,
  },
  pressed: {
    opacity: 0.8,
  },
});
