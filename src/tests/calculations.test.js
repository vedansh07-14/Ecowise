/**
 * Phase 5 Unit Tests: Energy & Water Calculation Engine
 */

import {
  validateNumericInput,
  getPeriodDays,
  safeValidateNumericInput,
  calculateBasicEnergy,
  calculateElectricityCost,
  calculateRefrigeratorEnergy,
  calculateAirConditionerEnergy,
  calculateWashingMachineEnergy,
  calculateDesertCoolerEnergy,
  calculateApplianceEnergy,
  calculateBasicWater,
  calculateWaterCost,
  calculateWashingMachineWater,
  calculateDesertCoolerWater,
  calculateDishwasherWater,
  calculateROWaterPurifier,
  calculateApplianceWater,
  calculateACSetpointSavings,
  calculateStarUpgradeSavings,
  calculateColdWashSavings,
  calculateStandbySavings,
  calculateFleetResourceTotals,
} from '../utils/calculations';

describe('Phase 5: Energy & Water Calculation Engine', () => {
  // 1. Validation & Edge Cases
  describe('1. Input Validation & Edge Case Guardrails', () => {
    it('accepts valid numbers, decimals, and clean stringified numbers', () => {
      expect(validateNumericInput(100, 'Power')).toBe(100);
      expect(validateNumericInput(5.5, 'Hours')).toBe(5.5);
      expect(validateNumericInput('8.50', 'Tariff')).toBe(8.5);
      expect(validateNumericInput(0, 'Zero Watts', { allowZero: true })).toBe(0);
    });

    it('rejects negative values with descriptive Error without silent coercion', () => {
      expect(() => validateNumericInput(-10, 'Watts')).toThrow(
        '[CalculationEngine] Watts cannot be negative. Received: -10'
      );
      expect(() => calculateBasicEnergy(-500, 5)).toThrow('cannot be negative');
      expect(() => calculateBasicEnergy(500, -2)).toThrow('cannot be negative');
      expect(() => calculateElectricityCost(-10, 8.5)).toThrow('cannot be negative');
      expect(() => calculateBasicWater(-20, 2)).toThrow('cannot be negative');
    });

    it('rejects empty, null, and undefined inputs', () => {
      expect(() => validateNumericInput(null, 'Param')).toThrow('cannot be empty');
      expect(() => validateNumericInput(undefined, 'Param')).toThrow('cannot be empty');
      expect(() => validateNumericInput('', 'Param')).toThrow('cannot be empty');
      expect(() => validateNumericInput('   ', 'Param')).toThrow('cannot be empty');
    });

    it('rejects non-numeric strings and NaN values', () => {
      expect(() => validateNumericInput('invalid_abc', 'Power')).toThrow('must be a valid numeric number');
      expect(() => validateNumericInput(NaN, 'Power')).toThrow('must be a valid numeric number');
      expect(() => validateNumericInput(Infinity, 'Power')).toThrow('must be a valid numeric number');
    });

    it('enforces maximum realistic boundaries when specified', () => {
      expect(() => validateNumericInput(25, 'Operating Hours', { max: 24 })).toThrow(
        'exceeds realistic maximum boundary of 24'
      );
    });

    it('correctly maps time periods to day multipliers', () => {
      expect(getPeriodDays('day')).toBe(1);
      expect(getPeriodDays('daily')).toBe(1);
      expect(getPeriodDays('week')).toBe(7);
      expect(getPeriodDays('weekly')).toBe(7);
      expect(getPeriodDays('month')).toBe(30);
      expect(getPeriodDays('monthly')).toBe(30);
      expect(getPeriodDays('year')).toBe(365);
      expect(getPeriodDays('annual')).toBe(365);
      expect(() => getPeriodDays('invalid_period')).toThrow('Invalid calculation period');
    });

    it('safeValidateNumericInput returns structured status without throwing', () => {
      const validRes = safeValidateNumericInput(450, 'Watts');
      expect(validRes.valid).toBe(true);
      expect(validRes.value).toBe(450);
      expect(validRes.error).toBeNull();

      const invalidRes = safeValidateNumericInput(-100, 'Watts');
      expect(invalidRes.valid).toBe(false);
      expect(invalidRes.value).toBe(0);
      expect(invalidRes.error).toContain('cannot be negative');
    });
  });

  // 2. Electricity Calculations
  describe('2. Electricity Formulas (Standard & Cost)', () => {
    it('calculates standard Energy (kWh) = Power (W) × Hours / 1000', () => {
      // 1500W appliance running 8 hours = 12.0 kWh
      const energyDaily = calculateBasicEnergy(1500, 8, 'day');
      expect(energyDaily).toBe(12.0);

      // Weekly projection = 12.0 * 7 = 84.0 kWh
      const energyWeekly = calculateBasicEnergy(1500, 8, 'week');
      expect(energyWeekly).toBe(84.0);

      // Monthly projection = 12.0 * 30 = 360.0 kWh
      const energyMonthly = calculateBasicEnergy(1500, 8, 'month');
      expect(energyMonthly).toBe(360.0);

      // Annual projection = 12.0 * 365 = 4380.0 kWh
      const energyYearly = calculateBasicEnergy(1500, 8, 'year');
      expect(energyYearly).toBe(4380.0);
    });

    it('returns 0 energy when watts or hours are zero', () => {
      expect(calculateBasicEnergy(0, 8)).toBe(0);
      expect(calculateBasicEnergy(1500, 0)).toBe(0);
    });

    it('calculates Cost = Energy (kWh) × Tariff Rate', () => {
      // 12 kWh at ₹8.50/kWh = ₹102.00
      expect(calculateElectricityCost(12.0, 8.5)).toBe(102.0);
      // 0 kWh = ₹0.00
      expect(calculateElectricityCost(0, 8.5)).toBe(0);
      // High precision decimals
      expect(calculateElectricityCost(15.75, 9.25)).toBe(145.69);
    });
  });

  // 3. Appliance-Specific Calculations
  describe('3. Appliance-Specific Energy Calculations', () => {
    // Refrigerator
    describe('Refrigerator', () => {
      it('calculates energy from certified annual kWh rating', () => {
        // 210 kWh / 365 = 0.5753 kWh/day
        const daily = calculateRefrigeratorEnergy({ annualKwh: 210, period: 'day' });
        expect(daily).toBe(0.5753);

        const monthly = calculateRefrigeratorEnergy({ annualKwh: 210, period: 'month' });
        expect(monthly).toBe(17.2603);
      });

      it('calculates energy from compressor duty cycle when annual rating not given', () => {
        // 150W compressor running 24h at 45% duty cycle = (150 * 24 * 0.45) / 1000 = 1.62 kWh/day
        const daily = calculateRefrigeratorEnergy({ powerWatts: 150, operatingHours: 24, dutyCycle: 0.45 });
        expect(daily).toBe(1.62);
      });
    });

    // Air Conditioner
    describe('Air Conditioner', () => {
      it('calculates inverter AC energy modulation at standard 24°C BEE setpoint', () => {
        // 1400W AC, 6h, Inverter (0.65 modulation factor), 24°C
        // Effective power = 1400 * 0.65 = 910W
        // Energy = 910 * 6 / 1000 = 5.46 kWh/day
        const kwh = calculateAirConditionerEnergy({
          powerWatts: 1400,
          operatingHours: 6,
          isInverter: true,
          setpointTemp: 24,
        });
        expect(kwh).toBe(5.46);
      });

      it('applies setpoint penalty (+6% per °C colder than 24°C)', () => {
        // 1400W AC, 6h at 18°C setpoint (6 degrees colder -> +36% workload)
        // Multiplier = 1.36
        // Effective power = 1400 * 0.65 * 1.36 = 1237.6W
        // Energy = 1237.6 * 6 / 1000 = 7.4256 kWh
        const kwh18 = calculateAirConditionerEnergy({
          powerWatts: 1400,
          operatingHours: 6,
          isInverter: true,
          setpointTemp: 18,
        });
        expect(kwh18).toBe(7.4256);
        expect(kwh18).toBeGreaterThan(5.46);
      });

      it('returns 0 when AC is off (0 operating hours)', () => {
        expect(calculateAirConditionerEnergy({ powerWatts: 1500, operatingHours: 0 })).toBe(0);
      });
    });

    // Washing Machine
    describe('Washing Machine', () => {
      it('calculates energy per cycle multiplied by number of cycles (cold wash)', () => {
        // 500W motor, 1 hour cycle duration, 2 cycles = (500 * 1 / 1000) * 2 = 1.0 kWh
        const kwh = calculateWashingMachineEnergy({
          powerWatts: 500,
          cyclesPerDay: 2,
          cycleDurationHours: 1.0,
          isWaterHeated: false,
        });
        expect(kwh).toBe(1.0);
      });

      it('includes water heating element consumption when active', () => {
        // 500W motor (0.5 kWh) + 1.4 kWh heater = 1.9 kWh per cycle
        // 2 cycles = 3.8 kWh
        const kwhHeated = calculateWashingMachineEnergy({
          powerWatts: 500,
          cyclesPerDay: 2,
          cycleDurationHours: 1.0,
          isWaterHeated: true,
        });
        expect(kwhHeated).toBe(3.8);
      });
    });

    // Desert Air Cooler
    describe('Desert Air Cooler', () => {
      it('calculates energy from power rating and operating hours', () => {
        // 190W cooler, 6 hours/day = 1.14 kWh/day
        const daily = calculateDesertCoolerEnergy({ powerWatts: 190, operatingHours: 6 });
        expect(daily).toBe(1.14);

        const monthly = calculateDesertCoolerEnergy({ powerWatts: 190, operatingHours: 6, period: 'month' });
        expect(monthly).toBe(34.2);
      });
    });

    // Universal Appliance Dispatcher
    describe('Universal Appliance Energy Dispatcher', () => {
      it('dispatches to appropriate category formulas and handles inactive appliances', () => {
        const activeAC = {
          name: 'Split AC',
          category: 'air_conditioner',
          powerRating: 1400,
          operatingHours: 6,
          isActive: true,
        };
        const resAC = calculateApplianceEnergy(activeAC, { tariff: 8.5 });
        expect(resAC.energyKwh).toBe(5.46);
        expect(resAC.cost).toBe(46.41);

        const inactiveAC = { ...activeAC, isActive: false };
        const resInactive = calculateApplianceEnergy(inactiveAC);
        expect(resInactive.energyKwh).toBe(0);
        expect(resInactive.cost).toBe(0);
      });
    });
  });

  // 4. Water Calculations
  describe('4. Water Formulas (Volume & Cost)', () => {
    it('calculates Water Volume = Water per unit × Usage Count', () => {
      // 55 Liters per cycle × 2 cycles = 110.0 Liters
      expect(calculateBasicWater(55, 2, 'day')).toBe(110.0);
      expect(calculateBasicWater(55, 2, 'week')).toBe(770.0);
      expect(calculateBasicWater(55, 2, 'month')).toBe(3300.0);
    });

    it('calculates Water Cost in Rupees per 1,000 Liters (kL)', () => {
      // 1000 Liters at ₹25/kL = ₹25.00
      expect(calculateWaterCost(1000, 25.0)).toBe(25.0);
      // 48 Liters at ₹25/kL = (48/1000) * 25 = ₹1.20
      expect(calculateWaterCost(48, 25.0)).toBe(1.2);
      // Zero water = ₹0.00
      expect(calculateWaterCost(0, 25.0)).toBe(0);
    });

    it('calculates Desert Cooler evaporative water consumption', () => {
      // 8 L/h × 6 hours = 48.0 Liters/day
      const waterDaily = calculateDesertCoolerWater({ waterPerHour: 8, operatingHours: 6 });
      expect(waterDaily).toBe(48.0);
      const waterMonthly = calculateDesertCoolerWater({ waterPerHour: 8, operatingHours: 6, period: 'month' });
      expect(waterMonthly).toBe(1440.0);
    });

    it('calculates RO Purifier reject wastewater and recovery ratio', () => {
      // 12 Liters drinking water with 25% recovery
      // Total feed = 12 / 0.25 = 48 Liters
      // Rejected = 36 Liters
      const ro = calculateROWaterPurifier({ drinkingLitersPerDay: 12, recoveryRate: 0.25, period: 'day' });
      expect(ro.purifiedLiters).toBe(12.0);
      expect(ro.rejectedLiters).toBe(36.0);
      expect(ro.totalWaterFeedLiters).toBe(48.0);
    });

    it('universal water dispatcher identifies water vs non-water appliances', () => {
      const washer = { category: 'washing_machine', waterConsumption: 55, operatingHours: 1, isActive: true };
      const washerRes = calculateApplianceWater(washer, { tariff: 25.0 });
      expect(washerRes.isWaterAppliance).toBe(true);
      expect(washerRes.waterLiters).toBe(55.0);
      expect(washerRes.cost).toBe(1.38);

      const television = { category: 'television', powerRating: 100, operatingHours: 4, isActive: true };
      const tvRes = calculateApplianceWater(television);
      expect(tvRes.isWaterAppliance).toBe(false);
      expect(tvRes.waterLiters).toBe(0);
      expect(tvRes.cost).toBe(0);
    });
  });

  // 5. Savings Calculations
  describe('5. Conservation & Savings Formulas', () => {
    it('calculates AC Setpoint Optimization savings (18°C to 24°C BEE baseline)', () => {
      const savings = calculateACSetpointSavings({
        powerWatts: 1400,
        operatingHours: 6,
        currentTemp: 18,
        recommendedTemp: 24,
        tariff: 8.5,
        period: 'day',
      });

      expect(savings.currentKwh).toBe(7.4256);
      expect(savings.optimizedKwh).toBe(5.46);
      expect(savings.savedKwh).toBe(1.97);
      expect(savings.savedCost).toBe(16.75);
      expect(savings.percentageSaved).toBe(26.5);
    });

    it('calculates BEE 5-Star Hardware Upgrade savings', () => {
      // Current 1800W vs 1050W 5-Star AC, 6h/day, 365 days
      const upgrade = calculateStarUpgradeSavings({
        currentWatts: 1800,
        fiveStarWatts: 1050,
        operatingHours: 6,
        tariff: 8.5,
        period: 'year',
      });

      // (1.8 * 6 * 365) = 3942 kWh
      // (1.05 * 6 * 365) = 2299.5 kWh
      // Saved = 1642.5 kWh
      expect(upgrade.currentKwh).toBe(3942.0);
      expect(upgrade.upgradedKwh).toBe(2299.5);
      expect(upgrade.savedKwh).toBe(1642.5);
      expect(upgrade.savedRupees).toBe(13961.25);
    });

    it('calculates cold wash vs heated laundry savings', () => {
      // 20 cycles saves 20 * 1.4 = 28 kWh/month
      const coldRes = calculateColdWashSavings({ cyclesPerMonth: 20, tariff: 8.5 });
      expect(coldRes.savedKwh).toBe(28.0);
      expect(coldRes.savedRupees).toBe(238.0);
    });

    it('calculates phantom standby vampire savings', () => {
      // ₹4000 bill with 7% vampire drain = ₹280/mo, ₹3360/yr
      const vampire = calculateStandbySavings(4000, 0.07);
      expect(vampire.estimatedVampireDrainCost).toBe(280.0);
      expect(vampire.annualPotentialSavings).toBe(3360.0);
    });

    it('aggregates fleet resource totals across multiple appliances accurately', () => {
      const fleet = [
        {
          id: 'app-ac',
          category: 'air_conditioner',
          powerRating: 1400,
          operatingHours: 6,
          isActive: true,
        },
        {
          id: 'app-cooler',
          category: 'desert_cooler',
          powerRating: 200,
          operatingHours: 5,
          waterConsumption: 8,
          isActive: true,
        },
        {
          id: 'app-off',
          category: 'geyser',
          powerRating: 2000,
          operatingHours: 1,
          isActive: false, // inactive
        },
      ];

      const totals = calculateFleetResourceTotals(fleet, { electricityTariff: 8.5, waterTariff: 25.0 }, 'day');
      expect(totals.activeAppliancesCount).toBe(2);
      expect(totals.totalKwh).toBeGreaterThan(0);
      expect(totals.totalElectricityCost).toBeGreaterThan(0);
      expect(totals.totalWaterLiters).toBe(40.0); // 8 L/h * 5 hours = 40 Liters
      expect(totals.totalWaterCost).toBe(1.0); // (40/1000) * 25 = ₹1.00
      expect(totals.totalCombinedCost).toBe(Number((totals.totalElectricityCost + 1.0).toFixed(2)));
    });
  });
});
