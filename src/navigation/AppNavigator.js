import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import TabNavigator from './TabNavigator';
import linking from './linking';
import { navigationRef } from './navigationRef';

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

export default function AppNavigator({ initialRouteName = 'MainTabs' }) {
  return (
    <NavigationContainer ref={navigationRef} linking={linking}>
      <Stack.Navigator
        initialRouteName={initialRouteName}
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          gestureEnabled: true,
        }}
      >
        {/* Onboarding Flow */}
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />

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
