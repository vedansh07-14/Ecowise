export const STORAGE_VERSION = 'v1';

export const STORAGE_KEYS = {
  APPLIANCES: `@ecowise_${STORAGE_VERSION}:appliances`,
  SETTINGS: `@ecowise_${STORAGE_VERSION}:settings`,
  ONBOARDING: `@ecowise_${STORAGE_VERSION}:onboarding_completed`,
  ONBOARDING_CANONICAL: '@ecowise/onboarding_completed',
  LAST_OPENED_APPLIANCE: `@ecowise_${STORAGE_VERSION}:last_opened_appliance`,
  AUDITS: `@ecowise_${STORAGE_VERSION}:audit_history`,
  REMINDERS: `@ecowise_${STORAGE_VERSION}:reminders`,
  WEATHER_CACHE: `@ecowise_${STORAGE_VERSION}:weather_cache`,
  DAILY_USAGE_EVENTS: `@ecowise_${STORAGE_VERSION}:daily_usage_events`,
  DAILY_SUMMARIES: `@ecowise_${STORAGE_VERSION}:daily_summaries`,
  TARIFF_HISTORY: `@ecowise_${STORAGE_VERSION}:tariff_history`,
};

export const DEFAULT_SETTINGS = {
  electricityTariff: 8.5,
  waterTariff: 25.0,
  preferredCity: 'Delhi NCR',
  theme: 'light',
  notificationsEnabled: true,
  hasCompletedOnboarding: false,
  occupants: 3,
  dwellingType: 'Apartment',
};
