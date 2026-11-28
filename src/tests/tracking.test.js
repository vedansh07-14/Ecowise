import AsyncStorage from '@react-native-async-storage/async-storage';
import dailyTracking from '../services/tracking/dailyTracking';
import summaryEngine from '../services/tracking/summaryEngine';
import {
  validateDailyUsageEvent,
  createDailyUsageEventModel,
  createDailySummaryModel,
} from '../services/storage/models';
import applianceStorage from '../services/storage/applianceStorage';
import settingsStorage from '../services/storage/settingsStorage';
import {
  getTodayLocalDateString,
  addDaysToLocalDate,
  getPastDatesArray,
  getMonthKey,
  getPreviousMonthKey,
} from '../utils/dateUtils';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

describe('Phase 15 — Historical Resource Tracking & Local Data Management', () => {
  const mockApplianceAC = {
    id: 'app_test_ac',
    name: 'Dual Inverter Split AC',
    brand: 'LG',
    category: 'air_conditioner',
    powerRating: 1400,
    operatingHours: 6,
    starRating: 5,
    room: 'Master Bedroom',
    isActive: true,
  };

  const mockApplianceWasher = {
    id: 'app_test_wm',
    name: 'Eco Front Load Washer',
    brand: 'Godrej',
    category: 'washing_machine',
    powerRating: 480,
    waterConsumption: 55,
    starRating: 5,
    room: 'Utility Area',
    isActive: true,
  };

  const mockApplianceCooler = {
    id: 'app_test_cooler',
    name: 'Desert Air Cooler Turbo',
    brand: 'Symphony',
    category: 'desert_cooler',
    powerRating: 180,
    waterConsumption: 8.5,
    starRating: 4,
    room: 'Living Room',
    isActive: true,
  };

  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();

    // Seed mock appliances and settings
    await applianceStorage.addAppliance(mockApplianceAC);
    await applianceStorage.addAppliance(mockApplianceWasher);
    await applianceStorage.addAppliance(mockApplianceCooler);
    await settingsStorage.updateSettings({
      electricityTariff: 8.5,
      waterTariff: 25.0,
    });
  });

  // =========================================================================
  // 1. Validation & Model Factory Tests
  // =========================================================================
  describe('Data Validation & Modeling', () => {
    it('validates correct daily usage inputs', () => {
      const valid = validateDailyUsageEvent({
        applianceId: 'app_test_ac',
        date: '2026-11-29',
        inputs: { operatingHours: 6, cycles: 0 },
      });
      expect(valid.valid).toBe(true);
      expect(valid.errors).toHaveLength(0);
    });

    it('rejects missing appliance ID or invalid date formats', () => {
      const missingId = validateDailyUsageEvent({
        date: '2026-11-29',
      });
      expect(missingId.valid).toBe(false);

      const invalidDate = validateDailyUsageEvent({
        applianceId: 'app_test_ac',
        date: 'invalid-date',
      });
      expect(invalidDate.valid).toBe(false);
    });

    it('rejects negative operating hours or cycle counts', () => {
      const negativeHours = validateDailyUsageEvent({
        applianceId: 'app_test_ac',
        date: '2026-11-29',
        inputs: { operatingHours: -4 },
      });
      expect(negativeHours.valid).toBe(false);

      const excessiveHours = validateDailyUsageEvent({
        applianceId: 'app_test_ac',
        date: '2026-11-29',
        inputs: { operatingHours: 26 },
      });
      expect(excessiveHours.valid).toBe(false);
    });

    it('creates models that explicitly label measurementType as estimated', () => {
      const model = createDailyUsageEventModel({
        applianceId: 'app_test_ac',
        date: '2026-11-29',
        calculations: { energyKWh: 5.4, electricityCost: 45.9 },
      });

      expect(model.measurementType).toBe('estimated');
      expect(model.source).toBe('user_input');
      expect(model.calculations.energyKWh).toBe(5.4);
      expect(model.calculations.combinedCost).toBe(45.9);
    });
  });

  // =========================================================================
  // 2. Daily Tracking Operations
  // =========================================================================
  describe('Daily Tracking Operations', () => {
    it('records daily usage for an Air Conditioner with physics-based calculations', async () => {
      const event = await dailyTracking.recordDailyUsage({
        applianceId: 'app_test_ac',
        date: '2026-11-29',
        operatingHours: 6,
        notes: 'Active evening cooling',
      });

      expect(event).toBeDefined();
      expect(event.applianceId).toBe('app_test_ac');
      expect(event.date).toBe('2026-11-29');
      expect(event.calculations.energyKWh).toBeGreaterThan(0);
      expect(event.calculations.electricityCost).toBeGreaterThan(0);
      expect(event.calculations.waterLitres).toBe(0);
      expect(event.measurementType).toBe('estimated');
    });

    it('records cycle-based usage for a Washing Machine with water consumption', async () => {
      const event = await dailyTracking.recordDailyUsage({
        applianceId: 'app_test_wm',
        date: '2026-11-29',
        cycles: 2,
        notes: 'Two full wash loads',
      });

      expect(event).toBeDefined();
      expect(event.calculations.waterLitres).toBe(110); // 55 L * 2 cycles
      expect(event.calculations.energyKWh).toBeGreaterThan(0);
      expect(event.calculations.waterCost).toBeGreaterThan(0);
    });

    it('records dual electricity and evaporative water usage for a Desert Air Cooler', async () => {
      const event = await dailyTracking.recordDailyUsage({
        applianceId: 'app_test_cooler',
        date: '2026-11-29',
        operatingHours: 8,
      });

      expect(event).toBeDefined();
      expect(event.calculations.energyKWh).toBeGreaterThan(0);
      expect(event.calculations.waterLitres).toBe(68); // 8.5 L/hr * 8 hr
      expect(event.calculations.combinedCost).toBeGreaterThan(0);
    });

    it('edits an existing usage event and recalculates metrics', async () => {
      const created = await dailyTracking.recordDailyUsage({
        applianceId: 'app_test_ac',
        date: '2026-11-28',
        operatingHours: 4,
      });

      const initialKWh = created.calculations.energyKWh;

      // Edit hours from 4 to 8
      const updated = await dailyTracking.editUsageEvent(created.id, {
        operatingHours: 8,
      });

      expect(updated.id).toBe(created.id);
      expect(updated.inputs.operatingHours).toBe(8);
      expect(updated.calculations.energyKWh).toBeGreaterThan(initialKWh);
    });

    it('deletes an existing usage event', async () => {
      const created = await dailyTracking.recordDailyUsage({
        applianceId: 'app_test_ac',
        date: '2026-11-27',
        operatingHours: 5,
      });

      const success = await dailyTracking.deleteUsageEvent(created.id);
      expect(success).toBe(true);

      const events = await dailyTracking.getUsageEventsByDate('2026-11-27');
      expect(events.find((e) => e.id === created.id)).toBeUndefined();
    });
  });

  // =========================================================================
  // 3. Daily Summary Engine & Aggregations
  // =========================================================================
  describe('Daily Summary Engine', () => {
    it('aggregates multiple appliance usage events on the same day into a unified summary', async () => {
      const testDate = '2026-11-26';

      await dailyTracking.recordDailyUsage({
        applianceId: 'app_test_ac',
        date: testDate,
        operatingHours: 6,
      });

      await dailyTracking.recordDailyUsage({
        applianceId: 'app_test_wm',
        date: testDate,
        cycles: 1,
      });

      const summary = await summaryEngine.getDailySummary(testDate);
      expect(summary).toBeDefined();
      expect(summary.date).toBe(testDate);
      expect(summary.entryCount).toBe(2);
      expect(summary.electricity.totalKWh).toBeGreaterThan(0);
      expect(summary.water.totalLitres).toBe(55);
      expect(summary.electricity.applianceBreakdown).toHaveLength(2);
      expect(summary.water.applianceBreakdown).toHaveLength(1);
      expect(summary.isEstimate).toBe(true);
    });

    it('generates a 7-day weekly historical report with previous-period comparison', async () => {
      const today = getTodayLocalDateString();
      const past7 = getPastDatesArray(7, today);

      // Record usage across past 7 days
      for (const d of past7) {
        await dailyTracking.recordDailyUsage({
          applianceId: 'app_test_ac',
          date: d,
          operatingHours: 5,
        });
      }

      const weeklyReport = await summaryEngine.getWeeklyHistoricalReport(today);
      expect(weeklyReport).toBeDefined();
      expect(weeklyReport.periodType).toBe('Weekly');
      expect(weeklyReport.currentWeek.dailyPoints).toHaveLength(7);
      expect(weeklyReport.currentWeek.totalKWh).toBeGreaterThan(0);
      expect(weeklyReport.comparison).toBeDefined();
      expect(weeklyReport.measurementType).toBe('estimated');
    });

    it('generates a monthly report comparing current month against previous month', async () => {
      const currentMonth = getMonthKey();
      const prevMonth = getPreviousMonthKey(currentMonth);

      // Record entry in current month
      await dailyTracking.recordDailyUsage({
        applianceId: 'app_test_ac',
        date: `${currentMonth}-15`,
        operatingHours: 6,
      });

      const monthlyReport = await summaryEngine.getMonthlyHistoricalReport(currentMonth);
      expect(monthlyReport).toBeDefined();
      expect(monthlyReport.monthKey).toBe(currentMonth);
      expect(monthlyReport.prevMonthKey).toBe(prevMonth);
      expect(monthlyReport.currentMonth.totalKWh).toBeGreaterThan(0);
      expect(monthlyReport.comparison).toBeDefined();
    });
  });

  // =========================================================================
  // 4. Local Calendar Date Utilities
  // =========================================================================
  describe('Local Calendar Date Utilities', () => {
    it('formats today as YYYY-MM-DD local calendar date', () => {
      const today = getTodayLocalDateString();
      expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it('adds and subtracts days accurately without timezone drift', () => {
      const ref = '2026-11-29';
      expect(addDaysToLocalDate(ref, 1)).toBe('2026-11-30');
      expect(addDaysToLocalDate(ref, -1)).toBe('2026-11-28');
      expect(addDaysToLocalDate('2026-12-01', -1)).toBe('2026-11-30');
    });

    it('returns consecutive past dates array of requested length', () => {
      const past = getPastDatesArray(7, '2026-11-29');
      expect(past).toHaveLength(7);
      expect(past[0]).toBe('2026-11-23');
      expect(past[6]).toBe('2026-11-29');
    });

    it('correctly handles month keys and previous month rollover across year boundaries', () => {
      expect(getMonthKey('2026-11-29')).toBe('2026-11');
      expect(getPreviousMonthKey('2026-11')).toBe('2026-10');
      expect(getPreviousMonthKey('2026-01')).toBe('2025-12');
    });
  });
});
