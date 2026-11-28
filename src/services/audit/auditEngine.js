/**
 * Smart Resource Audit Engine
 *
 * Implements the full multi-stage audit lifecycle:
 * IDLE -> VALIDATING -> FETCHING_WEATHER -> CALCULATING -> COMPLETED (or FAILED)
 *
 * Coordinates:
 * - Appliance validation
 * - Open-Meteo ambient climate integration (with graceful offline fallback)
 * - Energy & water calculation engine formulas
 * - Rule-based efficiency recommendations
 * - Local persistence via auditStorage
 */

import { validateNumericInput } from '../../utils/calculations/validation';
import { calculateApplianceEnergy } from '../../utils/calculations/energy';
import { calculateApplianceWater } from '../../utils/calculations/water';
import { generateApplianceAuditRecommendations } from './recommendationRules';
import weatherService from '../api/weatherService';
import auditStorage from '../storage/auditStorage';

export const AUDIT_LIFECYCLE = {
  IDLE: 'IDLE',
  VALIDATING: 'VALIDATING',
  FETCHING_WEATHER: 'FETCHING_WEATHER',
  CALCULATING: 'CALCULATING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
};

/**
 * Validates appliance inputs before running the audit.
 * Throws a descriptive error if inputs are invalid or missing.
 */
export function validateAuditInput(appliance, usageDetails = {}) {
  if (!appliance || typeof appliance !== 'object') {
    throw new Error('[AuditEngine] Target appliance is required for audit.');
  }

  if (!appliance.name || typeof appliance.name !== 'string' || appliance.name.trim().length === 0) {
    throw new Error('[AuditEngine] Appliance must have a valid name.');
  }

  const hours = usageDetails.operatingHours ?? appliance.operatingHours;
  validateNumericInput(hours, 'Daily Operating Hours', { allowZero: true, max: 24 });

  const power = usageDetails.powerRating ?? appliance.powerRating ?? appliance.watts;
  validateNumericInput(power, 'Appliance Power Rating (Watts)', { allowZero: false });

  return true;
}

/**
 * Executes a Smart Resource Audit with lifecycle callbacks.
 *
 * @param {object} appliance - Target appliance model
 * @param {object} usageDetails - User inputted usage modifications
 * @param {object} settings - { electricityTariff: number, waterTariff: number, preferredCity: string }
 * @param {object} options - { onStateChange: Function, allowLocalFallback: boolean }
 * @returns {Promise<object>} Complete audit result record
 */
export async function executeResourceAudit(
  appliance,
  usageDetails = {},
  settings = {},
  options = {}
) {
  const { onStateChange = () => {}, allowLocalFallback = true } = options;

  let currentStage = AUDIT_LIFECYCLE.IDLE;
  const updateState = (nextState, payload = {}) => {
    currentStage = nextState;
    onStateChange(nextState, payload);
  };

  try {
    // Stage 1: VALIDATING
    updateState(AUDIT_LIFECYCLE.VALIDATING);
    validateAuditInput(appliance, usageDetails);

    // Staged breathing interval for visible progression
    await new Promise((resolve) => setTimeout(resolve, 400));

    // Stage 2: FETCHING_WEATHER
    updateState(AUDIT_LIFECYCLE.FETCHING_WEATHER);
    let weatherContext = null;
    let weatherAvailable = false;
    let weatherNote = 'Live Open-Meteo ambient climate synchronized.';

    try {
      // Default to New Delhi coordinates or settings preferred city coordinates
      const lat = usageDetails.latitude ?? 28.6139;
      const lon = usageDetails.longitude ?? 77.209;
      const cityName = usageDetails.cityName || settings.preferredCity || 'Local City';

      weatherContext = await weatherService.fetchWeather(lat, lon, cityName, { timeoutMs: 7000 });
      weatherAvailable = true;
      if (weatherContext.isCached) {
        weatherNote = `Weather from offline cache (${weatherContext.cachedAt}).`;
      }
    } catch (weatherErr) {
      if (!allowLocalFallback) {
        throw new Error(`Weather fetch failed: ${weatherErr.message}`);
      }
      // Graceful degradation: Continue locally with seasonal baseline
      weatherAvailable = false;
      weatherNote = 'External weather telemetry unavailable. Local baseline climate assumptions applied.';
      weatherContext = {
        temperature: 30,
        humidity: 50,
        condition: 'Standard Ambient (Fallback)',
        isCached: true,
      };
    }

    await new Promise((resolve) => setTimeout(resolve, 400));

    // Stage 3: CALCULATING
    updateState(AUDIT_LIFECYCLE.CALCULATING);

    const electricityTariff = settings.electricityTariff || 8.5;
    const waterTariff = settings.waterTariff || 25.0;

    const modifiedAppliance = {
      ...appliance,
      operatingHours: Number(usageDetails.operatingHours ?? appliance.operatingHours ?? 4),
      powerRating: Number(usageDetails.powerRating ?? appliance.powerRating ?? appliance.watts ?? 1000),
      waterConsumption:
        usageDetails.waterConsumption !== undefined
          ? Number(usageDetails.waterConsumption)
          : appliance.waterConsumption ?? appliance.waterLiters,
    };

    // Calculate daily & monthly energy
    const dailyEnergy = calculateApplianceEnergy(modifiedAppliance, {
      period: 'day',
      tariff: electricityTariff,
    });
    const monthlyEnergy = calculateApplianceEnergy(modifiedAppliance, {
      period: 'month',
      tariff: electricityTariff,
    });

    // Calculate daily & monthly water
    const dailyWater = calculateApplianceWater(modifiedAppliance, {
      period: 'day',
      tariff: waterTariff,
    });
    const monthlyWater = calculateApplianceWater(modifiedAppliance, {
      period: 'month',
      tariff: waterTariff,
    });

    // Rule-based efficiency recommendations
    const recommendations = generateApplianceAuditRecommendations(
      modifiedAppliance,
      usageDetails,
      weatherContext
    );

    // Compute EcoScore (0-100) based on star rating, operating hours, and behavioral inputs
    let score = 70;
    const stars = Number(appliance.starRating || 3);
    score += (stars - 3) * 6; // +/- 12 points based on BEE stars

    const category = (appliance.category || '').toLowerCase();
    if (category === 'air_conditioner') {
      const setpoint = Number(usageDetails.setpointTemp ?? 22);
      if (setpoint >= 24) score += 12;
      else if (setpoint <= 19) score -= 14;
    } else if (category === 'washing_machine') {
      if (usageDetails.isColdWash) score += 10;
      if (usageDetails.isFullLoad) score += 8;
    } else if (category === 'desert_cooler') {
      if (usageDetails.hasVentilation) score += 12;
    }

    // Clamp score between 35 and 98
    score = Math.max(35, Math.min(98, Math.round(score)));

    let grade = 'A';
    if (score >= 88) grade = 'A+';
    else if (score >= 76) grade = 'A';
    else if (score >= 60) grade = 'B';
    else grade = 'C';

    // Projected potential monthly savings estimates
    const monthlySavedKwh = Number((monthlyEnergy.energyKwh * 0.22).toFixed(1));
    const monthlySavedWaterLiters = Number((monthlyWater.waterLiters * 0.25).toFixed(0));
    const monthlySavedRupees = Number(
      (monthlySavedKwh * electricityTariff + (monthlySavedWaterLiters / 1000) * waterTariff).toFixed(2)
    );

    const now = new Date();
    const auditRecord = {
      id: `audit_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      applianceId: appliance.id,
      applianceName: appliance.name,
      applianceCategory: appliance.category,
      applianceBrand: appliance.brand || 'Generic',
      status: 'completed',
      score,
      grade,
      energyDailyKwh: dailyEnergy.energyKwh,
      energyMonthlyKwh: monthlyEnergy.energyKwh,
      waterDailyLiters: dailyWater.waterLiters,
      waterMonthlyLiters: monthlyWater.waterLiters,
      electricityCostDaily: dailyEnergy.cost,
      electricityCostMonthly: monthlyEnergy.cost,
      waterCostDaily: dailyWater.cost,
      waterCostMonthly: monthlyWater.cost,
      totalCostMonthly: Number((monthlyEnergy.cost + monthlyWater.cost).toFixed(2)),
      potentialSavings: {
        savedKwhMonthly: monthlySavedKwh,
        savedWaterLitersMonthly: monthlySavedWaterLiters,
        savedRupeesMonthly: monthlySavedRupees,
        isEstimate: true,
      },
      recommendations,
      weatherContext: {
        available: weatherAvailable,
        cityName: weatherContext.cityName || 'Local',
        temperature: weatherContext.temperature,
        humidity: weatherContext.humidity,
        condition: weatherContext.condition,
        note: weatherNote,
      },
      createdAt: now.toISOString(),
      timestampFormatted: `${now.toLocaleDateString()} at ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
    };

    // Stage 4: COMPLETED
    await auditStorage.saveAuditRecord(auditRecord);
    updateState(AUDIT_LIFECYCLE.COMPLETED, { auditRecord });

    return auditRecord;
  } catch (err) {
    updateState(AUDIT_LIFECYCLE.FAILED, { error: err.message });
    throw err;
  }
}

export const runAudit = executeResourceAudit;

export default {
  AUDIT_LIFECYCLE,
  validateAuditInput,
  executeResourceAudit,
  runAudit: executeResourceAudit,
};
