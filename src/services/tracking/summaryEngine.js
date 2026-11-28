/**
 * Daily Summary Engine for EcoWise
 *
 * Aggregates daily usage events into structured household summaries:
 * - Total electricity draw (kWh) & cost (₹)
 * - Total water volume (Liters) & cost (₹)
 * - Appliance contribution breakdowns
 * - Weekly and Monthly historical comparisons (current vs previous period)
 */

import storageService from '../storage/storageService';
import { STORAGE_KEYS } from '../storage/storageKeys';
import { createDailySummaryModel } from '../storage/models';
import {
  getTodayLocalDateString,
  getPastDatesArray,
  addDaysToLocalDate,
  getMonthKey,
  getPreviousMonthKey,
} from '../../utils/dateUtils';

class SummaryEngine {
  /**
   * Retrieves all stored daily summaries.
   */
  async getAllDailySummaries() {
    const raw = await storageService.getItem(STORAGE_KEYS.DAILY_SUMMARIES, []);
    if (!Array.isArray(raw)) return [];
    return raw.map((s) => createDailySummaryModel(s));
  }

  /**
   * Recalculates and persists a daily summary for a specific calendar date
   * from all recorded usage events on that date.
   *
   * @param {string} dateStr - Local calendar date "YYYY-MM-DD"
   * @returns {Promise<object>} The updated daily summary
   */
  async recalculateDailySummary(dateStr) {
    if (!dateStr) return null;

    const allEventsRaw = await storageService.getItem(STORAGE_KEYS.DAILY_USAGE_EVENTS, []);
    const dayEvents = (Array.isArray(allEventsRaw) ? allEventsRaw : []).filter(
      (e) => e.date === dateStr
    );

    let totalKWh = 0;
    let totalElectricityCost = 0;
    let totalLitres = 0;
    let totalWaterCost = 0;

    const electricityAppMap = {};
    const waterAppMap = {};

    for (const event of dayEvents) {
      const kwh = Number(event.calculations?.energyKWh || 0);
      const eCost = Number(event.calculations?.electricityCost || 0);
      const litres = Number(event.calculations?.waterLitres || 0);
      const wCost = Number(event.calculations?.waterCost || 0);

      totalKWh += kwh;
      totalElectricityCost += eCost;
      totalLitres += litres;
      totalWaterCost += wCost;

      // Electricity breakdown
      if (!electricityAppMap[event.applianceId]) {
        electricityAppMap[event.applianceId] = {
          applianceId: event.applianceId,
          name: event.applianceName || 'Appliance',
          category: event.category,
          kwh: 0,
          cost: 0,
        };
      }
      electricityAppMap[event.applianceId].kwh += kwh;
      electricityAppMap[event.applianceId].cost += eCost;

      // Water breakdown
      if (litres > 0) {
        if (!waterAppMap[event.applianceId]) {
          waterAppMap[event.applianceId] = {
            applianceId: event.applianceId,
            name: event.applianceName || 'Appliance',
            category: event.category,
            litres: 0,
            cost: 0,
          };
        }
        waterAppMap[event.applianceId].litres += litres;
        waterAppMap[event.applianceId].cost += wCost;
      }
    }

    totalKWh = Number(totalKWh.toFixed(3));
    totalElectricityCost = Number(totalElectricityCost.toFixed(2));
    totalLitres = Number(totalLitres.toFixed(1));
    totalWaterCost = Number(totalWaterCost.toFixed(2));
    const totalCombinedCost = Number((totalElectricityCost + totalWaterCost).toFixed(2));

    // Calculate percentage shares
    const electricityBreakdown = Object.values(electricityAppMap).map((item) => ({
      ...item,
      kwh: Number(item.kwh.toFixed(3)),
      cost: Number(item.cost.toFixed(2)),
      share: totalKWh > 0 ? Math.round((item.kwh / totalKWh) * 100) : 0,
    }));

    const waterBreakdown = Object.values(waterAppMap).map((item) => ({
      ...item,
      litres: Number(item.litres.toFixed(1)),
      cost: Number(item.cost.toFixed(2)),
      share: totalLitres > 0 ? Math.round((item.litres / totalLitres) * 100) : 0,
    }));

    const summary = createDailySummaryModel({
      date: dateStr,
      electricity: {
        totalKWh,
        totalCost: totalElectricityCost,
        applianceBreakdown: electricityBreakdown,
      },
      water: {
        totalLitres,
        totalCost: totalWaterCost,
        applianceBreakdown: waterBreakdown,
      },
      totalCombinedCost,
      entryCount: dayEvents.length,
      isEstimate: true,
    });

    // Update list
    const allSummaries = await this.getAllDailySummaries();
    const updatedList = [summary, ...allSummaries.filter((s) => s.date !== dateStr)];
    await storageService.setItem(STORAGE_KEYS.DAILY_SUMMARIES, updatedList);

    return summary;
  }

  /**
   * Retrieves summary for a specific date.
   */
  async getDailySummary(dateStr) {
    const all = await this.getAllDailySummaries();
    return all.find((s) => s.date === dateStr) || null;
  }

  /**
   * Retrieves daily summaries across a date range.
   */
  async getDailySummariesRange(startDateStr, endDateStr) {
    const all = await this.getAllDailySummaries();
    return all
      .filter((s) => s.date >= startDateStr && s.date <= endDateStr)
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  /**
   * Generates a 7-day Weekly Historical Report comparing current 7 days vs previous 7 days.
   *
   * @param {string} [refDateStr] - Reference date (defaults to today)
   * @returns {Promise<object>} Weekly totals, daily chart points, and previous-week delta comparison
   */
  async getWeeklyHistoricalReport(refDateStr = getTodayLocalDateString()) {
    const current7Dates = getPastDatesArray(7, refDateStr);
    const prev7End = addDaysToLocalDate(current7Dates[0], -1);
    const prev7Dates = getPastDatesArray(7, prev7End);

    const allSummaries = await this.getAllDailySummaries();
    const summaryMap = {};
    for (const s of allSummaries) {
      summaryMap[s.date] = s;
    }

    // Current week aggregate
    let currentKWh = 0;
    let currentECost = 0;
    let currentLitres = 0;
    let currentWCost = 0;
    const dailyPoints = [];

    for (const d of current7Dates) {
      const s = summaryMap[d] || {
        date: d,
        electricity: { totalKWh: 0, totalCost: 0 },
        water: { totalLitres: 0, totalCost: 0 },
        totalCombinedCost: 0,
      };

      currentKWh += s.electricity.totalKWh;
      currentECost += s.electricity.totalCost;
      currentLitres += s.water.totalLitres;
      currentWCost += s.water.totalCost;

      dailyPoints.push({
        date: d,
        kwh: s.electricity.totalKWh,
        litres: s.water.totalLitres,
        cost: s.totalCombinedCost,
      });
    }

    // Previous week aggregate
    let prevKWh = 0;
    let prevECost = 0;
    let prevLitres = 0;
    let prevWCost = 0;

    for (const d of prev7Dates) {
      const s = summaryMap[d];
      if (s) {
        prevKWh += s.electricity.totalKWh;
        prevECost += s.electricity.totalCost;
        prevLitres += s.water.totalLitres;
        prevWCost += s.water.totalCost;
      }
    }

    currentKWh = Number(currentKWh.toFixed(2));
    currentECost = Number(currentECost.toFixed(2));
    currentLitres = Number(currentLitres.toFixed(1));
    currentWCost = Number(currentWCost.toFixed(2));

    prevKWh = Number(prevKWh.toFixed(2));
    prevECost = Number(prevECost.toFixed(2));
    prevLitres = Number(prevLitres.toFixed(1));
    prevWCost = Number(prevWCost.toFixed(2));

    const deltaKWh = Number((currentKWh - prevKWh).toFixed(2));
    const deltaPercentage = prevKWh > 0 ? Number(((deltaKWh / prevKWh) * 100).toFixed(1)) : 0;
    const deltaCost = Number((currentECost + currentWCost - (prevECost + prevWCost)).toFixed(2));

    return {
      periodType: 'Weekly',
      dateRange: { start: current7Dates[0], end: current7Dates[current7Dates.length - 1] },
      currentWeek: {
        totalKWh: currentKWh,
        totalElectricityCost: currentECost,
        totalLitres: currentLitres,
        totalWaterCost: currentWCost,
        totalCombinedCost: Number((currentECost + currentWCost).toFixed(2)),
        dailyPoints,
      },
      previousWeek: {
        totalKWh: prevKWh,
        totalElectricityCost: prevECost,
        totalLitres: prevLitres,
        totalWaterCost: prevWCost,
        totalCombinedCost: Number((prevECost + prevWCost).toFixed(2)),
      },
      comparison: {
        deltaKWh,
        deltaPercentage,
        deltaCost,
        trend: deltaKWh < 0 ? 'conserved' : deltaKWh > 0 ? 'increased' : 'steady',
        summaryText:
          deltaKWh < 0
            ? `Conserved ${Math.abs(deltaKWh)} kWh (${Math.abs(deltaPercentage)}%) compared to previous 7 days.`
            : deltaKWh > 0
            ? `Increased by ${deltaKWh} kWh (+${deltaPercentage}%) compared to previous 7 days.`
            : 'Consumption on par with previous 7 days.',
      },
      measurementType: 'estimated',
    };
  }

  /**
   * Generates a Monthly Historical Report comparing current month vs previous month.
   *
   * @param {string} [monthKey] - Format "YYYY-MM" (defaults to current month)
   * @returns {Promise<object>} Monthly totals and previous-month delta report
   */
  async getMonthlyHistoricalReport(monthKey = getMonthKey()) {
    const prevMonthKey = getPreviousMonthKey(monthKey);

    const allSummaries = await this.getAllDailySummaries();
    const currentMonthSummaries = allSummaries.filter((s) => s.date.startsWith(monthKey));
    const prevMonthSummaries = allSummaries.filter((s) => s.date.startsWith(prevMonthKey));

    const sumMonthly = (summaries) => {
      let totalKWh = 0;
      let totalECost = 0;
      let totalLitres = 0;
      let totalWCost = 0;
      for (const s of summaries) {
        totalKWh += s.electricity.totalKWh;
        totalECost += s.electricity.totalCost;
        totalLitres += s.water.totalLitres;
        totalWCost += s.water.totalCost;
      }
      return {
        totalKWh: Number(totalKWh.toFixed(2)),
        totalElectricityCost: Number(totalECost.toFixed(2)),
        totalLitres: Number(totalLitres.toFixed(1)),
        totalWaterCost: Number(totalWCost.toFixed(2)),
        totalCombinedCost: Number((totalECost + totalWCost).toFixed(2)),
        daysRecorded: summaries.length,
      };
    };

    const currentTotals = sumMonthly(currentMonthSummaries);
    const prevTotals = sumMonthly(prevMonthSummaries);

    const deltaKWh = Number((currentTotals.totalKWh - prevTotals.totalKWh).toFixed(2));
    const deltaPercentage =
      prevTotals.totalKWh > 0
        ? Number(((deltaKWh / prevTotals.totalKWh) * 100).toFixed(1))
        : 0;
    const deltaBill = Number((currentTotals.totalCombinedCost - prevTotals.totalCombinedCost).toFixed(2));

    return {
      periodType: 'Monthly',
      monthKey,
      prevMonthKey,
      currentMonth: currentTotals,
      previousMonth: prevTotals,
      comparison: {
        deltaKWh,
        deltaPercentage,
        deltaBill,
        trend: deltaKWh < 0 ? 'conserved' : deltaKWh > 0 ? 'increased' : 'steady',
        summaryText:
          prevTotals.daysRecorded > 0
            ? deltaKWh < 0
              ? `Saved ₹${Math.abs(deltaBill)} (-${Math.abs(deltaPercentage)}% kWh) vs last month.`
              : `Billed +₹${deltaBill} (+${deltaPercentage}% kWh) vs last month.`
            : 'Baseline established for this month.',
      },
      measurementType: 'estimated',
    };
  }
}

export const summaryEngine = new SummaryEngine();
export default summaryEngine;
