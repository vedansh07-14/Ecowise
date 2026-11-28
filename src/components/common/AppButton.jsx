import React from 'react';
import {
  StyleSheet,
  Text,
  Pressable,
  ActivityIndicator,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  COLORS,
  TYPOGRAPHY,
  SPACING,
  BORDER_RADIUS,
  SHADOWS,
} from '../../constants/theme';

export default function AppButton({
  title,
  onPress,
  variant = 'primary', // 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size = 'md', // 'sm' | 'md' | 'lg'
  icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  style,
  textStyle,
}) {
  const getContainerStyle = (pressed) => {
    return [
      styles.base,
      styles[`size_${size}`],
      styles[`variant_${variant}`],
      pressed && styles.pressed,
      disabled && styles.disabled,
      variant === 'primary' && !disabled && SHADOWS.button,
      style,
    ];
  };

  const getTextStyle = () => {
    return [
      styles.textBase,
      styles[`textSize_${size}`],
      styles[`textVariant_${variant}`],
      disabled && styles.textDisabled,
      textStyle,
    ];
  };

  const getIconColor = () => {
    if (disabled) return COLORS.textMuted;
    if (variant === 'primary') return COLORS.textInverse;
    if (variant === 'secondary') return COLORS.forestPrimary;
    if (variant === 'outline' || variant === 'ghost') return COLORS.forestPrimary;
    if (variant === 'danger') return COLORS.textInverse;
    return COLORS.textPrimary;
  };

  const iconSize = size === 'sm' ? 16 : size === 'lg' ? 22 : 18;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => getContainerStyle(pressed)}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? COLORS.textInverse : COLORS.forestPrimary}
        />
      ) : (
        <View style={styles.contentRow}>
          {icon && iconPosition === 'left' && (
            <Ionicons
              name={icon}
              size={iconSize}
              color={getIconColor()}
              style={styles.iconLeft}
            />
          )}
          <Text style={getTextStyle()}>{title}</Text>
          {icon && iconPosition === 'right' && (
            <Ionicons
              name={icon}
              size={iconSize}
              color={getIconColor()}
              style={styles.iconRight}
            />
          )}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Sizes
  size_sm: {
    paddingVertical: 8,
    paddingHorizontal: SPACING.md,
    minHeight: 38,
    borderRadius: BORDER_RADIUS.sm,
  },
  size_md: {
    paddingVertical: 13,
    paddingHorizontal: SPACING.lg,
    minHeight: 50,
    borderRadius: BORDER_RADIUS.md,
  },
  size_lg: {
    paddingVertical: 16,
    paddingHorizontal: SPACING.xl,
    minHeight: 58,
    borderRadius: BORDER_RADIUS.lg,
  },
  // Variants
  variant_primary: {
    backgroundColor: COLORS.forestPrimary,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  variant_secondary: {
    backgroundColor: COLORS.surfaceHover,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  variant_outline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: COLORS.forestPrimary,
  },
  variant_ghost: {
    backgroundColor: 'transparent',
  },
  variant_danger: {
    backgroundColor: COLORS.danger,
  },
  // States
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    backgroundColor: COLORS.canvas,
    borderColor: COLORS.borderSubtle,
    shadowOpacity: 0,
    elevation: 0,
  },
  // Text Styles
  textBase: {
    fontWeight: TYPOGRAPHY.weights.bold,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  textSize_sm: {
    fontSize: TYPOGRAPHY.sizes.sm,
  },
  textSize_md: {
    fontSize: TYPOGRAPHY.sizes.md,
  },
  textSize_lg: {
    fontSize: TYPOGRAPHY.sizes.lg,
  },
  textVariant_primary: {
    color: COLORS.textInverse,
  },
  textVariant_secondary: {
    color: COLORS.forestDeep,
  },
  textVariant_outline: {
    color: COLORS.forestPrimary,
  },
  textVariant_ghost: {
    color: COLORS.forestPrimary,
  },
  textVariant_danger: {
    color: COLORS.textInverse,
  },
  textDisabled: {
    color: COLORS.textMuted,
  },
  iconLeft: {
    marginRight: SPACING.xs,
  },
  iconRight: {
    marginLeft: SPACING.xs,
  },
});
