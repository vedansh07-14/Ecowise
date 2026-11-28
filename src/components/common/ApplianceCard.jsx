import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Switch,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  COLORS,
  TYPOGRAPHY,
  SPACING,
  BORDER_RADIUS,
  SHADOWS,
} from '../../constants/theme';
import StatusBadge from './StatusBadge';
import { calculateApplianceEnergy, calculateApplianceWater } from '../../utils/calculations';

export default function ApplianceCard({
  appliance,
  onPress,
  onTogglePower,
  style,
  tariff = 8.5,
}) {
  const {
    name = 'Appliance',
    brand = 'Smart Home',
    category = 'air_conditioner',
    room = 'Living Room',
    watts,
    powerRating,
    waterLiters,
    starRating,
    mode = 'Eco-Saver',
    isActive = true,
    imageUri,
    icon = 'cube-outline',
  } = appliance || {};

  const effectiveWatts = powerRating ?? watts ?? null;
  const effectiveStars = starRating !== undefined && starRating !== null && starRating !== '' ? Number(starRating) : null;

  const energyEst = calculateApplianceEnergy(appliance || {}, { tariff });
  const waterEst = calculateApplianceWater(appliance || {});

  return (
    <Pressable
      onPress={() => onPress && onPress(appliance)}
      style={({ pressed }) => [
        styles.card,
        SHADOWS.card,
        isActive ? styles.activeCard : styles.inactiveCard,
        pressed && onPress && styles.pressed,
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${brand}, ${isActive ? 'Active' : 'Inactive'}`}
    >
      {/* Top Header Row: Icon + Brand/Room + Switch */}
      <View style={styles.topRow}>
        <View style={styles.deviceMeta}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.applianceImage} />
          ) : (
            <View
              style={[
                styles.iconBox,
                isActive ? styles.iconBoxActive : styles.iconBoxInactive,
              ]}
            >
              <Ionicons
                name={icon}
                size={22}
                color={isActive ? COLORS.forestPrimary : COLORS.textMuted}
              />
            </View>
          )}

          <View style={styles.titles}>
            <View style={styles.tagRow}>
              <View style={styles.brandPill}>
                <Text style={styles.brandText}>{brand}</Text>
              </View>
              <Text style={styles.roomText}>{room}</Text>
            </View>
            <Text style={styles.nameText} numberOfLines={1}>
              {name}
            </Text>
          </View>
        </View>

        <View style={styles.switchWrapper}>
          <Switch
            value={isActive}
            onValueChange={(val) => onTogglePower && onTogglePower(val, appliance)}
            trackColor={{ false: COLORS.borderLight, true: COLORS.emeraldVibrant }}
            thumbColor={COLORS.cardBg}
            ios_backgroundColor={COLORS.borderLight}
            accessibilityLabel={`Toggle power for ${name}`}
          />
        </View>
      </View>

      {/* Center Details: Star Rating & Mode Badge */}
      <View style={styles.specsRow}>
        <View style={styles.starCluster}>
          {effectiveStars !== null && effectiveStars > 0 ? (
            <>
              <View style={styles.stars}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Ionicons
                    key={star}
                    name={star <= effectiveStars ? 'star' : 'star-outline'}
                    size={12}
                    color={
                      star <= effectiveStars ? COLORS.solarAmberVibrant : COLORS.borderLight
                    }
                    style={styles.starIcon}
                  />
                ))}
              </View>
              <Text style={styles.starLabel}>{effectiveStars} Star BEE</Text>
            </>
          ) : (
            <Text style={styles.starLabel}>Unrated Appliance</Text>
          )}
        </View>

        <StatusBadge
          label={mode}
          variant={mode.toLowerCase().includes('eco') ? 'success' : 'neutral'}
          size="sm"
          showDot
        />
      </View>

      {/* Bottom Telemetry Bar */}
      <View style={styles.telemetryBar}>
        <View style={styles.telemetryLeft}>
          <View style={styles.pillMetric}>
            <Ionicons name="flash" size={13} color={COLORS.solarAmber} />
            <Text style={styles.metricValue}>
              {effectiveWatts !== null ? `${effectiveWatts} W` : 'Needs Specs'}
            </Text>
          </View>

          {isActive && energyEst.available && energyEst.energyKwh > 0 ? (
            <View style={styles.pillMetric}>
              <Text style={styles.metricValue}>Est. {energyEst.energyKwh} kWh/d</Text>
            </View>
          ) : !energyEst.available ? (
            <View style={[styles.pillMetric, { backgroundColor: 'rgba(245, 158, 11, 0.1)' }]}>
              <Text style={[styles.metricValue, { color: COLORS.solarAmber }]}>Setup Incomplete</Text>
            </View>
          ) : null}

          {waterEst.isWaterAppliance && waterEst.available && waterEst.waterLiters > 0 ? (
            <View style={[styles.pillMetric, styles.waterPillMetric]}>
              <Ionicons name="water" size={13} color={COLORS.waterBlue} />
              <Text style={styles.metricValue}>
                {isActive ? `Est. ${waterEst.waterLiters} L/d` : `${waterEst.waterLiters} L`}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.statusPill}>
          <View
            style={[
              styles.pulseDot,
              { backgroundColor: isActive ? COLORS.emeraldVibrant : COLORS.textMuted },
            ]}
          />
          <Text style={styles.statusPillText}>
            {isActive ? 'Operating' : 'Standby'}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md + 2,
    borderWidth: 1.5,
    marginBottom: SPACING.md,
  },
  activeCard: {
    borderColor: 'rgba(16, 185, 129, 0.28)',
    backgroundColor: COLORS.cardBg,
  },
  inactiveCard: {
    borderColor: COLORS.borderSubtle,
    backgroundColor: COLORS.cardBgSubtle,
    opacity: 0.9,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.985 }],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm + 2,
  },
  deviceMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: SPACING.sm,
  },
  applianceImage: {
    width: 46,
    height: 46,
    borderRadius: BORDER_RADIUS.md,
    marginRight: SPACING.sm,
    backgroundColor: COLORS.canvas,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
    borderWidth: 1,
  },
  iconBoxActive: {
    backgroundColor: COLORS.emeraldLight,
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  iconBoxInactive: {
    backgroundColor: COLORS.canvas,
    borderColor: COLORS.borderSubtle,
  },
  titles: {
    flex: 1,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  brandPill: {
    backgroundColor: COLORS.forestDeep,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    marginRight: 6,
  },
  brandText: {
    fontSize: 9,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textInverse,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  roomText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textTertiary,
    fontWeight: TYPOGRAPHY.weights.medium,
  },
  nameText: {
    fontSize: TYPOGRAPHY.sizes.md + 1,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  switchWrapper: {
    marginLeft: SPACING.xs,
  },
  specsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.xs + 2,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.canvas,
    marginBottom: SPACING.sm,
  },
  starCluster: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stars: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starIcon: {
    marginRight: 1,
  },
  starLabel: {
    fontSize: 11,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textSecondary,
    marginLeft: 6,
  },
  telemetryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 2,
  },
  telemetryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pillMetric: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.solarAmberLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.full,
    gap: 4,
  },
  waterPillMetric: {
    backgroundColor: COLORS.waterBlueLight,
  },
  metricValue: {
    fontSize: 11,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.canvas,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.full,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: TYPOGRAPHY.weights.semiBold,
    color: COLORS.textSecondary,
  },
});
