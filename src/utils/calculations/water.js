/**
 * Water Calculation Engine for EcoWise
 *
 * Implements physics and engineering formulas for all water-consuming appliances:
 * - Washing Machines (Per-cycle volume x wash loads)
 * - Desert Air Coolers (Evaporative hourly consumption x operating hours)
 * - Dishwashers (Per-cycle water consumption)
 * - RO Water Purifiers (Drinking output + recovery-to-reject drain ratio)
 * - Universal Water Dispatcher with daily, weekly, monthly and annual projections.
 */

import { validateNumericInput, getPeriodDays } from './validation';

/**
 * Basic Water Consumption Formula
 * Water Consumption (Liters) = Water per unit × Usage Count
 *
 * @param {number} waterPerUnit - Water volume in Liters per cycle or per hour
 * @param {number} usageCount - Number of cycles or operating hours
 * @param {string} period - 'day' | 'week' | 'month' | 'year'
 * @returns {number} Water volume in Liters (rounded to 2 decimal places)
 */
export function calculateBasicWater(waterPerUnit, usageCount, period = 'day') {
  const volume = validateNumericInput(waterPerUnit, 'Water per Unit (Liters)', { allowZero: true });
  const count = validateNumericInput(usageCount, 'Usage Count', { allowZero: true });
  const periodMultiplier = getPeriodDays(period);

  if (volume === 0 || count === 0) {
    return 0;
  }

  const dailyVolume = volume * count;
  return Number((dailyVolume * periodMultiplier).toFixed(2));
}

/**
 * Water Cost Formula
 * Municipal and private tankers bill in Rupees per 1,000 Liters (kL).
 * Cost (₹) = (Water in Liters / 1000) × Water Tariff (₹/kL)
 *
 * @param {number} waterLiters - Water consumed in Liters
 * @param {number} tariffPerKL - Water tariff rate in ₹ per 1,000 Liters
 * @returns {number} Cost in Rupees (rounded to 2 decimal places)
 */
export function calculateWaterCost(waterLiters, tariffPerKL = 25.0) {
  const liters = validateNumericInput(waterLiters, 'Water Volume (Liters)', { allowZero: true });
  const tariff = validateNumericInput(tariffPerKL, 'Water Tariff Rate (₹/kL)', { allowZero: true });

  if (liters === 0 || tariff === 0) {
    return 0;
  }

  const cost = (liters / 1000) * tariff;
  return Number(cost.toFixed(2));
}

/**
 * Washing Machine Water Calculation
 * Front-load machines typically consume 40-55 Liters per cycle.
 * Top-load machines consume 60-90 Liters per cycle.
 *
 * @param {object} params
 * @param {number} [params.waterPerCycle=55] - Water volume in Liters per wash cycle
 * @param {number} [params.cyclesPerDay=1] - Wash cycles per day
 * @param {string} [params.period='day'] - 'day' | 'week' | 'month' | 'year'
 * @returns {number} Water volume in Liters
 */
export function calculateWashingMachineWater({
  waterPerCycle = 55,
  cyclesPerDay = 1,
  period = 'day',
} = {}) {
  return calculateBasicWater(waterPerCycle, cyclesPerDay, period);
}

/**
 * Desert Air Cooler Evaporative Water Calculation
 * Evaporation rate depends on ambient humidity and fan airflow.
 * Average consumption: 6 to 12 Liters per hour.
 *
 * @param {object} params
 * @param {number} [params.waterPerHour=8] - Evaporative water rate in Liters per hour
 * @param {number} [params.operatingHours=6] - Daily operating hours
 * @param {string} [params.period='day'] - 'day' | 'week' | 'month' | 'year'
 * @returns {number} Water volume in Liters
 */
export function calculateDesertCoolerWater({
  waterPerHour = 8,
  operatingHours = 6,
  period = 'day',
} = {}) {
  const rate = validateNumericInput(waterPerHour, 'Cooler Water Rate (L/h)', {
    allowZero: true,
    max: 30,
  });
  const hours = validateNumericInput(operatingHours, 'Cooler Operating Hours', {
    allowZero: true,
    max: 24,
  });
  return calculateBasicWater(rate, hours, period);
}

/**
 * Dishwasher Water Calculation
 * Modern 5-star dishwashers consume 9 to 14 Liters per cycle.
 *
 * @param {object} params
 * @param {number} [params.waterPerCycle=12] - Water in Liters per cycle
 * @param {number} [params.cyclesPerDay=1] - Cycles per day
 * @param {string} [params.period='day'] - 'day' | 'week' | 'month' | 'year'
 * @returns {number} Water in Liters
 */
export function calculateDishwasherWater({
  waterPerCycle = 12,
  cyclesPerDay = 1,
  period = 'day',
} = {}) {
  return calculateBasicWater(waterPerCycle, cyclesPerDay, period);
}

/**
 * Reverse Osmosis (RO) Water Purifier Calculation
 * Standard residential RO membrane recovery is 25% (3 Liters rejected for every 1 Liter purified).
 *
 * @param {object} params
 * @param {number} [params.drinkingLitersPerDay=12] - Clean drinking water produced per day
 * @param {number} [params.recoveryRate=0.25] - Recovery fraction (0.25 to 0.40)
 * @param {string} [params.period='day'] - 'day' | 'week' | 'month' | 'year'
 * @returns {{ purifiedLiters: number, rejectedLiters: number, totalWaterFeedLiters: number }}
 */
export function calculateROWaterPurifier({
  drinkingLitersPerDay = 12,
  recoveryRate = 0.25,
  period = 'day',
} = {}) {
  const drinking = validateNumericInput(drinkingLitersPerDay, 'Drinking Water (L/day)', {
    allowZero: true,
    max: 200,
  });
  const recovery = validateNumericInput(recoveryRate, 'RO Membrane Recovery Rate', {
    allowZero: false,
    max: 1.0,
  });
  const periodMultiplier = getPeriodDays(period);

  if (drinking === 0) {
    return {
      purifiedLiters: 0,
      rejectedLiters: 0,
      totalWaterFeedLiters: 0,
    };
  }

  const totalFeedDaily = drinking / recovery;
  const rejectedDaily = totalFeedDaily - drinking;

  return {
    purifiedLiters: Number((drinking * periodMultiplier).toFixed(2)),
    rejectedLiters: Number((rejectedDaily * periodMultiplier).toFixed(2)),
    totalWaterFeedLiters: Number((totalFeedDaily * periodMultiplier).toFixed(2)),
  };
}

/**
 * Universal Appliance Water Dispatcher
 * Automatically selects calculation logic based on category and properties.
 *
 * @param {object} appliance
 * @param {object} [options]
 * @param {string} [options.period='day'] - 'day' | 'week' | 'month' | 'year'
 * @param {number} [options.tariff] - Water tariff in ₹ per 1,000 Liters
 * @returns {{ waterLiters: number, cost: number, period: string, isWaterAppliance: boolean }}
 */
export function calculateApplianceWater(appliance, options = {}) {
  if (!appliance || typeof appliance !== 'object') {
    throw new Error('[CalculationEngine] Appliance object is required.');
  }

  const period = options.period || 'day';
  const tariff = options.tariff !== undefined ? options.tariff : 25.0;
  const category = (appliance.category || '').toLowerCase();
  const waterParam =
    appliance.waterConsumption !== undefined && appliance.waterConsumption !== null && appliance.waterConsumption !== ''
      ? Number(appliance.waterConsumption)
      : appliance.waterLiters !== undefined && appliance.waterLiters !== null && appliance.waterLiters !== ''
      ? Number(appliance.waterLiters)
      : appliance.waterPerCycle !== undefined && appliance.waterPerCycle !== null && appliance.waterPerCycle !== ''
      ? Number(appliance.waterPerCycle)
      : null;

  const hours = appliance.operatingHours ?? appliance.dailyUsageHours ?? appliance.dailyOperatingHours ?? null;
  const source = appliance.dataConfidence || 'USER_ENTERED';

  // Non-water appliances
  const waterCategories = [
    'washing_machine',
    'desert_cooler',
    'dishwasher',
    'water_purifier',
    'ro_purifier',
  ];

  const isWaterAppliance = waterCategories.includes(category) || (waterParam !== null && waterParam > 0);

  if (!isWaterAppliance || appliance.isActive === false) {
    return {
      available: true,
      waterLiters: 0,
      cost: 0,
      period,
      isWaterAppliance: false,
      isEstimated: true,
      formulaUsed: 'Non-water consuming appliance',
      missingInputs: [],
      source,
    };
  }

  let waterLiters = 0;
  let formulaUsed = 'Basic Water Consumption Formula';
  let available = true;
  const missingInputs = [];

  switch (category) {
    case 'washing_machine': {
      const cyclesPerWeek = appliance.cyclesPerWeek ?? null;
      const cyclesPerDay = cyclesPerWeek !== null ? cyclesPerWeek / 7 : (hours !== null && hours > 0 ? hours : null);

      if (waterParam !== null && waterParam > 0 && cyclesPerDay !== null) {
        waterLiters = calculateWashingMachineWater({
          waterPerCycle: waterParam,
          cyclesPerDay,
          period,
        });
        formulaUsed = `Washing Machine Water (${waterParam} L/cycle × cycles)`;
      } else {
        available = false;
        if (!waterParam) missingInputs.push('Water per Cycle (Liters)');
        if (cyclesPerDay === null) missingInputs.push('Wash Cycles per Week/Day');
        formulaUsed = 'Unavailable: Water per cycle and cycles required';
      }
      break;
    }

    case 'desert_cooler': {
      const waterPerHour =
        appliance.waterLitersPerHour !== undefined && appliance.waterLitersPerHour !== null && appliance.waterLitersPerHour !== ''
          ? Number(appliance.waterLitersPerHour)
          : waterParam;

      if (waterPerHour !== null && waterPerHour > 0 && hours !== null && hours > 0) {
        waterLiters = calculateDesertCoolerWater({
          waterPerHour,
          operatingHours: hours,
          period,
        });
        formulaUsed = `Evaporative Rate (${waterPerHour} L/hour × ${hours} hours)`;
      } else {
        available = false;
        if (!waterPerHour) missingInputs.push('Water Consumption per Hour (L/hr)');
        if (!hours) missingInputs.push('Daily Operating Hours');
        formulaUsed = 'Unavailable: Evaporative water rate (L/hr) and operating hours required';
      }
      break;
    }

    case 'dishwasher': {
      if (waterParam !== null && waterParam > 0) {
        waterLiters = calculateDishwasherWater({
          waterPerCycle: waterParam,
          cyclesPerDay: hours !== null && hours > 0 ? hours : 1,
          period,
        });
        formulaUsed = `Dishwasher Water (${waterParam} L/cycle)`;
      } else {
        available = false;
        missingInputs.push('Water per Cycle (Liters)');
        formulaUsed = 'Unavailable: Water per cycle required';
      }
      break;
    }

    default: {
      if (waterParam !== null && waterParam > 0 && hours !== null && hours > 0) {
        waterLiters = calculateBasicWater(waterParam, hours, period);
      } else {
        available = false;
        missingInputs.push('Water volume and usage required');
        formulaUsed = 'Unavailable: Water volume and usage required';
      }
      break;
    }
  }

  const cost = available ? calculateWaterCost(waterLiters, tariff) : 0;

  return {
    available,
    waterLiters: available ? waterLiters : 0,
    cost,
    period,
    isWaterAppliance: true,
    isEstimated: true,
    formulaUsed,
    missingInputs,
    source,
  };
}

// Convenience Aliases
export const calculateDailyWater = (waterPerUnit, count) => calculateBasicWater(waterPerUnit, count, 'day');
