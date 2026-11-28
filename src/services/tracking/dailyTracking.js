/**
 * Daily Resource Tracking Engine
 *
 * Implements historical data capture, validation, calculation dispatch,
 * and persistence for daily appliance electricity and water usage.
 *
 * All records strictly label data as "estimated" based on user entries
 * and engineering models (no false smart meter claims).
 */

import storageService from '../storage/storageService';
import { STORAGE_KEYS } from '../storage/storageKeys';
import applianceStorage from '../storage/applianceStorage';
import settingsStorage from '../storage/settingsStorage';
import { validateDailyUsageEvent, createDailyUsageEventModel } from '../storage/models';
import { calculateApplianceEnergy, calculateElectricityCost } from '../../utils/calculations/energy';
import { calculateApplianceWater, calculateWaterCost } from '../../utils/calculations/water';
import { getTodayLocalDateString, getPastDatesArray } from '../../utils/dateUtils';
import summaryEngine from './summaryEngine';

class DailyTrackingEngine {
  /**
   * Retrieves all historical usage events from AsyncStorage.
   */
  async getAllUsageEvents() {
    const raw = await storageService.getItem(STORAGE_KEYS.DAILY_USAGE_EVENTS, []);
    if (!Array.isArray(raw)) return [];
    return raw.map((item) => createDailyUsageEventModel(item));
  }

  /**
   * Records a daily usage event for an appliance.
   *
   * @param {object} input
   * @param {string} input.applianceId - Target appliance ID
   * @param {string} [input.date] - Local calendar date "YYYY-MM-DD" (defaults to today)
   * @param {number} [input.operatingHours] - Daily runtime hours
   * @param {number} [input.cycles] - Wash/dishwasher cycles
   * @param {number} [input.waterVolume] - Custom water input (optional)
   * @param {string} [input.notes] - Optional user notes
   * @param {string} [input.source='user_input'] - 'user_input' | 'recurring_pattern'
   * @returns {Promise<object>} The stored usage event model
   */
  async recordDailyUsage(input = {}) {
    if (!input.applianceId) {
      throw new Error('[DailyTracking] Target applianceId is required.');
    }

    const appliance = await applianceStorage.getApplianceById(input.applianceId);
    if (!appliance) {
      throw new Error(`[DailyTracking] Appliance with ID "${input.applianceId}" not found.`);
    }

    const settings = await settingsStorage.getSettings();
    const electricityTariff = Number(settings.electricityTariff || 8.5);
    const waterTariff = Number(settings.waterTariff || 25.0);

    const date = input.date || getTodayLocalDateString();
    const operatingHours = Number(input.operatingHours ?? appliance.operatingHours ?? 4);
    const cycles = Number(input.cycles ?? (appliance.category === 'washing_machine' ? 1 : 0));
    const notes = (input.notes || '').trim();

    // Validate inputs
    const validation = validateDailyUsageEvent({
      applianceId: appliance.id,
      date,
      inputs: { operatingHours, cycles },
    });
    if (!validation.valid) {
      throw new Error(`Validation Error: ${validation.errors.join(' ')}`);
    }

    // 1. CALCULATE ENERGY CONSUMPTION (kWh)
    const effectiveApplianceForCalc = {
      ...appliance,
      operatingHours,
      dailyUsageHours: operatingHours,
    };
    let energyKWh = 0;
    if (appliance.category === 'washing_machine') {
      const motorWatts = appliance.powerRating || 450;
      const heaterActive = input.isWaterHeated !== undefined ? Boolean(input.isWaterHeated) : !appliance.isColdWash;
      const motorKwh = (motorWatts * 1.0) / 1000;
      const heaterKwh = heaterActive ? 1.4 : 0;
      energyKWh = Number(((motorKwh + heaterKwh) * Math.max(1, cycles)).toFixed(3));
    } else {
      const calcResult = calculateApplianceEnergy(effectiveApplianceForCalc, {
        period: 'day',
        tariff: electricityTariff,
      });
      energyKWh = Number(calcResult.energyKwh.toFixed(3));
    }

    // 2. CALCULATE WATER CONSUMPTION (Liters)
    let waterLitres = 0;
    if (input.waterVolume !== undefined && input.waterVolume !== null && input.waterVolume !== '') {
      waterLitres = Number(Number(input.waterVolume).toFixed(1));
    } else if (appliance.category === 'washing_machine') {
      const perCycle = appliance.waterConsumption || appliance.waterLiters || 55;
      waterLitres = Number((perCycle * Math.max(1, cycles)).toFixed(1));
    } else if (appliance.category === 'desert_cooler') {
      const perHour = appliance.waterConsumption || appliance.waterLiters || 8;
      waterLitres = Number((perHour * operatingHours).toFixed(1));
    } else if (appliance.waterConsumption || appliance.waterLiters) {
      const calcResult = calculateApplianceWater(effectiveApplianceForCalc, {
        period: 'day',
        tariff: waterTariff,
      });
      waterLitres = Number(calcResult.waterLiters.toFixed(1));
    }

    // 3. CALCULATE TARIFF COSTS (₹)
    const electricityCost = calculateElectricityCost(energyKWh, electricityTariff);
    const waterCost = calculateWaterCost(waterLitres, waterTariff);

    // Create normalized model
    const usageEvent = createDailyUsageEventModel({
      id: input.id,
      date,
      applianceId: appliance.id,
      applianceName: appliance.name,
      category: appliance.category,
      inputs: {
        operatingHours,
        cycles,
        waterVolume: waterLitres > 0 ? waterLitres : undefined,
        notes,
      },
      calculations: {
        energyKWh,
        waterLitres,
        electricityCost,
        waterCost,
        combinedCost: Number((electricityCost + waterCost).toFixed(2)),
      },
      source: input.source || 'user_input',
      measurementType: 'estimated',
    });

    // Save into list
    const currentList = await this.getAllUsageEvents();
    const updatedList = [usageEvent, ...currentList.filter((e) => e.id !== usageEvent.id)];
    await storageService.setItem(STORAGE_KEYS.DAILY_USAGE_EVENTS, updatedList);

    // Automatically recalculate and persist the household summary for this date
    await summaryEngine.recalculateDailySummary(date);

    return usageEvent;
  }

  /**
   * Retrieves all usage events for a given calendar date.
   */
  async getUsageEventsByDate(dateStr) {
    const all = await this.getAllUsageEvents();
    return all.filter((e) => e.date === dateStr);
  }

  /**
   * Retrieves historical usage events for a specific appliance.
   */
  async getApplianceUsageHistory(applianceId, limit = 30) {
    if (!applianceId) return [];
    const all = await this.getAllUsageEvents();
    return all
      .filter((e) => e.applianceId === applianceId)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, limit);
  }

  /**
   * Edits an existing daily usage entry.
   */
  async editUsageEvent(eventId, updates = {}) {
    if (!eventId) throw new Error('[DailyTracking] eventId is required for editing.');

    const all = await this.getAllUsageEvents();
    const existing = all.find((e) => e.id === eventId);
    if (!existing) {
      throw new Error(`[DailyTracking] Usage event "${eventId}" not found.`);
    }

    const oldDate = existing.date;
    const merged = {
      ...existing,
      ...updates,
      id: eventId,
      applianceId: updates.applianceId || existing.applianceId,
      operatingHours: updates.operatingHours ?? updates.inputs?.operatingHours ?? existing.inputs.operatingHours,
      cycles: updates.cycles ?? updates.inputs?.cycles ?? existing.inputs.cycles,
      date: updates.date || existing.date,
      notes: updates.notes ?? updates.inputs?.notes ?? existing.inputs.notes,
    };

    const updated = await this.recordDailyUsage(merged);

    // If date was modified, also refresh the summary for the previous date
    if (oldDate !== updated.date) {
      await summaryEngine.recalculateDailySummary(oldDate);
    }

    return updated;
  }

  /**
   * Deletes a usage event by ID.
   */
  async deleteUsageEvent(eventId) {
    if (!eventId) return false;

    const all = await this.getAllUsageEvents();
    const target = all.find((e) => e.id === eventId);
    if (!target) return false;

    const remaining = all.filter((e) => e.id !== eventId);
    await storageService.setItem(STORAGE_KEYS.DAILY_USAGE_EVENTS, remaining);

    // Recompute daily summary for the deleted event's date
    await summaryEngine.recalculateDailySummary(target.date);
    return true;
  }

  /**
   * Seeds demo historical records for the past 14 days if storage is currently empty.
   * Labeled honestly with source: 'recurring_pattern' and measurementType: 'estimated'.
   */
  async seedHistoricalDemoDataIfEmpty(appliances = [], settings = {}) {
    const existing = await this.getAllUsageEvents();
    if (existing.length > 0) {
      return existing;
    }

    if (!appliances || appliances.length === 0) {
      return [];
    }

    const past14Days = getPastDatesArray(14);
    const seededEvents = [];

    for (const dateStr of past14Days) {
      for (const app of appliances) {
        if (!app.isActive && Math.random() > 0.3) {
          continue; // Inactive appliances only operate occasionally
        }

        let hours = app.operatingHours || 4;
        let cycles = 0;

        if (app.category === 'air_conditioner') {
          // Slight daily variation in cooling hours
          hours = Math.max(2, Math.min(10, Math.round(hours + (Math.sin(dateStr.charCodeAt(dateStr.length - 1)) * 1.5))));
        } else if (app.category === 'washing_machine') {
          // Operates every 2-3 days
          const dayNum = parseInt(dateStr.split('-')[2], 10);
          if (dayNum % 2 !== 0) continue;
          cycles = 1;
          hours = 1;
        } else if (app.category === 'refrigerator') {
          hours = 24; // 24h continuous
        } else if (app.category === 'desert_cooler') {
          hours = Math.max(4, Math.min(10, Math.round(hours + (Math.cos(dateStr.charCodeAt(dateStr.length - 1)) * 1.2))));
        }

        // Generate seeded entry
        try {
          const event = await this.recordDailyUsage({
            applianceId: app.id,
            date: dateStr,
            operatingHours: hours,
            cycles,
            notes: 'Recurring baseline profile',
            source: 'recurring_pattern',
          });
          seededEvents.push(event);
        } catch (e) {
          // Ignore individual seed error
        }
      }
    }

    return seededEvents;
  }
}

export const dailyTracking = new DailyTrackingEngine();
export default dailyTracking;
