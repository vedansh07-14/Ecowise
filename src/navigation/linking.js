const linking = {
  prefixes: ['ecowise://', 'https://ecowise.app'],
  config: {
    screens: {
      Onboarding: 'onboarding',
      MainTabs: {
        screens: {
          HomeTab: 'home',
          AppliancesTab: 'appliances',
          AnalyticsTab: 'analytics',
          InsightsTab: 'insights',
          SettingsTab: 'settings',
        },
      },
      ApplianceDetails: 'appliance/:applianceId',
      AddAppliance: 'appliance/add',
      EditAppliance: 'appliance/edit/:applianceId',
      ResourceAudit: 'audit',
      AuditResults: 'audit/results',
      Recommendations: 'recommendations',
      WeatherInsights: 'weather',
      Notifications: 'notifications',
      ReminderDetails: 'reminder/:reminderId',
      LogUsage: 'log-usage',
    },
  },
};

export default linking;
