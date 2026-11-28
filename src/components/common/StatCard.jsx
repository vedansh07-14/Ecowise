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

export default function StatCard({
  label,
  value,
  subtext,
  icon,
  iconColor = COLORS.emerald,
  iconBgColor = COLORS.emeraldLight,
  trend,
  trendDirection = 'down', // 'down' (conservation) | 'up' | 'neutral'
  onPress,
  style,
}) {
  const isPositiveConservation = trendDirection === 'down';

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
      <View style={styles.topRow}>
        <View style={[styles.iconContainer, { backgroundColor: iconBgColor }]}>
          <Ionicons name={icon} size={20} color={iconColor} />
        </View>

        {trend && (
          <View
            style={[
              styles.trendPill,
              isPositiveConservation ? styles.trendPillGood : styles.trendPillAlert,
            ]}
          >
            <Ionicons
              name={
                trendDirection === 'down'
                  ? 'arrow-down'
                  : trendDirection === 'up'
                  ? 'arrow-up'
                  : 'remove'
              }
              size={11}
              color={
                isPositiveConservation ? COLORS.emerald : COLORS.solarAmber
              }
            />
            <Text
              style={[
                styles.trendText,
                {
                  color: isPositiveConservation
                    ? COLORS.emerald
                    : COLORS.solarAmber,
                },
              ]}
            >
              {trend}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.contentArea}>
        <Text style={styles.valueText} numberOfLines={1}>
          {value}
        </Text>
        <Text style={styles.labelText} numberOfLines={1}>
          {label}
        </Text>
        {subtext && (
          <Text style={styles.subtext} numberOfLines={1}>
            {subtext}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md + 2,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    minWidth: 140,
    justifyContent: 'space-between',
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.04)',
  },
  trendPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.full,
  },
  trendPillGood: {
    backgroundColor: COLORS.emeraldLight,
  },
  trendPillAlert: {
    backgroundColor: COLORS.solarAmberLight,
  },
  trendText: {
    fontSize: TYPOGRAPHY.sizes.micro,
    fontWeight: TYPOGRAPHY.weights.heavy,
    marginLeft: 2,
    letterSpacing: 0.2,
  },
  contentArea: {
    marginTop: 2,
  },
  valueText: {
    fontSize: 24,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
    letterSpacing: -0.8,
  },
  labelText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textTertiary,
    marginTop: 3,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  subtext: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textMuted,
    marginTop: 4,
  },
});
