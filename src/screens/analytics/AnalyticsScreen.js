import React, { useState } from 'react';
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
import { useAppliances } from '../../context/ApplianceContext';
import { useSettings } from '../../context/SettingsContext';
import { calculateFleetResourceTotals, calculateApplianceEnergy } from '../../utils/calculations';

export default function AnalyticsScreen({ navigation }) {
  const { appliances } = useAppliances();
  const { settings } = useSettings();
  const [activeTab, setActiveTab] = useState('energy'); // 'energy' | 'water'
  const [period, setPeriod] = useState('Weekly'); // 'Daily' | 'Weekly' | 'Monthly'

  const normPeriod = period === 'Daily' ? 'day' : period === 'Weekly' ? 'week' : 'month';
  const fleetTotals = calculateFleetResourceTotals(appliances, settings, normPeriod);

  // Targets and savings calculations
  const targetKwh = Number((fleetTotals.totalKwh * 1.2).toFixed(1));
  const targetWater = Math.round(fleetTotals.totalWaterLiters * 1.25);
  const estimatedSavingsRupees = Math.round(fleetTotals.totalElectricityCost * 0.18);

  // Dynamic appliance contribution breakdown
  const activeAppliances = appliances.filter((a) => a.isActive);
  const totalKwh = fleetTotals.totalKwh || 1; // Guard against division by 0

  const breakdownList = activeAppliances.map((app) => {
    const appEnergy = calculateApplianceEnergy(app, {
      period: normPeriod,
      tariff: settings.electricityTariff,
    });
    const share = Math.round((appEnergy.energyKwh / totalKwh) * 100);
    return {
      id: app.id,
      name: app.name,
      share: Math.min(100, Math.max(1, share)),
      icon: app.icon || 'cube-outline',
      kwh: appEnergy.energyKwh,
    };
  });

  return (
    <ScreenContainer>
      <AppHeader
        title="Resource Analytics"
        subtitle="Energy & Water Conservation Audits"
        badgeText="TELEMETRY"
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

      {/* Main Consumption Tracker Card */}
      {activeTab === 'energy' ? (
        <ConsumptionCard
          type="energy"
          title={`${period} Electricity Usage`}
          currentValue={fleetTotals.totalKwh.toString()}
          unit="kWh"
          targetValue={targetKwh.toString()}
          costEstimate={`Est. ₹${fleetTotals.totalElectricityCost}`}
          savingsEstimate={`₹${estimatedSavingsRupees} potential saving`}
          period={period}
          percentage={Math.min(100, Math.round((fleetTotals.totalKwh / (targetKwh || 1)) * 100))}
        />
      ) : (
        <ConsumptionCard
          type="water"
          title={`${period} Water Consumption`}
          currentValue={fleetTotals.totalWaterLiters.toString()}
          unit="Liters"
          targetValue={targetWater.toString()}
          costEstimate={`Est. ₹${fleetTotals.totalWaterCost}`}
          savingsEstimate="Reject-water recovery potential"
          period={period}
          percentage={Math.min(100, Math.round((fleetTotals.totalWaterLiters / (targetWater || 1)) * 100))}
        />
      )}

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

      {/* Appliance Breakdown Section */}
      <SectionHeader
        title="Fleet Contribution Breakdown"
        subtitle="Appliance percentage share of total consumption"
      />
      <View style={[styles.breakdownCard, SHADOWS.card]}>
        {breakdownList.length > 0 ? (
          breakdownList.slice(0, 5).map((item, index) => (
            <View key={item.id} style={styles.breakdownItem}>
              <View style={styles.breakdownHeader}>
                <View style={styles.breakdownNameRow}>
                  <Ionicons name={item.icon} size={15} color={COLORS.forestPrimary} />
                  <Text style={styles.breakdownNameText}>{item.name}</Text>
                </View>
                <Text style={styles.breakdownPercentText}>{item.share}% ({item.kwh} kWh)</Text>
              </View>
              <ProgressIndicator progress={item.share / 100} color={COLORS.emeraldVibrant} height={6} />
              {index < breakdownList.length - 1 && <View style={styles.itemDivider} />}
            </View>
          ))
        ) : (
          <Text style={styles.emptyBreakdownText}>No active appliances consuming energy.</Text>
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
    marginBottom: SPACING.xxl,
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
});
