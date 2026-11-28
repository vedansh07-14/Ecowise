/**
 * Energy Calculation Engine for EcoWise
 *
 * Implements physics and engineering formulas for all home appliance categories:
 * - Refrigerators (Annual kWh label & compressor duty-cycle modeling)
 * - Air Conditioners (BEE ISEER, Inverter modulation, setpoint delta)
 * - Washing Machines (Cycle-based mechanics & water heating elements)
 * - Desert Air Coolers (Fan + submersible pump load)
 * - Universal Home Appliances (Wattage x Hours / 1000)
 */

import { validateNumericInput, getPeriodDays } from './validation';

/**
 * Standard Electricity Energy Formula
 * Energy (kWh) = Power (W) × Operating Hours / 1000
 *
 * @param {number} powerWatts - Appliance power rating in Watts
 * @param {number} operatingHours - Daily operating hours (0 to 24)
 * @param {string} period - 'day' | 'week' | 'month' | 'year'
 * @returns {number} Energy in kWh (rounded to 4 decimal places)
 */
export function calculateBasicEnergy(powerWatts, operatingHours, period = 'day') {
  const watts = validateNumericInput(powerWatts, 'Power Rating (Watts)', { allowZero: true });
  const hours = validateNumericInput(operatingHours, 'Operating Hours', { allowZero: true, max: 24 });
  const periodMultiplier = getPeriodDays(period);

  if (watts === 0 || hours === 0) {
    return 0;
  }

  const dailyKWh = (watts * hours) / 1000;
  const totalKWh = dailyKWh * periodMultiplier;
  return Number(totalKWh.toFixed(4));
}

/**
 * Electricity Cost Formula
 * Cost (₹) = Energy (kWh) × Electricity Tariff (₹/kWh)
 *
 * @param {number} energyKWh - Energy consumed in kWh
 * @param {number} tariffRate - Electricity tariff in ₹ per kWh
 * @returns {number} Cost in Rupees (rounded to 2 decimal places)
 */
export function calculateElectricityCost(energyKWh, tariffRate = 8.5) {
  const kwh = validateNumericInput(energyKWh, 'Energy (kWh)', { allowZero: true });
  const tariff = validateNumericInput(tariffRate, 'Electricity Tariff Rate', { allowZero: true });

  if (kwh === 0 || tariff === 0) {
    return 0;
  }

  const cost = kwh * tariff;
  return Number(cost.toFixed(2));
}

/**
 * Refrigerator Energy Calculation
 * Supports:
 * 1. Annual kWh from BEE Star Label (e.g., 210 kWh/year -> 0.575 kWh/day)
 * 2. Compressor Duty Cycle method (compressor cycles on ~40-50% of the time 24/7)
 *
 * @param {object} params
 * @param {number} [params.annualKwh] - BEE certified annual consumption in kWh
 * @param {number} [params.powerWatts] - Compressor rated power in Watts (default ~150W)
 * @param {number} [params.operatingHours=24] - Operating hours per day (typically 24)
 * @param {number} [params.dutyCycle=0.45] - Compressor active runtime fraction (0.3 to 0.6)
 * @param {string} [params.period='day'] - 'day' | 'week' | 'month' | 'year'
 * @returns {number} Energy in kWh
 */
export function calculateRefrigeratorEnergy({
  annualKwh = null,
  powerWatts = 150,
  operatingHours = 24,
  dutyCycle = 0.45,
  period = 'day',
} = {}) {
  const periodMultiplier = getPeriodDays(period);

  // If annual BEE rating is provided, use certified daily average
  if (annualKwh !== null && annualKwh !== undefined && annualKwh !== '') {
    const certifiedAnnual = validateNumericInput(annualKwh, 'Refrigerator Annual kWh', {
      allowZero: false,
    });
    const dailyKWh = certifiedAnnual / 365;
    return Number((dailyKWh * periodMultiplier).toFixed(4));
  }

  // Otherwise calculate from compressor duty cycle
  const watts = validateNumericInput(powerWatts, 'Refrigerator Power Rating (Watts)', {
    allowZero: true,
  });
  const hours = validateNumericInput(operatingHours, 'Refrigerator Operating Hours', {
    allowZero: true,
    max: 24,
  });
  const cycle = validateNumericInput(dutyCycle, 'Compressor Duty Cycle', {
    allowZero: true,
    max: 1.0,
  });

  const dailyKWh = (watts * hours * cycle) / 1000;
  return Number((dailyKWh * periodMultiplier).toFixed(4));
}

/**
 * Air Conditioner Energy Calculation
 * Supports:
 * - Rated power in Watts (e.g. 1450W for 1.5 ton 3-star, 1050W for 5-star inverter)
 * - Inverter modulation factor (Inverter ACs average ~65% power after reaching setpoint)
 * - Thermostat setpoint efficiency (BEE baseline is 24°C; each 1°C lower adds ~6% load)
 *
 * @param {object} params
 * @param {number} params.powerWatts - Rated maximum input power in Watts
 * @param {number} params.operatingHours - Operating hours per day
 * @param {boolean} [params.isInverter=true] - Whether the AC is an inverter model
 * @param {number} [params.setpointTemp=24] - User cooling setpoint in Celsius
 * @param {string} [params.period='day'] - 'day' | 'week' | 'month' | 'year'
 * @returns {number} Energy in kWh
 */
export function calculateAirConditionerEnergy({
  powerWatts = 1400,
  operatingHours = 6,
  isInverter = true,
  setpointTemp = 24,
  period = 'day',
} = {}) {
  const watts = validateNumericInput(powerWatts, 'Air Conditioner Power Rating (Watts)', {
    allowZero: true,
  });
  const hours = validateNumericInput(operatingHours, 'Air Conditioner Operating Hours', {
    allowZero: true,
    max: 24,
  });
  const temp = validateNumericInput(setpointTemp, 'Thermostat Setpoint Temperature (°C)', {
    allowZero: false,
    max: 32,
  });
  const periodMultiplier = getPeriodDays(period);

  if (watts === 0 || hours === 0) {
    return 0;
  }

  // Inverter factor: Inverter AC modulates down once room cools; non-inverter cycles at full load
  const inverterModulation = isInverter ? 0.65 : 0.88;

  // Temperature setpoint multiplier (BEE India baseline: 24°C)
  // Each degree colder than 24°C increases compressor workload by 6%
  const tempDelta = 24 - temp;
  const tempMultiplier = 1 + (tempDelta * 0.06);
  const effectiveMultiplier = Math.max(0.6, tempMultiplier); // Guard lower boundary

  const effectiveWatts = watts * inverterModulation * effectiveMultiplier;
  const dailyKWh = (effectiveWatts * hours) / 1000;
  return Number((dailyKWh * periodMultiplier).toFixed(4));
}

/**
 * Washing Machine Energy Calculation
 * Calculates energy per cycle multiplied by number of cycles.
 * Supports mechanical motor power + internal water heating coil (~1.5 kWh/cycle if heated).
 *
 * @param {object} params
 * @param {number} [params.powerWatts=450] - Motor power in Watts
 * @param {number} [params.cyclesPerDay=1] - Number of wash cycles run per day
 * @param {number} [params.cycleDurationHours=1.0] - Duration of single cycle in hours
 * @param {boolean} [params.isWaterHeated=false] - If heating element (40°C - 60°C) is active
 * @param {string} [params.period='day'] - 'day' | 'week' | 'month' | 'year'
 * @returns {number} Energy in kWh
 */
export function calculateWashingMachineEnergy({
  powerWatts = 450,
  cyclesPerDay = 1,
  cycleDurationHours = 1.0,
  isWaterHeated = false,
  period = 'day',
} = {}) {
  const motorWatts = validateNumericInput(powerWatts, 'Washing Machine Motor Power (Watts)', {
    allowZero: true,
  });
  const cycles = validateNumericInput(cyclesPerDay, 'Cycles per Day', { allowZero: true, max: 20 });
  const duration = validateNumericInput(cycleDurationHours, 'Cycle Duration (Hours)', {
    allowZero: true,
    max: 6,
  });
  const periodMultiplier = getPeriodDays(period);

  if (cycles === 0 || (motorWatts === 0 && !isWaterHeated)) {
    return 0;
  }

  // Motor energy per cycle
  const motorKWhPerCycle = (motorWatts * duration) / 1000;
  // Water heating element consumes approx 1.4 kWh when active
  const heaterKWhPerCycle = isWaterHeated ? 1.4 : 0;
  const totalKWhPerCycle = motorKWhPerCycle + heaterKWhPerCycle;

  const dailyKWh = totalKWhPerCycle * cycles;
  return Number((dailyKWh * periodMultiplier).toFixed(4));
}

/**
 * Desert Air Cooler Energy Calculation
 * Power includes the axial fan motor (120W-200W) + water circulation pump (18W-30W).
 *
 * @param {object} params
 * @param {number} [params.powerWatts=190] - Total cooler power in Watts
 * @param {number} [params.operatingHours=6] - Hours of operation per day
 * @param {string} [params.period='day'] - 'day' | 'week' | 'month' | 'year'
 * @returns {number} Energy in kWh
 */
export function calculateDesertCoolerEnergy({
  powerWatts = 190,
  operatingHours = 6,
  period = 'day',
} = {}) {
  return calculateBasicEnergy(powerWatts, operatingHours, period);
}

/**
 * Universal Appliance Dispatcher
 * Calculates energy for any appliance object by checking category or generic attributes.
 *
 * @param {object} appliance - The appliance object
 * @param {object} [options]
 * @param {string} [options.period='day'] - 'day' | 'week' | 'month' | 'year'
 * @param {number} [options.tariff] - Optional electricity tariff to compute cost
 * @returns {{ energyKwh: number, cost: number, period: string, formulaUsed: string }}
 */
export function calculateApplianceEnergy(appliance, options = {}) {
  if (!appliance || typeof appliance !== 'object') {
    throw new Error('[CalculationEngine] Appliance object is required.');
  }

  const period = options.period || 'day';
  const tariff = options.tariff !== undefined ? options.tariff : 8.5;
  const category = (appliance.category || '').toLowerCase();
  const watts = appliance.powerRating ?? appliance.watts ?? null;
  const hours = appliance.operatingHours ?? appliance.dailyUsageHours ?? appliance.dailyOperatingHours ?? null;
  const source = appliance.dataConfidence || (appliance.powerRatingSource === 'manufacturer_catalogue' ? 'MANUFACTURER_SPECIFICATION' : 'USER_ENTERED');

  // If appliance is switched off
  if (appliance.isActive === false) {
    return {
      available: true,
      energyKwh: 0,
      cost: 0,
      period,
      formulaUsed: 'Inactive / Powered Off',
      isEstimated: true,
      source: 'USER_ENTERED',
      missingInputs: [],
    };
  }

  let energyKwh = 0;
  let formulaUsed = 'Standard Energy Formula (W × h / 1000)';
  let available = true;
  const missingInputs = [];

  switch (category) {
    case 'refrigerator': {
      const annualKwh = appliance.annualKwh ?? appliance.annualEnergyConsumption ?? null;
      if (annualKwh !== null && annualKwh > 0) {
        energyKwh = calculateRefrigeratorEnergy({
          annualKwh,
          period,
        });
        formulaUsed = `BEE Star Label Rating (${annualKwh} kWh/year ÷ 365 days)`;
      } else if (watts !== null && watts > 0) {
        const dutyCycle = appliance.estimatedDutyCycle || 0.45;
        energyKwh = calculateRefrigeratorEnergy({
          powerWatts: watts,
          operatingHours: hours || 24,
          dutyCycle,
          period,
        });
        formulaUsed = `Disclosed Duty-Cycle Estimate (${Math.round(dutyCycle * 100)}% active runtime over 24h)`;
      } else {
        available = false;
        missingInputs.push('Annual Energy (kWh/year) or Rated Power (Watts)');
        formulaUsed = 'Unavailable: Annual consumption or power rating required';
      }
      break;
    }

    case 'air_conditioner': {
      if (watts !== null && watts > 0 && hours !== null && hours > 0) {
        const isInverter = appliance.isInverter !== undefined ? appliance.isInverter : (appliance.model?.toLowerCase().includes('inverter') ?? true);
        energyKwh = calculateAirConditionerEnergy({
          powerWatts: watts,
          operatingHours: hours,
          isInverter,
          period,
        });
        formulaUsed = isInverter
          ? 'Inverter AC Modulation Formula (Watts × 0.65 × hours / 1000)'
          : 'Standard AC Formula (Watts × hours / 1000)';
      } else {
        available = false;
        if (!watts) missingInputs.push('Rated Power (Watts)');
        if (!hours) missingInputs.push('Daily Operating Hours');
        formulaUsed = 'Unavailable: Power rating and operating hours required';
      }
      break;
    }

    case 'washing_machine': {
      const kwhPerCycle = appliance.kwhPerCycle ?? null;
      const cyclesPerWeek = appliance.cyclesPerWeek ?? null;
      const cyclesPerDay = cyclesPerWeek !== null ? cyclesPerWeek / 7 : (hours !== null && hours > 0 ? hours : null);

      if (kwhPerCycle !== null && kwhPerCycle > 0 && cyclesPerDay !== null) {
        const periodDays = getPeriodDays(period);
        energyKwh = Number((kwhPerCycle * cyclesPerDay * periodDays).toFixed(4));
        formulaUsed = `Cycle Load Formula (${kwhPerCycle} kWh/cycle × cycles)`;
      } else if (watts !== null && watts > 0 && cyclesPerDay !== null) {
        const duration = appliance.cycleDurationHours || 1.0;
        energyKwh = calculateWashingMachineEnergy({
          powerWatts: watts,
          cyclesPerDay,
          cycleDurationHours: duration,
          period,
        });
        formulaUsed = `Cycle Estimate from Power (${watts}W × ${duration}h × cycles / 1000)`;
      } else {
        available = false;
        if (!kwhPerCycle && !watts) missingInputs.push('kWh per Cycle or Power Rating');
        if (cyclesPerDay === null) missingInputs.push('Wash Cycles per Week/Day');
        formulaUsed = 'Unavailable: Cycle consumption and frequency required';
      }
      break;
    }

    case 'desert_cooler': {
      if (watts !== null && watts > 0 && hours !== null && hours > 0) {
        energyKwh = calculateDesertCoolerEnergy({
          powerWatts: watts,
          operatingHours: hours,
          period,
        });
        formulaUsed = 'Desert Cooler Fan + Pump Load (Power × hours / 1000)';
      } else {
        available = false;
        if (!watts) missingInputs.push('Rated Power (Watts)');
        if (!hours) missingInputs.push('Daily Operating Hours');
        formulaUsed = 'Unavailable: Power rating and operating hours required';
      }
      break;
    }

    default: {
      if (watts !== null && watts > 0 && hours !== null && hours > 0) {
        energyKwh = calculateBasicEnergy(watts, hours, period);
      } else {
        available = false;
        if (!watts) missingInputs.push('Power Rating (Watts)');
        if (!hours) missingInputs.push('Operating Hours');
        formulaUsed = 'Unavailable: Power rating and operating hours required';
      }
      break;
    }
  }

  const cost = available ? calculateElectricityCost(energyKwh, tariff) : 0;

  return {
    available,
    energyKwh: available ? energyKwh : 0,
    cost,
    period,
    formulaUsed,
    missingInputs,
    isEstimated: true,
    source,
  };
}

// Convenience Aliases
export const calculateDailyEnergy = (watts, hours) => calculateBasicEnergy(watts, hours, 'day');
export const calculateEnergyCost = calculateElectricityCost;
