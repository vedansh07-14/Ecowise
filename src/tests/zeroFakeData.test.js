/**
 * Zero Fake Data Policy Verification Tests
 *
 * Validates that EcoWise:
 * 1. Never automatically seeds fake or demo appliances on clean storage.
 * 2. Refuses to fabricate consumption or substitute arbitrary defaults when specifications are missing.
 * 3. Correctly flags missing inputs via `available: false` instead of claiming 0 is a measured reading.
 * 4. Models refrigerator compressor duty cycle (45% active over 24h) instead of multiplying full watts by 24h.
 * 5. Does not fabricate evaporative water rates for desert coolers when omitted by the user.
 * 6. Returns zero fleet savings when no appliances are configured.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import applianceStorage from '../services/storage/applianceStorage';
import {
  calculateApplianceEnergy,
  calculateAirConditionerEnergy,
  calculateRefrigeratorEnergy,
} from '../utils/calculations/energy';
import { calculateApplianceWater } from '../utils/calculations/water';
import {
  calculateFleetResourceTotals,
  calculateFleetSavings,
} from '../utils/calculations/savings';
import dailyTracking from '../services/tracking/dailyTracking';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

describe('Zero Fake Data Policy Compliance', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  describe('1. Clean Installation & Zero Auto-Seeded Appliances', () => {
    it('returns an empty array on fresh installation with no auto-seeded sample appliances', async () => {
      const appliances = await applianceStorage.getAllAppliances();
      expect(Array.isArray(appliances)).toBe(true);
      expect(appliances.length).toBe(0);
    });

    it('does not inject synthetic historical records via dailyTracking on empty state', async () => {
      const seeded = await dailyTracking.seedHistoricalDemoDataIfEmpty([], {});
      expect(seeded.length).toBe(0);
      const allEvents = await dailyTracking.getAllUsageEvents();
      expect(allEvents.length).toBe(0);
    });
  });

  describe('2. Calculation Engine Refusal on Missing Specifications', () => {
    it('returns available: false for AC when operating hours or wattage are missing', () => {
      const incompleteAC = {
        id: 'ac_incomplete',
        category: 'air_conditioner',
        powerRating: null,
        watts: null,
        operatingHours: null,
        isActive: true,
      };

      const result = calculateApplianceEnergy(incompleteAC);
      expect(result.available).toBe(false);
      expect(result.energyKwh).toBe(0);
      expect(result.missingInputs.length).toBeGreaterThan(0);
      expect(result.formulaUsed).toContain('Unavailable');
    });

    it('returns available: false for washing machine when cycle specs are missing', () => {
      const incompleteWasher = {
        id: 'wm_incomplete',
        category: 'washing_machine',
        kwhPerCycle: null,
        watts: null,
        cyclesPerWeek: null,
        isActive: true,
      };

      const result = calculateApplianceEnergy(incompleteWasher);
      expect(result.available).toBe(false);
      expect(result.energyKwh).toBe(0);
      expect(result.missingInputs).toContain('kWh per Cycle or Power Rating');
    });

    it('returns available: false for water calculation when washing machine has no waterPerCycle or waterConsumption', () => {
      const incompleteWaterWasher = {
        id: 'wm_no_water',
        category: 'washing_machine',
        waterPerCycle: null,
        waterConsumption: null,
        waterLiters: null,
        isActive: true,
      };

      const waterResult = calculateApplianceWater(incompleteWaterWasher);
      expect(waterResult.isWaterAppliance).toBe(true);
      expect(waterResult.available).toBe(false);
      expect(waterResult.waterLiters).toBe(0);
      expect(waterResult.formulaUsed).toContain('Unavailable');
    });

    it('does not fabricate water consumption rate for desert air cooler when omitted by user', () => {
      const coolerWithoutWaterRate = {
        id: 'cooler_no_water',
        category: 'desert_cooler',
        powerRating: 190,
        operatingHours: 6,
        waterLitersPerHour: null,
        waterConsumption: null,
        waterLiters: null,
        isActive: true,
      };

      const energyResult = calculateApplianceEnergy(coolerWithoutWaterRate);
      expect(energyResult.available).toBe(true);
      expect(energyResult.energyKwh).toBeGreaterThan(0);

      const waterResult = calculateApplianceWater(coolerWithoutWaterRate);
      expect(waterResult.isWaterAppliance).toBe(true);
      expect(waterResult.available).toBe(false);
      expect(waterResult.waterLiters).toBe(0);
      expect(waterResult.formulaUsed).toContain('Unavailable');
    });
  });

  describe('3. Refrigerator Physics & Duty Cycle Integrity', () => {
    it('applies disclosed 45% compressor duty cycle instead of full 24h continuous draw', () => {
      const fridge = {
        id: 'fridge_test',
        category: 'refrigerator',
        powerRating: 150,
        watts: 150,
        operatingHours: 24,
        isActive: true,
      };

      const result = calculateApplianceEnergy(fridge);
      expect(result.available).toBe(true);
      // Continuous 24h draw would be (150 * 24) / 1000 = 3.6 kWh.
      // With 45% duty cycle: (150 * 24 * 0.45) / 1000 = 1.62 kWh.
      expect(result.energyKwh).toBe(1.62);
      expect(result.energyKwh).toBeLessThan(3.6);
      expect(result.formulaUsed).toContain('Duty-Cycle');
    });

    it('prefers certified annual BEE label consumption when provided', () => {
      const fridgeWithBEE = {
        id: 'fridge_bee',
        category: 'refrigerator',
        annualKwh: 219,
        powerRating: 180,
        isActive: true,
      };

      const result = calculateApplianceEnergy(fridgeWithBEE);
      expect(result.available).toBe(true);
      // 219 / 365 = 0.6 kWh/day
      expect(result.energyKwh).toBe(0.6);
      expect(result.formulaUsed).toContain('BEE Star Label');
    });
  });

  describe('4. Fleet Calculations & Zero Fallback Savings', () => {
    it('returns zero totals and no fake savings when appliance list is empty', () => {
      const totals = calculateFleetResourceTotals([], { electricityTariff: 8.5, waterTariff: 25.0 });
      expect(totals.totalKwh).toBe(0);
      expect(totals.totalElectricityCost).toBe(0);
      expect(totals.totalWaterLiters).toBe(0);
      expect(totals.totalWaterCost).toBe(0);
      expect(totals.hasCalculableEnergy).toBe(false);
      expect(totals.hasCalculableWater).toBe(false);

      const savings = calculateFleetSavings([], { electricityTariff: 8.5 });
      expect(savings.totalPotentialSavingsRupees).toBe(0);
      expect(savings.annualProjectedSavingsRupees).toBe(0);
    });

    it('tracks incomplete appliances count accurately without fabricating their data', () => {
      const fleet = [
        { id: '1', category: 'air_conditioner', powerRating: 1500, operatingHours: 6, isActive: true },
        { id: '2', category: 'washing_machine', powerRating: null, operatingHours: null, isActive: true },
      ];

      const totals = calculateFleetResourceTotals(fleet, { electricityTariff: 8.5 });
      expect(totals.activeAppliancesCount).toBe(2);
      expect(totals.calculableEnergyCount).toBe(1);
      expect(totals.incompleteAppliancesCount).toBe(1);
      expect(totals.hasCalculableEnergy).toBe(true);
    });
  });
});
