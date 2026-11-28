/**
 * Phase 7 Unit Tests: Smart Resource Audit & Recommendation Engine
 */

import {
  executeResourceAudit,
  validateAuditInput,
  AUDIT_LIFECYCLE,
} from '../services/audit/auditEngine';
import { generateApplianceAuditRecommendations } from '../services/audit/recommendationRules';
import auditStorage from '../services/storage/auditStorage';
import weatherService from '../services/api/weatherService';
import AsyncStorage from '@react-native-async-storage/async-storage';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

describe('Phase 7: Smart Resource Audit & Recommendation Engine', () => {
  const mockApplianceAC = {
    id: 'app_test_ac',
    name: 'Dual Inverter Split AC',
    category: 'air_conditioner',
    brand: 'LG',
    powerRating: 1400,
    operatingHours: 6,
    starRating: 5,
    room: 'Master Bedroom',
    isActive: true,
  };

  const mockApplianceFridge = {
    id: 'app_test_fridge',
    name: 'Frost-Free Refrigerator',
    category: 'refrigerator',
    brand: 'Samsung',
    powerRating: 150,
    operatingHours: 24,
    starRating: 4,
    room: 'Kitchen',
    isActive: true,
  };

  const mockSettings = {
    electricityTariff: 8.5,
    waterTariff: 25.0,
    preferredCity: 'Delhi NCR',
  };

  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  // 1. Successful Audit with Lifecycle Progression
  it('1. Successfully executes an audit, progressing through all lifecycle states and saving locally', async () => {
    // Mock weather fetch
    jest.spyOn(weatherService, 'fetchWeather').mockResolvedValueOnce({
      cityName: 'Delhi NCR',
      temperature: 32,
      humidity: 45,
      condition: 'Clear Sky',
      isCached: false,
    });

    const recordedStates = [];
    const onStateChange = (state) => {
      recordedStates.push(state);
    };

    const result = await executeResourceAudit(
      mockApplianceAC,
      { operatingHours: 6, setpointTemp: 21 },
      mockSettings,
      { onStateChange, allowLocalFallback: true }
    );

    // Verify lifecycle state progression
    expect(recordedStates).toEqual([
      AUDIT_LIFECYCLE.VALIDATING,
      AUDIT_LIFECYCLE.FETCHING_WEATHER,
      AUDIT_LIFECYCLE.CALCULATING,
      AUDIT_LIFECYCLE.COMPLETED,
    ]);

    // Verify computed metrics
    expect(result).toBeDefined();
    expect(result.applianceName).toBe('Dual Inverter Split AC');
    expect(result.energyDailyKwh).toBeGreaterThan(0);
    expect(result.energyMonthlyKwh).toBeGreaterThan(0);
    expect(result.electricityCostMonthly).toBeGreaterThan(0);
    expect(result.score).toBeGreaterThan(50);
    expect(['A+', 'A', 'B', 'C']).toContain(result.grade);
    expect(result.potentialSavings.isEstimate).toBe(true);
    expect(result.potentialSavings.savedRupeesMonthly).toBeGreaterThan(0);
    expect(result.weatherContext.available).toBe(true);

    // Verify record was saved locally in auditStorage
    const history = await auditStorage.getAuditHistory();
    expect(history).toHaveLength(1);
    expect(history[0].id).toBe(result.id);
  });

  // 2. Failed Weather Request with Local Calculation Fallback
  it('2. Gracefully falls back to local calculation when weather API fails', async () => {
    jest.spyOn(weatherService, 'fetchWeather').mockRejectedValueOnce(
      new Error('Open-Meteo 503 Service Unavailable')
    );

    const recordedStates = [];
    const result = await executeResourceAudit(
      mockApplianceFridge,
      { operatingHours: 24, doorOpenFrequency: 'frequent' },
      mockSettings,
      {
        allowLocalFallback: true,
        onStateChange: (state) => recordedStates.push(state),
      }
    );

    expect(recordedStates).toContain(AUDIT_LIFECYCLE.COMPLETED);
    expect(result.weatherContext.available).toBe(false);
    expect(result.weatherContext.note).toContain('Local baseline climate assumptions applied');
    expect(result.energyDailyKwh).toBe(1.62); // (150 * 24 * 0.45) / 1000
    expect(result.recommendations.length).toBeGreaterThan(0);
  });

  // 3. Failed Weather Request Without Fallback
  it('3. Transitions to FAILED state if weather fails and fallback is disabled', async () => {
    jest.spyOn(weatherService, 'fetchWeather').mockRejectedValueOnce(
      new Error('Network connection timeout')
    );

    const recordedStates = [];

    await expect(
      executeResourceAudit(
        mockApplianceAC,
        { operatingHours: 6 },
        mockSettings,
        {
          allowLocalFallback: false,
          onStateChange: (state) => recordedStates.push(state),
        }
      )
    ).rejects.toThrow('Weather fetch failed');

    expect(recordedStates).toContain(AUDIT_LIFECYCLE.FAILED);
  });

  // 4. Retry Mechanism
  it('4. Successfully completes upon retry after a previous failure', async () => {
    const fetchSpy = jest.spyOn(weatherService, 'fetchWeather')
      .mockRejectedValueOnce(new Error('Transient socket hangup'))
      .mockResolvedValueOnce({
        cityName: 'Delhi NCR',
        temperature: 30,
        humidity: 50,
        condition: 'Partly Cloudy',
        isCached: false,
      });

    // Attempt 1 with no fallback fails
    await expect(
      executeResourceAudit(mockApplianceAC, { operatingHours: 6 }, mockSettings, {
        allowLocalFallback: false,
      })
    ).rejects.toThrow('Transient socket hangup');

    // Attempt 2 (Retry) succeeds
    const retryResult = await executeResourceAudit(
      mockApplianceAC,
      { operatingHours: 6 },
      mockSettings,
      { allowLocalFallback: false }
    );

    expect(retryResult.status).toBe('completed');
    expect(retryResult.score).toBeGreaterThan(50);
  });

  // 5. Input Validation & Missing Appliance Data
  it('5. Rejects invalid appliance data with descriptive validation errors', () => {
    // Missing appliance object
    expect(() => validateAuditInput(null)).toThrow('Target appliance is required');

    // Missing appliance name
    expect(() => validateAuditInput({ id: 'app-1', name: '' })).toThrow('valid name');

    // Negative power rating
    expect(() =>
      validateAuditInput({ name: 'AC', operatingHours: 4, powerRating: -500 })
    ).toThrow('cannot be negative');

    // Operating hours exceeding 24 hours per day
    expect(() =>
      validateAuditInput({ name: 'AC', operatingHours: 26, powerRating: 1000 })
    ).toThrow('exceeds realistic maximum boundary of 24');
  });

  // 6. Category-Specific Recommendation Rules Verification
  describe('6. Comprehensive Rule-Based Suggestions by Category', () => {
    it('generates Refrigerator recommendations (door habits, ventilation, food placement)', () => {
      const recs = generateApplianceAuditRecommendations(
        { category: 'refrigerator' },
        { doorOpenFrequency: 'frequent' },
        { temperature: 32 }
      );

      const pillars = recs.map((r) => r.pillar);
      expect(pillars).toContain('Door-Opening Habits');
      expect(pillars).toContain('Ventilation & Airflow');
      expect(pillars).toContain('Food Placement & Loading');
      expect(pillars).toContain('Temperature Settings');

      const doorRec = recs.find((r) => r.pillar === 'Door-Opening Habits');
      expect(doorRec.advice).toContain('currency bill test');

      const ventRec = recs.find((r) => r.pillar === 'Ventilation & Airflow');
      expect(ventRec.advice).toContain('10 cm');
    });

    it('generates Air Conditioner recommendations (BEE 24°C lock, duration/fan, weather context, filter hygiene)', () => {
      const recs = generateApplianceAuditRecommendations(
        { category: 'air_conditioner' },
        { setpointTemp: 20, operatingHours: 8 },
        { temperature: 38 }
      );

      const pillars = recs.map((r) => r.pillar);
      expect(pillars).toContain('Temperature Settings');
      expect(pillars).toContain('Operating Duration');
      expect(pillars).toContain('Weather Context');
      expect(pillars).toContain('Hardware Hygiene');

      const setpointRec = recs.find((r) => r.pillar === 'Temperature Settings');
      expect(setpointRec.title).toContain('24°C');
      expect(setpointRec.advice).toContain('6%');

      const weatherRec = recs.find((r) => r.pillar === 'Weather Context');
      expect(weatherRec.title).toContain('High Ambient Heat');
    });

    it('generates Washing Machine recommendations (full loads, cold eco-wash, spin speed)', () => {
      const recs = generateApplianceAuditRecommendations(
        { category: 'washing_machine' },
        { isColdWash: false, isFullLoad: false }
      );

      const pillars = recs.map((r) => r.pillar);
      expect(pillars).toContain('Full Loads');
      expect(pillars).toContain('Suitable Wash Modes');
      expect(pillars).toContain('Cycle Optimization');
      expect(pillars).toContain('Mechanical Moisture Extraction');

      const coldRec = recs.find((r) => r.pillar === 'Suitable Wash Modes');
      expect(coldRec.title).toContain('Cold Eco-Wash');
      expect(coldRec.advice).toContain('85%');
    });

    it('generates Desert Air Cooler recommendations (water consumption, humidity ceiling, cross-ventilation)', () => {
      const recs = generateApplianceAuditRecommendations(
        { category: 'desert_cooler' },
        { hasVentilation: false },
        { humidity: 72 }
      );

      const pillars = recs.map((r) => r.pillar);
      expect(pillars).toContain('Water Consumption');
      expect(pillars).toContain('Operating Duration');
      expect(pillars).toContain('Appropriate Ventilation');

      const ventRec = recs.find((r) => r.pillar === 'Appropriate Ventilation');
      expect(ventRec.title).toContain('Cross-Ventilation');
      expect(ventRec.advice).toContain('opposite window');

      const humRec = recs.find((r) => r.pillar === 'Operating Duration');
      expect(humRec.title).toContain('High Ambient Humidity');
    });
  });
});
