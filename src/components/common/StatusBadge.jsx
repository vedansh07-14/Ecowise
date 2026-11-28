import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  COLORS,
  TYPOGRAPHY,
  SPACING,
  BORDER_RADIUS,
} from '../../constants/theme';

export default function StatusBadge({
  label,
  variant = 'neutral', // 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'energy' | 'water'
  size = 'md', // 'sm' | 'md'
  icon,
  showDot = false,
  style,
  textStyle,
}) {
  const getBadgeColors = () => {
    switch (variant) {
      case 'success':
        return {
          bg: COLORS.emeraldLight,
          text: COLORS.forestMid,
          border: 'rgba(16, 185, 129, 0.25)',
          dot: COLORS.emeraldVibrant,
        };
      case 'warning':
        return {
          bg: COLORS.solarAmberLight,
          text: COLORS.solarAmber,
          border: 'rgba(245, 158, 11, 0.25)',
          dot: COLORS.solarAmberVibrant,
        };
      case 'danger':
        return {
          bg: COLORS.dangerBg,
          text: COLORS.danger,
          border: 'rgba(239, 68, 68, 0.25)',
          dot: COLORS.danger,
        };
      case 'info':
        return {
          bg: COLORS.waterBlueLight,
          text: COLORS.waterBlue,
          border: 'rgba(2, 132, 199, 0.25)',
          dot: COLORS.waterBlueVibrant,
        };
      case 'energy':
        return {
          bg: COLORS.solarAmberLight,
          text: COLORS.solarAmber,
          border: 'rgba(245, 158, 11, 0.25)',
          dot: COLORS.solarAmberVibrant,
        };
      case 'water':
        return {
          bg: COLORS.waterBlueLight,
          text: COLORS.waterBlue,
          border: 'rgba(2, 132, 199, 0.25)',
          dot: COLORS.waterBlueVibrant,
        };
      case 'neutral':
      default:
        return {
          bg: COLORS.canvas,
          text: COLORS.textSecondary,
          border: COLORS.borderSubtle,
          dot: COLORS.textMuted,
        };
    }
  };

  const colors = getBadgeColors();
  const isSmall = size === 'sm';

  return (
    <View
      style={[
        styles.badge,
        isSmall ? styles.size_sm : styles.size_md,
        {
          backgroundColor: colors.bg,
          borderColor: colors.border,
        },
        style,
      ]}
    >
      {showDot && (
        <View
          style={[
            styles.dot,
            { backgroundColor: colors.dot },
            isSmall && styles.dot_sm,
          ]}
        />
      )}
      {icon && (
        <Ionicons
          name={icon}
          size={isSmall ? 11 : 13}
          color={colors.text}
          style={styles.icon}
        />
      )}
      <Text
        style={[
          styles.text,
          isSmall ? styles.text_sm : styles.text_md,
          { color: colors.text },
          textStyle,
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.full,
  },
  size_sm: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  size_md: {
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  dot_sm: {
    width: 5,
    height: 5,
    marginRight: 4,
  },
  icon: {
    marginRight: 4,
  },
  text: {
    fontWeight: TYPOGRAPHY.weights.heavy,
    letterSpacing: 0.3,
  },
  text_sm: {
    fontSize: 10,
  },
  text_md: {
    fontSize: TYPOGRAPHY.sizes.xs,
  },
});
