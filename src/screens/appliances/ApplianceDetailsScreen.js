import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Alert,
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
import StatusBadge from '../../components/common/StatusBadge';
import AppButton from '../../components/common/AppButton';
import ProgressIndicator from '../../components/common/ProgressIndicator';
import { useAppliances } from '../../context/ApplianceContext';
import { useSettings } from '../../context/SettingsContext';
import { calculateApplianceEnergy, calculateApplianceWater } from '../../utils/calculations';

const MODES = ['Eco-Saver', 'Standard', 'Turbo', 'Sleep', 'Vacation'];

export default function ApplianceDetailsScreen({ route, navigation }) {
  const { applianceId } = route.params || {};
  const { appliances, toggleAppliancePower, editAppliance } = useAppliances();
  const { settings } = useSettings();

  // Find target appliance from live persisted collection
  const targetAppliance =
    appliances.find((item) => item.id === applianceId) || appliances[0] || {};

  const [activeMode, setActiveMode] = useState(
    (targetAppliance.mode || 'Eco-Saver').split(' ')[0]
  );

  const handleModeChange = async (mode) => {
    setActiveMode(mode);
    if (targetAppliance.id) {
      await editAppliance(targetAppliance.id, { mode });
      Alert.alert('Mode Updated', `${targetAppliance.name} switched to ${mode}.`);
    }
  };

  const handleTogglePower = () => {
    if (targetAppliance.id) {
      toggleAppliancePower(targetAppliance.id, !targetAppliance.isActive);
    }
  };

  const isActive = Boolean(targetAppliance.isActive);

  // Precision calculation engine integrations
  const dailyEnergy = calculateApplianceEnergy(targetAppliance, {
    period: 'day',
    tariff: settings?.electricityTariff,
  });
  const monthlyEnergy = calculateApplianceEnergy(targetAppliance, {
    period: 'month',
    tariff: settings?.electricityTariff,
  });
  const dailyWater = calculateApplianceWater(targetAppliance, {
    period: 'day',
    tariff: settings?.waterTariff,
  });

  return (
    <ScreenContainer>
      {/* Header with Back button and Edit Action */}
      <AppHeader
        title={targetAppliance.name || 'Appliance Details'}
        subtitle={`${targetAppliance.brand || 'Brand'} • ${targetAppliance.room || 'Room'}`}
        badgeText={targetAppliance.starRating ? `${targetAppliance.starRating} STAR BEE` : 'UNRATED'}
        onBack={() => navigation.goBack()}
        rightIcon="create-outline"
        onRightAction={() =>
          navigation.navigate('EditAppliance', { applianceId: targetAppliance.id })
        }
      />

      {/* Hero Telemetry Card */}
      <View style={[styles.heroCard, SHADOWS.card]}>
        <View style={styles.heroTopRow}>
          <View style={styles.iconCircle}>
            <Ionicons
              name={targetAppliance.icon || 'cube-outline'}
              size={32}
              color={COLORS.emeraldVibrant}
            />
          </View>
          <View style={styles.heroMainCol}>
            <View style={styles.statusPillRow}>
              <StatusBadge
                label={isActive ? 'Power Online' : 'Standby / Off'}
                variant={isActive ? 'success' : 'neutral'}
                showDot
              />
              <StatusBadge
                label={
                  targetAppliance.powerRating || targetAppliance.watts
                    ? `${targetAppliance.powerRating || targetAppliance.watts} W Draw`
                    : 'Rating Plate Needed'
                }
                variant={targetAppliance.powerRating || targetAppliance.watts ? 'energy' : 'warning'}
                icon={targetAppliance.powerRating || targetAppliance.watts ? 'flash' : 'alert-circle-outline'}
              />
            </View>
            <Text style={styles.heroDailyKWh}>
              {isActive
                ? dailyEnergy.available
                  ? `Est. ${dailyEnergy.energyKwh} kWh / day`
                  : 'Setup Incomplete'
                : '0.0 kWh (Standby)'}
            </Text>
            <Text style={styles.heroDailyHours}>
              {dailyEnergy.available
                ? `Active approx. ${targetAppliance.operatingHours || (targetAppliance.category === 'refrigerator' ? 24 : 0)} hrs/day • Est. ₹${dailyEnergy.cost}/day`
                : `Missing: ${dailyEnergy.missingInputs?.join(', ') || 'Specifications needed'}`}
            </Text>
          </View>
        </View>

        {!dailyEnergy.available && (
          <View style={styles.detailsIncompleteNotice}>
            <Ionicons name="alert-circle-outline" size={16} color={COLORS.solarAmber} />
            <Text style={styles.detailsIncompleteText}>
              Required parameters missing for calculation. Tap edit above to complete setup.
            </Text>
          </View>
        )}

        <View style={styles.divider} />

        <View style={styles.powerSwitchRow}>
          <Text style={styles.powerSwitchLabel}>Appliance Operational Power</Text>
          <Pressable
            onPress={handleTogglePower}
            style={[
              styles.powerToggleBtn,
              isActive ? styles.powerToggleOn : styles.powerToggleOff,
            ]}
            accessibilityRole="button"
          >
            <Ionicons
              name="power"
              size={14}
              color={isActive ? COLORS.textInverse : COLORS.textMuted}
            />
            <Text
              style={[
                styles.powerToggleText,
                isActive ? styles.powerTextOn : styles.powerTextOff,
              ]}
            >
              {isActive ? 'Active' : 'Off'}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Mode Selector Section */}
      <SectionHeader
        title="Operating Mode"
        subtitle="Dynamic setpoints tune power and duty cycles"
      />
      <View style={styles.modesRow}>
        {MODES.map((mode) => {
          const isSelected = activeMode.toLowerCase().includes(mode.toLowerCase());
          return (
            <Pressable
              key={mode}
              onPress={() => handleModeChange(mode)}
              style={[
                styles.modePill,
                isSelected ? styles.modePillActive : styles.modePillInactive,
              ]}
              accessibilityRole="button"
            >
              <Text
                style={[
                  styles.modePillText,
                  isSelected ? styles.modePillTextActive : styles.modePillTextInactive,
                ]}
              >
                {mode}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Hardware Specifications */}
      <SectionHeader
        title="Hardware Specifications"
        subtitle="Rated technical metrics from manufacturer"
      />
      <View style={[styles.specCard, SHADOWS.card]}>
        <View style={styles.specRow}>
          <Text style={styles.specLabel}>Brand & Manufacturer</Text>
          <Text style={styles.specValue}>{targetAppliance.brand || 'Generic'}</Text>
        </View>
        <View style={styles.specDivider} />

        <View style={styles.specRow}>
          <Text style={styles.specLabel}>Assigned Room</Text>
          <Text style={styles.specValue}>{targetAppliance.room || 'Living Room'}</Text>
        </View>
        <View style={styles.specDivider} />

        <View style={styles.specRow}>
          <Text style={styles.specLabel}>Operating Voltage</Text>
          <Text style={styles.specValue}>{targetAppliance.voltage || '230V / 50Hz'}</Text>
        </View>
        <View style={styles.specDivider} />

        <View style={styles.specRow}>
          <Text style={styles.specLabel}>BEE Efficiency Rating</Text>
          <Text style={styles.specValue}>
            {targetAppliance.starRating ? `${targetAppliance.starRating} Stars` : 'Unrated'}
          </Text>
        </View>
        <View style={styles.specDivider} />

        <View style={styles.specRow}>
          <Text style={styles.specLabel}>Data Confidence & Source</Text>
          <Text style={styles.specValue}>
            {targetAppliance.dataConfidence || 'USER_ENTERED'}
          </Text>
        </View>
        <View style={styles.specDivider} />

        <View style={styles.specRow}>
          <Text style={styles.specLabel}>Target Eco Setpoint</Text>
          <Text style={[styles.specValue, { color: COLORS.emerald }]}>
            {targetAppliance.recommendedTemp || 'Standard Eco Mode'}
          </Text>
        </View>
        <View style={styles.specDivider} />

        <View style={styles.specRow}>
          <Text style={styles.specLabel}>Daily Estimated Energy</Text>
          <Text style={styles.specValue}>
            {dailyEnergy.available
              ? `${dailyEnergy.energyKwh} kWh (₹${dailyEnergy.cost})`
              : 'Unavailable (Needs Specs)'}
          </Text>
        </View>
        <View style={styles.specDivider} />

        <View style={styles.specRow}>
          <Text style={styles.specLabel}>Calculation Basis</Text>
          <Text style={[styles.specValue, { fontSize: 11, maxWidth: 200, textAlign: 'right' }]}>
            {dailyEnergy.formulaUsed}
          </Text>
        </View>
        <View style={styles.specDivider} />

        <View style={styles.specRow}>
          <Text style={styles.specLabel}>Monthly Projection</Text>
          <Text style={styles.specValue}>
            {monthlyEnergy.available
              ? `${monthlyEnergy.energyKwh} kWh (₹${monthlyEnergy.cost})`
              : 'Unavailable'}
          </Text>
        </View>

        {dailyWater.isWaterAppliance && (
          <>
            <View style={styles.specDivider} />
            <View style={styles.specRow}>
              <Text style={styles.specLabel}>Est. Water Consumption</Text>
              <Text style={[styles.specValue, { color: COLORS.waterBlue }]}>
                {dailyWater.available
                  ? `${dailyWater.waterLiters} Liters/day (₹${dailyWater.cost})`
                  : 'Unavailable (Rate Omitted)'}
              </Text>
            </View>
            <View style={styles.specDivider} />
            <View style={styles.specRow}>
              <Text style={styles.specLabel}>Water Calculation Basis</Text>
              <Text style={[styles.specValue, { fontSize: 11, maxWidth: 200, textAlign: 'right' }]}>
                {dailyWater.formulaUsed}
              </Text>
            </View>
          </>
        )}
      </View>

      {/* Hygiene & Maintenance Life */}
      <SectionHeader
        title="Filter & Component Hygiene"
        subtitle="Cleaning schedules restore thermal efficiency"
      />
      <View style={[styles.maintenanceCard, SHADOWS.card]}>
        <View style={styles.maintenanceHeader}>
          <Text style={styles.maintenanceTitle}>Filter Health Status</Text>
          <Text style={styles.maintenanceValue}>{targetAppliance.filterLifePercentage || 80}%</Text>
        </View>
        <ProgressIndicator
          progress={(targetAppliance.filterLifePercentage || 80) / 100}
          color={COLORS.emeraldVibrant}
          height={8}
        />
        <Text style={styles.maintenanceSubtext}>
          Clean every 250 operating hours to maintain optimum cooling flow and avoid 12% energy loss.
        </Text>
      </View>

      {/* Conservation Notes Box */}
      {targetAppliance.notes ? (
        <View style={styles.notesBox}>
          <Ionicons name="bulb-outline" size={18} color={COLORS.forestDeep} />
          <Text style={styles.notesText}>{targetAppliance.notes}</Text>
        </View>
      ) : null}

      {/* Action Buttons */}
      <View style={styles.actionsBlock}>
        <AppButton
          title="Log Daily Resource Usage"
          icon="calendar-outline"
          variant="primary"
          size="md"
          onPress={() =>
            navigation.navigate('LogUsage', { applianceId: targetAppliance.id })
          }
        />
        <AppButton
          title="Run Smart Resource Audit"
          icon="sparkles"
          variant="secondary"
          size="md"
          onPress={() =>
            navigation.navigate('ResourceAudit', { applianceId: targetAppliance.id })
          }
        />
        <AppButton
          title="Schedule Maintenance Reminder"
          icon="alarm-outline"
          variant="outline"
          size="md"
          onPress={() =>
            navigation.navigate('Notifications')
          }
        />
        <AppButton
          title="Edit Appliance Profile"
          icon="create-outline"
          variant="secondary"
          size="md"
          onPress={() =>
            navigation.navigate('EditAppliance', { applianceId: targetAppliance.id })
          }
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.md,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.emeraldLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
  },
  heroMainCol: {
    flex: 1,
  },
  statusPillRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 6,
  },
  heroDailyKWh: {
    fontSize: 22,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  heroDailyHours: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.canvas,
    marginVertical: SPACING.md,
  },
  powerSwitchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  powerSwitchLabel: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textSecondary,
  },
  powerToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.full,
    gap: 6,
  },
  powerToggleOn: {
    backgroundColor: COLORS.emeraldVibrant,
  },
  powerToggleOff: {
    backgroundColor: COLORS.canvas,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  powerToggleText: {
    fontSize: 12,
    fontWeight: TYPOGRAPHY.weights.heavy,
  },
  powerTextOn: {
    color: COLORS.textInverse,
  },
  powerTextOff: {
    color: COLORS.textMuted,
  },
  modesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SPACING.md,
  },
  modePill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.full,
  },
  modePillActive: {
    backgroundColor: COLORS.forestPrimary,
  },
  modePillInactive: {
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  modePillText: {
    fontSize: 12,
    fontWeight: TYPOGRAPHY.weights.bold,
  },
  modePillTextActive: {
    color: COLORS.textInverse,
  },
  modePillTextInactive: {
    color: COLORS.textSecondary,
  },
  specCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.md,
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 2,
  },
  specLabel: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textTertiary,
  },
  specValue: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
  },
  specDivider: {
    height: 1,
    backgroundColor: COLORS.canvas,
    marginVertical: 10,
  },
  detailsIncompleteNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    marginTop: SPACING.sm,
    gap: 6,
  },
  detailsIncompleteText: {
    fontSize: 11,
    color: COLORS.solarAmber,
    flex: 1,
    lineHeight: 15,
  },
  maintenanceCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.md,
  },
  maintenanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  maintenanceTitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
  },
  maintenanceValue: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.emerald,
  },
  maintenanceSubtext: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textMuted,
    lineHeight: 18,
    marginTop: 8,
  },
  notesBox: {
    flexDirection: 'row',
    backgroundColor: COLORS.emeraldLight,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    gap: 10,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
  },
  notesText: {
    fontSize: TYPOGRAPHY.sizes.xs + 1,
    color: COLORS.forestDeep,
    lineHeight: 19,
    flex: 1,
    fontWeight: TYPOGRAPHY.weights.medium,
  },
  actionsBlock: {
    gap: 10,
    marginBottom: SPACING.xxl,
  },
});
