/**
 * Phase 10: Complete Application Integration & End-to-End User Journey Tests
 */

import applianceStorage from '../services/storage/applianceStorage';
import settingsStorage from '../services/storage/settingsStorage';
import auditStorage from '../services/storage/auditStorage';
import auditEngine from '../services/audit/auditEngine';
import notificationService from '../services/notifications/notificationService';
import { NOTIFICATION_TYPES } from '../services/notifications/notificationTypes';
import {
  calculateFleetResourceTotals,
  calculateFleetSavings,
  calculateApplianceEnergy,
  calculateApplianceWater,
} from '../utils/calculations';
import { generateAuditRecommendations } from '../services/audit/recommendationRules';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

// Mocks
jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn().mockResolvedValue(),
  getPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted', granted: true }),
  requestPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted', granted: true }),
  scheduleNotificationAsync: jest.fn().mockResolvedValue('notif_int_999'),
  cancelScheduledNotificationAsync: jest.fn().mockResolvedValue(),
  cancelAllScheduledNotificationsAsync: jest.fn().mockResolvedValue(),
  getAllScheduledNotificationsAsync: jest.fn().mockResolvedValue([]),
  getLastNotificationResponseAsync: jest.fn().mockResolvedValue(null),
  addNotificationResponseReceivedListener: jest.fn().mockReturnValue({ remove: jest.fn() }),
  addNotificationReceivedListener: jest.fn().mockReturnValue({ remove: jest.fn() }),
  AndroidImportance: {
    DEFAULT: 3,
    HIGH: 4,
  },
}));

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

describe('Phase 10: Complete Application Integration & End-to-End User Journey', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  // 1. Multi-Brand Appliance Fleet Creation & Storage
  it('1. Initializes multi-brand fleet and verifies accurate data layer persistence', async () => {
    const ac = await applianceStorage.addAppliance({
      name: 'Daikin Triple Inverter AC',
      category: 'air_conditioner',
      brand: 'Daikin',
      powerRating: 1450,
      operatingHours: 6,
      starRating: 5,
      room: 'Master Bedroom',
    });

    const washer = await applianceStorage.addAppliance({
      name: 'IFB Senator Eco Washer',
      category: 'washing_machine',
      brand: 'IFB',
      powerRating: 1800,
      operatingHours: 1.5,
      waterConsumption: 55,
      starRating: 5,
      room: 'Utility Area',
    });

    const cooler = await applianceStorage.addAppliance({
      name: 'Symphony Touch Desert Cooler',
      category: 'desert_cooler',
      brand: 'Symphony',
      powerRating: 190,
      operatingHours: 8,
      waterConsumption: 35,
      starRating: 4,
      room: 'Living Room',
    });

    const fleet = await applianceStorage.getAllAppliances();
    expect(fleet.length).toBeGreaterThanOrEqual(3);
    expect(fleet.find((a) => a.id === ac.id).brand).toBe('Daikin');
    expect(fleet.find((a) => a.id === washer.id).waterConsumption).toBe(55);
    expect(fleet.find((a) => a.id === cooler.id).powerRating).toBe(190);
  });

  // 2. Dynamic Fleet Resource Calculation Integration (No Hardcoded Values)
  it('2. Dynamically calculates electricity, water, and costs matching settings tariffs', async () => {
    const settings = await settingsStorage.getSettings();
    expect(settings.electricityTariff).toBeDefined();

    const appliances = [
      { id: '1', category: 'air_conditioner', powerRating: 1500, operatingHours: 6, starRating: 5, isActive: true },
      { id: '2', category: 'washing_machine', powerRating: 1800, operatingHours: 1, waterConsumption: 50, isActive: true },
      { id: '3', category: 'refrigerator', powerRating: 250, operatingHours: 24, starRating: 4, isActive: true },
    ];

    const dailyTotals = calculateFleetResourceTotals(appliances, settings, 'day');
    expect(dailyTotals.totalKwh).toBeGreaterThan(0);
    expect(dailyTotals.totalWaterLiters).toBe(50);
    expect(dailyTotals.totalElectricityCost).toBe(
      Number((dailyTotals.totalKwh * settings.electricityTariff).toFixed(2))
    );
    expect(dailyTotals.totalCombinedCost).toBeGreaterThan(dailyTotals.totalElectricityCost);

    // Monthly totals should scale logically
    const monthlyTotals = calculateFleetResourceTotals(appliances, settings, 'month');
    expect(monthlyTotals.totalKwh).toBeGreaterThan(dailyTotals.totalKwh * 25);
    expect(monthlyTotals.totalWaterLiters).toBeGreaterThan(dailyTotals.totalWaterLiters * 25);
  });

  // 3. Smart Resource Audit Execution & Persistence into Analytics/Dashboard
  it('3. Runs smart resource audit, calculates EcoScore, and persists record to auditStorage', async () => {
    const appliance = {
      id: 'app_lg_windfree',
      name: 'LG Dual Inverter Split AC',
      category: 'air_conditioner',
      brand: 'LG',
      powerRating: 1420,
      operatingHours: 7,
      starRating: 5,
    };

    const auditResult = await auditEngine.runAudit(
      appliance,
      { operatingHours: 7, temperatureSetpoint: 21 },
      { electricityTariff: 8.5, preferredCity: 'Delhi' }
    );

    expect(auditResult.status).toBe('completed');
    expect(auditResult.score).toBeGreaterThan(50);
    expect(auditResult.grade).toMatch(/^[A-F]$/);
    expect(auditResult.recommendations.length).toBeGreaterThan(0);

    // Verify persisted into audit history
    const history = await auditStorage.getAuditHistory();
    expect(history.length).toBeGreaterThan(0);
    const found = history.find((h) => h.id === auditResult.id);
    expect(found).toBeDefined();
    expect(found.energyConsumption).toBe(auditResult.energyMonthlyKwh);
  });

  // 4. Dynamic Recommendations Attribution to Fleet
  it('4. Generates targeted recommendations attributing directly to connected appliances', () => {
    const acAppliance = {
      id: 'app_voltas_ac',
      name: 'Voltas 1.5T Inverter AC',
      category: 'air_conditioner',
      brand: 'Voltas',
      powerRating: 1450,
      operatingHours: 8,
      starRating: 3,
    };

    const recs = generateAuditRecommendations(acAppliance, {
      temperature: 38,
      humidity: 48,
    });

    expect(recs.length).toBeGreaterThan(0);
    const setpointRec = recs.find((r) => r.title.includes('24°C'));
    expect(setpointRec).toBeDefined();
    expect(setpointRec.advice).toContain('compressor');
  });

  // 5. Weather Telemetry Sync with User Settings
  it('5. Caches weather data and verifies synchronization with preferred city', async () => {
    await settingsStorage.saveSettings({ preferredCity: 'Bengaluru' });
    const settings = await settingsStorage.getSettings();
    expect(settings.preferredCity).toBe('Bengaluru');

    await auditStorage.setCachedWeather({
      city: 'Bengaluru',
      current: {
        temperature: 24,
        humidity: 62,
        condition: 'Partly Cloudy',
      },
    });

    const cached = await auditStorage.getCachedWeather();
    expect(cached.city).toBe('Bengaluru');
    expect(cached.current.temperature).toBe(24);
    expect(cached.cachedAt).toBeDefined();
  });

  // 6. Complete Notification Lifecycle Integration
  it('6. Schedules notification reminder for appliance, prevents duplicate, and verifies deep linking route', async () => {
    const mockNavRef = {
      isReady: () => true,
      navigate: jest.fn(),
      getCurrentRoute: () => ({ name: 'HomeTab' }),
    };

    notificationService.initialize(mockNavRef);

    // Schedule maintenance reminder
    const schedResult = await notificationService.scheduleReminder({
      applianceId: 'app_daikin_ac',
      type: NOTIFICATION_TYPES.MAINTENANCE,
      title: 'Clean AC Dust Filter',
      body: 'Restore 15% lost airflow efficiency.',
      triggerSeconds: 60,
    });

    expect(schedResult.success).toBe(true);

    // Duplicate check
    const dupResult = await notificationService.scheduleReminder({
      applianceId: 'app_daikin_ac',
      type: NOTIFICATION_TYPES.MAINTENANCE,
      title: 'Duplicate AC Filter',
      triggerSeconds: 60,
    });
    expect(dupResult.success).toBe(false);
    expect(dupResult.duplicate).toBe(true);

    // Deep link tap handling
    notificationService.handleNotificationResponse(
      {
        notification: {
          request: {
            content: {
              data: {
                reminderId: schedResult.reminder.id,
                applianceId: 'app_daikin_ac',
                type: NOTIFICATION_TYPES.MAINTENANCE,
              },
            },
          },
        },
      },
      mockNavRef
    );

    expect(mockNavRef.navigate).toHaveBeenCalledWith('ReminderDetails', {
      reminderId: schedResult.reminder.id,
      applianceId: 'app_daikin_ac',
    });
  });

  // 7. Tariff Configuration Updates & Dynamic Fleet Recalculation
  it('7. Recalculates fleet financial projections immediately upon updating tariff rates', async () => {
    const appliances = [
      { id: '1', category: 'air_conditioner', powerRating: 1500, operatingHours: 5, isActive: true },
    ];

    const initialSettings = { electricityTariff: 8.0, waterTariff: 20.0 };
    const initialTotals = calculateFleetResourceTotals(appliances, initialSettings, 'day');
    expect(initialTotals.totalElectricityCost).toBe(39);

    // Update tariff to ₹10.5 / kWh
    const updatedSettings = { electricityTariff: 10.5, waterTariff: 30.0 };
    const updatedTotals = calculateFleetResourceTotals(appliances, updatedSettings, 'day');
    expect(updatedTotals.totalElectricityCost).toBe(51.19);
    expect(updatedTotals.totalElectricityCost).toBeGreaterThan(initialTotals.totalElectricityCost);
  });
});
