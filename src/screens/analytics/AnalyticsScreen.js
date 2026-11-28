import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  COLORS,
  TYPOGRAPHY,
  SPACING,
  BORDER_RADIUS,
  SHADOWS,
} from '../../constants/theme';
import ScreenContainer from '../../components/common/ScreenContainer';
import AppHeader from '../../components/common/AppHeader';
import SectionHeader from '../../components/common/SectionHeader';
import ConsumptionCard from '../../components/common/ConsumptionCard';
import StatCard from '../../components/common/StatCard';
import ProgressIndicator from '../../components/common/ProgressIndicator';
import StatusBadge from '../../components/common/StatusBadge';
import AppButton from '../../components/common/AppButton';
import ResourceChart from '../../components/common/ResourceChart';
import { useAppliances } from '../../context/ApplianceContext';
import { useSettings } from '../../context/SettingsContext';
import auditStorage from '../../services/storage/auditStorage';
import summaryEngine from '../../services/tracking/summaryEngine';
import dailyTracking from '../../services/tracking/dailyTracking';
import { parseLocalDate } from '../../utils/dateUtils';
import {
  calculateFleetResourceTotals,
  calculateApplianceEnergy,
  calculateApplianceWater,
} from '../../utils/calculations';

export default function AnalyticsScreen({ navigation }) {
  const { appliances } = useAppliances();
  const { settings } = useSettings();
  const [activeTab, setActiveTab] = useState('energy'); // 'energy' | 'water'
  const [period, setPeriod] = useState('Weekly'); // 'Daily' | 'Weekly' | 'Monthly'
  const [auditHistory, setAuditHistory] = useState([]);
  const [historicalReport, setHistoricalReport] = useState(null);

  // Load saved audit records & historical summaries from storage
  const loadAudits = useCallback(async () => {
    try {
      const history = await auditStorage.getAuditHistory();
      setAuditHistory(history);

      // Seed baseline demo records if empty
      await dailyTracking.seedHistoricalDemoDataIfEmpty(appliances, settings);

      // Load period report
      if (period === 'Monthly') {
        const mReport = await summaryEngine.getMonthlyHistoricalReport();
        setHistoricalReport(mReport);
      } else {
        const wReport = await summaryEngine.getWeeklyHistoricalReport();
        setHistoricalReport(wReport);
      }
    } catch (e) {
      console.warn('Failed to load audit history or tracking summaries:', e);
    }
  }, [appliances, settings, period]);

  useEffect(() => {
    loadAudits();
    const unsubscribe = navigation.addListener('focus', () => {
      loadAudits();
    });
    return unsubscribe;
  }, [navigation, loadAudits]);

  const normPeriod = period === 'Daily' ? 'day' : period === 'Weekly' ? 'week' : 'month';
  const fleetTotals = calculateFleetResourceTotals(appliances, settings, normPeriod);

  // Targets and savings calculations
  const targetKwh = Number((fleetTotals.totalKwh * 1.2).toFixed(1));
  const targetWater = Math.round(fleetTotals.totalWaterLiters * 1.25);
  const estimatedSavingsRupees = Math.round(fleetTotals.totalElectricityCost * 0.18);

  // Dynamic appliance contribution breakdown
  const activeAppliances = appliances.filter((a) => a.isActive);
  const totalKwh = fleetTotals.totalKwh || 1; // Guard against division by 0
  const totalWater = fleetTotals.totalWaterLiters || 1;

  const energyBreakdown = activeAppliances.map((app) => {
    const appEnergy = calculateApplianceEnergy(app, {
      period: normPeriod,
      tariff: settings.electricityTariff,
    });
    const share = Math.round((appEnergy.energyKwh / totalKwh) * 100);
    const validCost = typeof appEnergy.cost === 'number' && !isNaN(appEnergy.cost) ? appEnergy.cost : 0;
    return {
      id: app.id,
      name: app.name,
      share: Math.min(100, Math.max(1, share)),
      icon: app.icon || 'cube-outline',
      kwh: appEnergy.energyKwh,
      cost: validCost,
    };
  });

  const waterBreakdown = appliances
    .filter((a) => (a.waterConsumption || a.waterLiters || 0) > 0)
    .map((app) => {
      const appWater = calculateApplianceWater(app, {
        period: normPeriod,
        tariff: settings.waterTariff,
      });
      const share = Math.round((appWater.waterLiters / totalWater) * 100);
      const validCost = typeof appWater.cost === 'number' && !isNaN(appWater.cost) ? appWater.cost : 0;
      return {
        id: app.id,
        name: app.name,
        share: Math.min(100, Math.max(1, share)),
        icon: app.icon || 'water-outline',
        liters: appWater.waterLiters,
        cost: validCost,
      };
    });

  // Dynamic Chart Dataset Generator based on active period & resource tab
  const getChartData = () => {
    if (period === 'Daily') {
      const dailyKwh = fleetTotals.totalKwh;
      const dailyWater = fleetTotals.totalWaterLiters;
      return [
        { label: 'Night (0-6h)', value: Number((dailyKwh * 0.15).toFixed(1)), secondaryValue: Math.round(dailyWater * 0.05) },
        { label: 'Morn (6-12h)', value: Number((dailyKwh * 0.35).toFixed(1)), secondaryValue: Math.round(dailyWater * 0.45) },
        { label: 'Aft (12-18h)', value: Number((dailyKwh * 0.25).toFixed(1)), secondaryValue: Math.round(dailyWater * 0.20) },
        { label: 'Eve (18-24h)', value: Number((dailyKwh * 0.25).toFixed(1)), secondaryValue: Math.round(dailyWater * 0.30) },
      ];
    } else if (period === 'Weekly') {
      if (historicalReport?.currentWeek?.dailyPoints?.length > 0) {
        return historicalReport.currentWeek.dailyPoints.map((pt) => {
          const d = parseLocalDate(pt.date);
          const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });
          return {
            label: dayLabel,
            value: pt.kwh,
            secondaryValue: pt.litres,
          };
        });
      }
      const dayKwh = Number((fleetTotals.totalKwh / 7).toFixed(1));
      const dayWater = Math.round(fleetTotals.totalWaterLiters / 7);
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const factors = [0.9, 1.0, 0.95, 1.1, 1.05, 1.25, 1.15];
      return days.map((day, i) => ({
        label: day,
        value: Number((dayKwh * factors[i]).toFixed(1)),
        secondaryValue: Math.round(dayWater * factors[i]),
      }));
    } else {
      // Monthly (4 Weeks)
      const weekKwh = Number((fleetTotals.totalKwh / 4).toFixed(1));
      const weekWater = Math.round(fleetTotals.totalWaterLiters / 4);
      return [
        { label: 'Week 1', value: Number((weekKwh * 0.95).toFixed(1)), secondaryValue: Math.round(weekWater * 0.9) },
        { label: 'Week 2', value: Number((weekKwh * 1.05).toFixed(1)), secondaryValue: Math.round(weekWater * 1.1) },
        { label: 'Week 3', value: Number((weekKwh * 0.98).toFixed(1)), secondaryValue: Math.round(weekWater * 0.95) },
        { label: 'Week 4', value: Number((weekKwh * 1.02).toFixed(1)), secondaryValue: Math.round(weekWater * 1.05) },
      ];
    }
  };

  const chartData = getChartData();

  return (
    <ScreenContainer>
      <AppHeader
        title="Resource Analytics"
        subtitle="Historical Tracking & Consumption Audits"
        badgeText="TRACKED LOGS"
        rightIcon="calendar-outline"
        onRightPress={() => navigation.navigate('LogUsage')}
      />

      {/* Resource Tab Switcher (Energy vs Water) */}
      <View style={styles.resourceTabs}>
        <Pressable
          onPress={() => setActiveTab('energy')}
          style={[
            styles.resourceTab,
            activeTab === 'energy' && styles.resourceTabActiveEnergy,
          ]}
        >
          <Ionicons
            name="flash"
            size={16}
            color={activeTab === 'energy' ? COLORS.textInverse : COLORS.solarAmber}
          />
          <Text
            style={[
              styles.resourceTabText,
              activeTab === 'energy' && styles.resourceTabTextActive,
            ]}
          >
            Electricity (kWh)
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setActiveTab('water')}
          style={[
            styles.resourceTab,
            activeTab === 'water' && styles.resourceTabActiveWater,
          ]}
        >
          <Ionicons
            name="water"
            size={16}
            color={activeTab === 'water' ? COLORS.textInverse : COLORS.waterBlue}
          />
          <Text
            style={[
              styles.resourceTabText,
              activeTab === 'water' && styles.resourceTabTextActive,
            ]}
          >
            Water (Liters)
          </Text>
        </Pressable>
      </View>

      {/* Period Selector (Daily / Weekly / Monthly) */}
      <View style={styles.periodRow}>
        {['Daily', 'Weekly', 'Monthly'].map((p) => {
          const isSelected = period === p;
          return (
            <Pressable
              key={p}
              onPress={() => setPeriod(p)}
              style={[
                styles.periodPill,
                isSelected && styles.periodPillActive,
              ]}
            >
              <Text
                style={[
                  styles.periodPillText,
                  isSelected && styles.periodPillTextActive,
                ]}
              >
                {p}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Historical Tracking Comparison Banner */}
      {historicalReport?.comparison ? (
        <View style={styles.comparisonBanner}>
          <View style={styles.comparisonHeader}>
            <Ionicons
              name={
                historicalReport.comparison.trend === 'conserved'
                  ? 'trending-down'
                  : historicalReport.comparison.trend === 'increased'
                  ? 'trending-up'
                  : 'remove-outline'
              }
              size={18}
              color={
                historicalReport.comparison.trend === 'conserved'
                  ? COLORS.primaryGreen
                  : historicalReport.comparison.trend === 'increased'
                  ? COLORS.solarAmberVibrant
                  : COLORS.forestDeep
              }
            />
            <Text style={styles.comparisonTitle}>
              {period} Historical Comparison
            </Text>
            <View
              style={[
                styles.trendPill,
                historicalReport.comparison.trend === 'conserved' && styles.trendPillConserved,
              ]}
            >
              <Text
                style={[
                  styles.trendPillText,
                  historicalReport.comparison.trend === 'conserved' && styles.trendPillTextConserved,
                ]}
              >
                {historicalReport.comparison.trend === 'conserved'
                  ? 'CONSERVED'
                  : historicalReport.comparison.trend === 'increased'
                  ? 'INCREASED'
                  : 'STEADY'}
              </Text>
            </View>
          </View>
          <Text style={styles.comparisonSummary}>
            {historicalReport.comparison.summaryText}
          </Text>
        </View>
      ) : null}

      {/* Main Consumption Tracker Card */}
      {activeTab === 'energy' ? (
        <ConsumptionCard
          type="energy"
          title={`${period} Electricity`}
          currentValue={fleetTotals.totalKwh.toString()}
          unit="kWh"
          targetValue={targetKwh.toString()}
          costEstimate={`Est. ₹${fleetTotals.totalElectricityCost}`}
          savingsEstimate={`Est. ₹${estimatedSavingsRupees} potential`}
          period={period}
          percentage={Math.min(100, Math.round((fleetTotals.totalKwh / (targetKwh || 1)) * 100))}
        />
      ) : (
        <ConsumptionCard
          type="water"
          title={`${period} Water Usage`}
          currentValue={fleetTotals.totalWaterLiters.toString()}
          unit="L"
          targetValue={targetWater.toString()}
          costEstimate={`Est. ₹${fleetTotals.totalWaterCost}`}
          savingsEstimate="Reject-water recovery potential"
          period={period}
          percentage={Math.min(100, Math.round((fleetTotals.totalWaterLiters / (targetWater || 1)) * 100))}
        />
      )}

      {/* Resource SVG Chart Visualization */}
      <ResourceChart
        title={`${period} ${activeTab === 'energy' ? 'Electricity' : 'Water'} Trend`}
        subtitle={`${fleetTotals.totalKwh} kWh • ₹${fleetTotals.totalCombinedCost} combined cost`}
        data={chartData}
        unit={activeTab === 'energy' ? 'kWh' : 'L'}
        primaryColor={activeTab === 'energy' ? COLORS.solarAmber : COLORS.waterBlue}
        primaryLegend={activeTab === 'energy' ? 'Electricity' : 'Water'}
      />

      {/* Key Metric Stat Cards */}
      <View style={styles.statsRow}>
        <View style={styles.statCol}>
          <StatCard
            label="Carbon Footprint"
            value={`${(fleetTotals.totalKwh * 0.82).toFixed(1)} kg`}
            subtext="CO2 emissions estimate"
            icon="leaf"
            iconColor={COLORS.emerald}
            iconBgColor={COLORS.emeraldLight}
            trend="-8.4 kg"
            trendDirection="down"
          />
        </View>
        <View style={styles.statCol}>
          <StatCard
            label="Combined Cost"
            value={`₹${fleetTotals.totalCombinedCost}`}
            subtext={`${period} Energy + Water`}
            icon="wallet-outline"
            iconColor={COLORS.forestDeep}
            iconBgColor={COLORS.surfaceHover}
            trend="+12%"
            trendDirection="down"
          />
        </View>
      </View>

      {/* Appliance Comparison Breakdown Section */}
      <SectionHeader
        title={activeTab === 'energy' ? 'Energy Contribution Breakdown' : 'Water Contribution Breakdown'}
        subtitle="Appliance percentage share of total consumption"
      />
      <View style={[styles.breakdownCard, SHADOWS.card]}>
        {(activeTab === 'energy' ? energyBreakdown : waterBreakdown).length > 0 ? (
          (activeTab === 'energy' ? energyBreakdown : waterBreakdown).map((item, index, arr) => (
            <View key={item.id} style={styles.breakdownItem}>
              <View style={styles.breakdownHeader}>
                <View style={styles.breakdownNameRow}>
                  <Ionicons name={item.icon} size={15} color={COLORS.forestPrimary} />
                  <Text style={styles.breakdownNameText}>{item.name}</Text>
                </View>
                <Text style={styles.breakdownPercentText}>
                  {item.share}% • {item.kwh !== undefined ? `${item.kwh} kWh` : `${item.liters} L`} (₹{Math.round(item.cost)})
                </Text>
              </View>
              <ProgressIndicator
                progress={item.share / 100}
                color={activeTab === 'energy' ? COLORS.solarAmber : COLORS.waterBlue}
                height={6}
              />
              {index < arr.length - 1 && <View style={styles.itemDivider} />}
            </View>
          ))
        ) : (
          <Text style={styles.emptyBreakdownText}>
            {activeTab === 'energy'
              ? 'No active appliances consuming electricity.'
              : 'No water-consuming appliances configured (e.g. Washing Machine, Cooler, Purifier).'}
          </Text>
        )}
      </View>

      {/* Historical Audit Results Section */}
      <SectionHeader
        title="Historical Audit Reports"
        subtitle="Saved smart resource analysis records"
        actionLabel={auditHistory.length > 0 ? "New Audit" : undefined}
        onActionPress={() => navigation.navigate('ResourceAudit')}
      />

      <View style={styles.auditHistoryList}>
        {auditHistory.length > 0 ? (
          auditHistory.map((item) => {
            const app = appliances.find((a) => a.id === item.applianceId);
            return (
              <Pressable
                key={item.id}
                onPress={() => navigation.navigate('AuditResults', { auditRecord: item })}
                style={({ pressed }) => [
                  styles.auditCard,
                  SHADOWS.card,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.auditScoreBadge}>
                  <Text style={styles.auditScoreVal}>{item.score}</Text>
                  <Text style={styles.auditGradeLbl}>Grade {item.grade}</Text>
                </View>

                <View style={styles.auditInfoCol}>
                  <View style={styles.auditHeaderRow}>
                    <Text style={styles.auditAppTitle}>
                      {app ? app.name : 'Fleet Assessment'}
                    </Text>
                    <StatusBadge label={item.status.toUpperCase()} variant="success" size="sm" />
                  </View>

                  <Text style={styles.auditDetailText}>
                    {item.energyConsumption} kWh • {item.waterConsumption} L • Est. ₹{item.estimatedCost}
                  </Text>
                  <Text style={styles.auditDateText}>
                    Audited on {new Date(item.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                  </Text>
                </View>

                <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
              </Pressable>
            );
          })
        ) : (
          <View style={styles.emptyAuditCard}>
            <Ionicons name="analytics" size={32} color={COLORS.forestMid} />
            <Text style={styles.emptyAuditTitle}>No Audit Records Found</Text>
            <Text style={styles.emptyAuditSub}>
              Conduct your first appliance resource audit to track efficiency benchmarks over time.
            </Text>
            <View style={styles.auditActionWrap}>
              <AppButton
                title="Run Resource Audit"
                icon="analytics-outline"
                size="sm"
                variant="outline"
                onPress={() => navigation.navigate('ResourceAudit')}
              />
            </View>
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  resourceTabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.md,
    padding: 4,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  resourceTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: BORDER_RADIUS.sm,
    gap: 6,
  },
  resourceTabActiveEnergy: {
    backgroundColor: COLORS.solarAmber,
  },
  resourceTabActiveWater: {
    backgroundColor: COLORS.waterBlue,
  },
  resourceTabText: {
    fontSize: TYPOGRAPHY.sizes.xs + 1,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textSecondary,
  },
  resourceTabTextActive: {
    color: COLORS.textInverse,
  },
  periodRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SPACING.md,
  },
  periodPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  periodPillActive: {
    backgroundColor: COLORS.forestDeep,
    borderColor: COLORS.forestDeep,
  },
  periodPillText: {
    fontSize: 12,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textSecondary,
  },
  periodPillTextActive: {
    color: COLORS.textInverse,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  statCol: {
    flex: 1,
  },
  breakdownCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.lg,
  },
  breakdownItem: {
    marginBottom: 8,
  },
  breakdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  breakdownNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  breakdownNameText: {
    fontSize: TYPOGRAPHY.sizes.xs + 1,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
  },
  breakdownPercentText: {
    fontSize: TYPOGRAPHY.sizes.xs + 1,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.forestMid,
  },
  itemDivider: {
    height: 1,
    backgroundColor: COLORS.canvas,
    marginTop: 10,
    marginBottom: 2,
  },
  emptyBreakdownText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textMuted,
    textAlign: 'center',
    paddingVertical: SPACING.sm,
  },
  auditHistoryList: {
    gap: 10,
    marginBottom: SPACING.xxl,
  },
  auditCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    gap: 12,
  },
  auditScoreBadge: {
    width: 48,
    height: 48,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.emeraldLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  auditScoreVal: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.forestMid,
  },
  auditGradeLbl: {
    fontSize: 9,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.emerald,
    marginTop: 1,
  },
  auditInfoCol: {
    flex: 1,
  },
  auditHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 3,
  },
  auditAppTitle: {
    fontSize: TYPOGRAPHY.sizes.xs + 1,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
  },
  auditDetailText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  auditDateText: {
    fontSize: 10,
    color: COLORS.textMuted,
  },
  emptyAuditCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    borderStyle: 'dashed',
  },
  emptyAuditTitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
    marginTop: 8,
  },
  emptyAuditSub: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textTertiary,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 12,
    maxWidth: 260,
  },
  auditActionWrap: {
    width: '100%',
    maxWidth: 200,
  },
  pressed: {
    opacity: 0.8,
  },
  comparisonBanner: {
    backgroundColor: '#F8FAFC',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: SPACING.md,
  },
  comparisonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  comparisonTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.forestDeep,
    marginLeft: 6,
    flex: 1,
  },
  trendPill: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  trendPillConserved: {
    backgroundColor: '#DCFCE7',
  },
  trendPillText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#92400E',
  },
  trendPillTextConserved: {
    color: '#15803D',
  },
  comparisonSummary: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
    marginTop: 2,
  },
});
