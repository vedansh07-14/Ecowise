import React from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  COLORS,
  TYPOGRAPHY,
  SPACING,
  BORDER_RADIUS,
  SHADOWS,
} from '../../constants/theme';
import ProgressIndicator from './ProgressIndicator';

export default function ConsumptionCard({
  type = 'energy', // 'energy' | 'water'
  title = 'Energy Consumption',
  currentValue = '18.4',
  unit = 'kWh',
  targetValue = '22.0',
  costEstimate = '₹156.40',
  savingsEstimate = '₹32.00 saved',
  period = 'Today',
  percentage = 83,
  onPress,
  style,
}) {
  const isEnergy = type === 'energy';
  const accentColor = isEnergy ? COLORS.solarAmber : COLORS.waterBlue;
  const accentBg = isEnergy ? COLORS.solarAmberLight : COLORS.waterBlueLight;
  const accentText = isEnergy ? COLORS.solarAmber : COLORS.waterBlue;
  const icon = isEnergy ? 'flash' : 'water';

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.card,
        SHADOWS.card,
        pressed && onPress && styles.pressed,
        style,
      ]}
      accessibilityRole={onPress ? 'button' : 'summary'}
    >
      {/* Top Header */}
      <View style={styles.header}>
        <View style={styles.titleGroup}>
          <View style={[styles.iconBox, { backgroundColor: accentBg }]}>
            <Ionicons name={icon} size={18} color={accentColor} />
          </View>
          <View>
            <Text style={styles.titleText}>{title}</Text>
            <Text style={styles.periodText}>{period} Budget Tracker</Text>
          </View>
        </View>

        <View style={[styles.badge, { backgroundColor: accentBg }]}>
          <Text style={[styles.badgeText, { color: accentText }]}>
            {percentage}% of limit
          </Text>
        </View>
      </View>

      {/* Main Metric & Financial Block */}
      <View style={styles.metricsBlock}>
        <View style={styles.valueColumn}>
          <View style={styles.valueRow}>
            <Text style={styles.currentValue}>{currentValue}</Text>
            <Text style={styles.unitText}>{unit}</Text>
          </View>
          <Text style={styles.targetLabel}>
            Budget target: {targetValue} {unit}
          </Text>
        </View>

        <View style={styles.costColumn}>
          <View style={styles.costBadge}>
            <Text style={styles.costValue}>{costEstimate}</Text>
          </View>
          <Text style={styles.savingsLabel}>{savingsEstimate}</Text>
        </View>
      </View>

      {/* Progress Track */}
      <View style={styles.progressSection}>
        <ProgressIndicator
          progress={percentage / 100}
          color={percentage > 95 ? COLORS.danger : accentColor}
          height={9}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.md,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  titleText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
  },
  periodText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.full,
  },
  badgeText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.2,
  },
  metricsBlock: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  valueColumn: {
    flex: 1,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  currentValue: {
    fontSize: 32,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
    letterSpacing: -1,
  },
  unitText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textTertiary,
    marginLeft: 5,
  },
  targetLabel: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textMuted,
    marginTop: 2,
    fontWeight: TYPOGRAPHY.weights.medium,
  },
  costColumn: {
    alignItems: 'flex-end',
  },
  costBadge: {
    backgroundColor: COLORS.canvas,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  costValue: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.forestDeep,
  },
  savingsLabel: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: TYPOGRAPHY.weights.semiBold,
    color: COLORS.emerald,
    marginTop: 4,
  },
  progressSection: {
    marginTop: 2,
  },
});
