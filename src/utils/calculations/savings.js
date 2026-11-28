/**
 * Savings & Conservation Utility for EcoWise
 *
 * Implements Bureau of Energy Efficiency (BEE) benchmark conservation formulas:
 * 1. AC Setpoint Optimization (24°C BEE standard vs 18°C-21°C sub-optimal)
 * 2. 5-Star Energy Label Hardware Upgrade ROI
 * 3. Laundry Cold-Wash savings
 * 4. Vampire / Phantom Standby load prevention
 * 5. Combined Household Resource Audits
 */

import { validateNumericInput, getPeriodDays } from './validation';
import { calculateElectricityCost, calculateAirConditionerEnergy, calculateApplianceEnergy } from './energy';
import { calculateWaterCost, calculateApplianceWater } from './water';

/**
 * AC Setpoint Temperature Optimization Savings
 * BEE Standard: Every 1°C increase saves approx 6% electricity consumption.
 *
 * @param {object} params
 * @param {number} params.powerWatts - Rated AC wattage
 * @param {number} params.operatingHours - Daily hours
 * @param {number} params.currentTemp - Sub-optimal current setpoint (e.g. 18°C)
 * @param {number} [params.recommendedTemp=24] - Optimized setpoint (default 24°C)
 * @param {number} [params.tariff=8.5] - Electricity tariff in ₹/kWh
 * @param {string} [params.period='month'] - 'day' | 'week' | 'month' | 'year'
 * @returns {{ currentKwh: number, optimizedKwh: number, savedKwh: number, savedCost: number, percentageSaved: number }}
 */
export function calculateACSetpointSavings({
  powerWatts = 1500,
  operatingHours = 8,
  currentTemp = 18,
  recommendedTemp = 24,
  tariff = 8.5,
  period = 'month',
} = {}) {
  const currentKwh = calculateAirConditionerEnergy({
    powerWatts,
    operatingHours,
    setpointTemp: currentTemp,
    period,
  });

  const optimizedKwh = calculateAirConditionerEnergy({
    powerWatts,
    operatingHours,
    setpointTemp: recommendedTemp,
    period,
  });

  const savedKwh = Number(Math.max(0, currentKwh - optimizedKwh).toFixed(2));
  const savedCost = calculateElectricityCost(savedKwh, tariff);
  const percentageSaved = currentKwh > 0 ? Number(((savedKwh / currentKwh) * 100).toFixed(1)) : 0;

  return {
    currentKwh,
    optimizedKwh,
    savedKwh,
    savedCost,
    percentageSaved,
  };
}

/**
 * Hardware Star Rating Upgrade Savings
 * Compares an older 1-Star or 2-Star appliance against a modern 5-Star BEE model.
 *
 * @param {object} params
 * @param {number} params.currentWatts - Power rating of current appliance
 * @param {number} params.fiveStarWatts - Power rating of 5-Star efficient equivalent
 * @param {number} params.operatingHours - Daily operating hours
 * @param {number} [params.tariff=8.5] - Electricity tariff in ₹/kWh
 * @param {string} [params.period='year'] - Projection period
 * @returns {{ currentKwh: number, upgradedKwh: number, savedKwh: number, savedRupees: number }}
 */
export function calculateStarUpgradeSavings({
  currentWatts,
  fiveStarWatts,
  operatingHours,
  tariff = 8.5,
  period = 'year',
}) {
  const curWatts = validateNumericInput(currentWatts, 'Current Appliance Power (W)', { allowZero: false });
  const effWatts = validateNumericInput(fiveStarWatts, '5-Star Appliance Power (W)', { allowZero: false });
  const hours = validateNumericInput(operatingHours, 'Daily Hours', { allowZero: true, max: 24 });
  const multiplier = getPeriodDays(period);

  const currentDailyKwh = (curWatts * hours) / 1000;
  const upgradedDailyKwh = (effWatts * hours) / 1000;

  const currentKwh = Number((currentDailyKwh * multiplier).toFixed(2));
  const upgradedKwh = Number((upgradedDailyKwh * multiplier).toFixed(2));
  const savedKwh = Number(Math.max(0, currentKwh - upgradedKwh).toFixed(2));
  const savedRupees = calculateElectricityCost(savedKwh, tariff);

  return {
    currentKwh,
    upgradedKwh,
    savedKwh,
    savedRupees,
  };
}

/**
 * Laundry Cold Wash vs Heated Cycle Savings
 * Cold water wash eliminates heating element load (saving ~1.4 kWh per load).
 *
 * @param {object} params
 * @param {number} [params.cyclesPerMonth=20] - Number of wash loads per month
 * @param {number} [params.tariff=8.5] - Electricity tariff in ₹/kWh
 * @returns {{ savedKwh: number, savedRupees: number }}
 */
export function calculateColdWashSavings({ cyclesPerMonth = 20, tariff = 8.5 } = {}) {
  const cycles = validateNumericInput(cyclesPerMonth, 'Cycles per Month', { allowZero: true });
  // 1.4 kWh saved per heated wash cycle avoided
  const savedKwh = Number((cycles * 1.4).toFixed(2));
  const savedRupees = calculateElectricityCost(savedKwh, tariff);

  return {
    savedKwh,
    savedRupees,
  };
}

/**
 * Standby / Vampire Load Elimination Savings
 * Standard households waste 5-10% of their monthly bill on phantom standby power.
 *
 * @param {number} totalMonthlyBill - Total monthly electricity bill in Rupees
 * @param {number} [vampirePercentage=0.07] - Estimated standby drain (5% to 10%)
 * @returns {{ estimatedVampireDrainCost: number, annualPotentialSavings: number }}
 */
export function calculateStandbySavings(totalMonthlyBill, vampirePercentage = 0.07) {
  const bill = validateNumericInput(totalMonthlyBill, 'Monthly Bill (₹)', { allowZero: true });
  const pct = validateNumericInput(vampirePercentage, 'Vampire Fraction', { allowZero: true, max: 1.0 });

  const monthlyDrain = bill * pct;
  const annualSavings = monthlyDrain * 12;

  return {
    estimatedVampireDrainCost: Number(monthlyDrain.toFixed(2)),
    annualPotentialSavings: Number(annualSavings.toFixed(2)),
  };
}

/**
 * Total Combined Resource Summary for Fleet
 * Aggregates all connected active appliances across Energy & Water.
 *
 * @param {Array<object>} appliances - List of appliance objects
 * @param {object} settings - { electricityTariff: number, waterTariff: number }
 * @param {string} [period='day'] - 'day' | 'week' | 'month' | 'year'
 * @returns {{ totalKwh: number, totalElectricityCost: number, totalWaterLiters: number, totalWaterCost: number, totalCombinedCost: number, activeAppliancesCount: number }}
 */
export function calculateFleetResourceTotals(appliances = [], settings = {}, period = 'day') {
  if (!Array.isArray(appliances) || appliances.length === 0) {
    return {
      totalKwh: 0,
      totalElectricityCost: 0,
      totalWaterLiters: 0,
      totalWaterCost: 0,
      totalCombinedCost: 0,
      activeAppliancesCount: 0,
      calculableEnergyCount: 0,
      calculableWaterCount: 0,
      incompleteAppliancesCount: 0,
      hasCalculableEnergy: false,
      hasCalculableWater: false,
    };
  }

  const electricityTariff = settings.electricityTariff || 8.5;
  const waterTariff = settings.waterTariff || 25.0;

  let totalKwh = 0;
  let totalWaterLiters = 0;
  let activeCount = 0;
  let calculableEnergyCount = 0;
  let calculableWaterCount = 0;
  let incompleteCount = 0;

  for (const app of appliances) {
    if (app.isActive) {
      activeCount++;
      const appEnergy = calculateApplianceEnergy(app, { period, tariff: electricityTariff });
      const appWater = calculateApplianceWater(app, { period, tariff: waterTariff });
      let isIncomplete = false;

      if (appEnergy.available) {
        totalKwh += appEnergy.energyKwh;
        calculableEnergyCount++;
      } else {
        isIncomplete = true;
      }

      if (appWater.isWaterAppliance) {
        if (appWater.available) {
          totalWaterLiters += appWater.waterLiters;
          calculableWaterCount++;
        } else {
          isIncomplete = true;
        }
      }

      if (isIncomplete) {
        incompleteCount++;
      }
    }
  }

  const totalElectricityCost = calculateElectricityCost(totalKwh, electricityTariff);
  const totalWaterCost = calculateWaterCost(totalWaterLiters, waterTariff);
  const totalCombinedCost = Number((totalElectricityCost + totalWaterCost).toFixed(2));

  return {
    totalKwh: Number(totalKwh.toFixed(2)),
    totalElectricityCost,
    totalWaterLiters: Number(totalWaterLiters.toFixed(2)),
    totalWaterCost,
    totalCombinedCost,
    activeAppliancesCount: activeCount,
    calculableEnergyCount,
    calculableWaterCount,
    incompleteAppliancesCount: incompleteCount,
    hasCalculableEnergy: calculableEnergyCount > 0,
    hasCalculableWater: calculableWaterCount > 0,
  };
}

/**
 * Aggregates estimated fleet-wide savings potential based ONLY on actual appliances.
 */
export function calculateFleetSavings(appliances = [], settings = {}) {
  if (!Array.isArray(appliances) || appliances.length === 0) {
    return {
      monthlyExpenditure: 0,
      totalPotentialSavingsRupees: 0,
      annualProjectedSavingsRupees: 0,
      hasCalculableSavings: false,
      setpointSavings: { savedCost: 0 },
      coldWash: { savedRupees: 0 },
      standby: { estimatedVampireDrainCost: 0 },
    };
  }

  const hasAC = appliances.some((a) => (a.category || '').toLowerCase() === 'air_conditioner' && a.isActive);
  const hasWasher = appliances.some((a) => (a.category || '').toLowerCase() === 'washing_machine' && a.isActive);

  const monthlyTotals = calculateFleetResourceTotals(appliances, settings, 'month');

  const setpointSavings = hasAC
    ? calculateACSetpointSavings({
        tariff: settings.electricityTariff,
        period: 'month',
      })
    : { savedCost: 0, savedKwh: 0 };

  const coldWash = hasWasher
    ? calculateColdWashSavings({
        tariff: settings.electricityTariff,
      })
    : { savedRupees: 0, savedKwh: 0 };

  const standby = monthlyTotals.totalElectricityCost > 0
    ? calculateStandbySavings(monthlyTotals.totalElectricityCost)
    : { estimatedVampireDrainCost: 0, wastedKwh: 0 };

  const totalPotentialSavingsRupees = Math.round(
    (setpointSavings.savedCost || 0) + (coldWash.savedRupees || 0) + (standby.estimatedVampireDrainCost || 0)
  );

  return {
    monthlyExpenditure: monthlyTotals.totalCombinedCost,
    totalPotentialSavingsRupees,
    hasCalculableSavings: totalPotentialSavingsRupees > 0,
    setpointSavings,
    coldWash,
    standby,
  };
}
