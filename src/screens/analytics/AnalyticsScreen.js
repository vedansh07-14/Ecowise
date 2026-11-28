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

export default function AnalyticsScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('energy'); // 'energy' | 'water'
  const [period, setPeriod] = useState('Weekly'); // 'Daily' | 'Weekly' | 'Monthly'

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
          currentValue={period === 'Daily' ? '18.4' : period === 'Weekly' ? '118.2' : '482.0'}
          unit="kWh"
          targetValue={period === 'Daily' ? '22.0' : period === 'Weekly' ? '140.0' : '550.0'}
          costEstimate={period === 'Daily' ? '₹156.40' : period === 'Weekly' ? '₹1,004.70' : '₹4,097.00'}
          savingsEstimate={period === 'Daily' ? '₹32.00 saved' : period === 'Weekly' ? '₹185.00 saved' : '₹740.00 saved'}
          period={period}
          percentage={period === 'Daily' ? 83 : period === 'Weekly' ? 84 : 87}
        />
      ) : (
        <ConsumptionCard
          type="water"
          title={`${period} Water Consumption`}
          currentValue={period === 'Daily' ? '85' : period === 'Weekly' ? '540' : '2,180'}
          unit="Liters"
          targetValue={period === 'Daily' ? '120' : period === 'Weekly' ? '750' : '3,000'}
          costEstimate={period === 'Daily' ? '35 L saved' : period === 'Weekly' ? '210 L saved' : '820 L saved'}
          savingsEstimate="Reject-water recycled"
          period={period}
          percentage={period === 'Daily' ? 71 : period === 'Weekly' ? 72 : 73}
        />
      )}

      {/* Key Metric Stat Cards */}
      <View style={styles.statsRow}>
        <View style={styles.statCol}>
          <StatCard
            label="Carbon Footprint"
            value="34.8 kg"
            subtext="CO2 emissions offset"
            icon="leaf"
            iconColor={COLORS.emerald}
            iconBgColor={COLORS.emeraldLight}
            trend="-8.4 kg"
            trendDirection="down"
          />
        </View>
        <View style={styles.statCol}>
          <StatCard
            label="Off-Peak Match"
            value="76%"
            subtext="Night tariff windows"
            icon="moon-outline"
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
        {[
          { name: 'Dual Inverter Split AC', share: 58, color: COLORS.solarAmber, icon: 'snow-outline' },
          { name: 'Smart Refrigerator', share: 19, color: COLORS.emerald, icon: 'cube-outline' },
          { name: 'Storage Geyser 25L', share: 14, color: COLORS.danger, icon: 'flame-outline' },
          { name: 'Eco Washing Machine', share: 6, color: COLORS.waterBlue, icon: 'shirt-outline' },
          { name: 'Other / Standby', share: 3, color: COLORS.textMuted, icon: 'power-outline' },
        ].map((item, index) => (
          <View key={item.name} style={styles.breakdownItem}>
            <View style={styles.breakdownHeader}>
              <View style={styles.breakdownNameRow}>
                <Ionicons name={item.icon} size={15} color={item.color} />
                <Text style={styles.breakdownNameText}>{item.name}</Text>
              </View>
              <Text style={styles.breakdownPercentText}>{item.share}%</Text>
            </View>
            <ProgressIndicator progress={item.share / 100} color={item.color} height={6} />
            {index < 4 && <View style={styles.itemDivider} />}
          </View>
        ))}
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
