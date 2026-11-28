import React from 'react';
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
import StatCard from '../../components/common/StatCard';
import ApplianceCard from '../../components/common/ApplianceCard';
import AppButton from '../../components/common/AppButton';
import { useAppliances } from '../../context/ApplianceContext';
import { useSettings } from '../../context/SettingsContext';
import { calculateFleetResourceTotals } from '../../utils/calculations';

export default function DashboardScreen({ navigation }) {
  const { appliances, toggleAppliancePower, setLastOpened, refreshAppliances, loading } = useAppliances();
  const { settings } = useSettings();

  const handleTogglePower = (val, targetAppliance) => {
    toggleAppliancePower(targetAppliance.id, val);
  };

  const handleAppliancePress = (appliance) => {
    setLastOpened(appliance.id);
    navigation.navigate('ApplianceDetails', { applianceId: appliance.id });
  };

  // Compute daily and monthly totals using the calculation engine
  const activeCount = appliances.filter((a) => a.isActive).length;
  const fleetTotals = calculateFleetResourceTotals(appliances, settings, 'day');
  const monthlyFleet = calculateFleetResourceTotals(appliances, settings, 'month');
  const projectedSavings = Math.round(monthlyFleet.totalElectricityCost * 0.18);

  return (
    <ScreenContainer refreshing={loading} onRefresh={refreshAppliances}>
      {/* Top Header with Notification Trigger */}
      <AppHeader
        title="EcoWise Home"
        subtitle={`${activeCount} of ${appliances.length} Connected Devices Active`}
        badgeText="SMART FLEET"
        rightIcon="notifications-outline"
        onRightAction={() => navigation.navigate('Notifications')}
      />

      {/* Hero Sustainability Hub */}
      <View style={[styles.heroCard, SHADOWS.card]}>
        <View style={styles.heroTopRow}>
          <View>
            <View style={styles.heroPill}>
              <Ionicons name="sparkles" size={12} color={COLORS.emeraldGlow} />
              <Text style={styles.heroPillText}>SUSTAINABILITY INDEX</Text>
            </View>
            <Text style={styles.heroScore}>88</Text>
            <Text style={styles.heroScoreLabel}>EcoScore • Excellent Tier</Text>
          </View>

          {/* Quick Weather Banner that links to WeatherInsights */}
          <Pressable
            onPress={() => navigation.navigate('WeatherInsights')}
            style={({ pressed }) => [
              styles.weatherBadge,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Weather Insights"
          >
            <View style={styles.weatherIconCircle}>
              <Ionicons name="partly-sunny" size={20} color={COLORS.solarAmberVibrant} />
            </View>
            <Text style={styles.weatherTemp}>28°C</Text>
            <Text style={styles.weatherCondition}>
              {settings.preferredCity ? `${settings.preferredCity} • Clear` : '54% RH • Ideal'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.heroDivider} />

        <View style={styles.heroFooter}>
          <View style={styles.heroFooterItem}>
            <Ionicons name="leaf-outline" size={15} color={COLORS.emeraldGlow} />
            <Text style={styles.heroFooterText}>₹{projectedSavings || 680} projected savings this month</Text>
          </View>

          <Pressable
            onPress={() => navigation.navigate('ResourceAudit')}
            style={({ pressed }) => [
              styles.auditBtn,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
          >
            <Text style={styles.auditBtnText}>Run Audit</Text>
            <Ionicons name="chevron-forward" size={13} color={COLORS.textInverse} />
          </Pressable>
        </View>
      </View>

      {/* Quick Resource Stat Cards */}
      <SectionHeader
        title="Today's Resource Glance"
        subtitle="Electricity and water conservation telemetry"
        actionLabel="Analytics"
        onActionPress={() => navigation.navigate('AnalyticsTab')}
      />
      <View style={styles.statsRow}>
        <View style={styles.statCol}>
          <StatCard
            label="Energy Used"
            value={`${fleetTotals.totalKwh} kWh`}
            subtext={`Est. ₹${fleetTotals.totalElectricityCost}`}
            icon="flash"
            iconColor={COLORS.solarAmber}
            iconBgColor={COLORS.solarAmberLight}
            trend="-14%"
            trendDirection="down"
            onPress={() => navigation.navigate('AnalyticsTab')}
          />
        </View>
        <View style={styles.statCol}>
          <StatCard
            label="Water Used"
            value={`${fleetTotals.totalWaterLiters} L`}
            subtext={`Est. ₹${fleetTotals.totalWaterCost}`}
            icon="water"
            iconColor={COLORS.waterBlue}
            iconBgColor={COLORS.waterBlueLight}
            trend="+25 L"
            trendDirection="down"
            onPress={() => navigation.navigate('AnalyticsTab')}
          />
        </View>
      </View>

      {/* Appliance Fleet List Section */}
      <SectionHeader
        title="Connected Appliances"
        subtitle="Tap to view telemetry, modes, and star ratings"
        actionLabel={`View All (${appliances.length})`}
        onActionPress={() => navigation.navigate('AppliancesTab')}
      />

      {appliances.slice(0, 3).map((item) => (
        <ApplianceCard
          key={item.id}
          appliance={item}
          tariff={settings.electricityTariff}
          onTogglePower={handleTogglePower}
          onPress={handleAppliancePress}
        />
      ))}

      {/* Quick Action Buttons */}
      <View style={styles.quickActions}>
        <AppButton
          title="Add New Appliance"
          icon="add-circle-outline"
          variant="secondary"
          size="md"
          onPress={() => navigation.navigate('AddAppliance')}
        />
        <AppButton
          title="View Conservation Recommendations"
          icon="bulb-outline"
          variant="outline"
          size="md"
          onPress={() => navigation.navigate('Recommendations')}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: COLORS.forestDeep,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.full,
    alignSelf: 'flex-start',
    gap: 4,
    marginBottom: 6,
  },
  heroPillText: {
    fontSize: 9,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.emeraldGlow,
    letterSpacing: 0.8,
  },
  heroScore: {
    fontSize: 48,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textInverse,
    letterSpacing: -2,
    lineHeight: 52,
  },
  heroScoreLabel: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.semiBold,
    color: COLORS.emeraldGlow,
    marginTop: 2,
  },
  weatherBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    minWidth: 110,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  weatherIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(245, 158, 11, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  weatherTemp: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textInverse,
  },
  weatherCondition: {
    fontSize: 10,
    color: COLORS.textInverseSubtle,
    marginTop: 2,
  },
  heroDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginVertical: SPACING.md,
  },
  heroFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroFooterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroFooterText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textInverseSubtle,
    fontWeight: TYPOGRAPHY.weights.medium,
  },
  auditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.emerald,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.full,
    gap: 4,
  },
  auditBtnText: {
    fontSize: 11,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textInverse,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  statCol: {
    flex: 1,
  },
  quickActions: {
    gap: 10,
    marginTop: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  pressed: {
    opacity: 0.75,
  },
});
