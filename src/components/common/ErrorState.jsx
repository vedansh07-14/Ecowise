import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  COLORS,
  TYPOGRAPHY,
  SPACING,
  BORDER_RADIUS,
} from '../../constants/theme';
import AppButton from './AppButton';

export default function ErrorState({
  title = 'Something went wrong',
  message = 'Unable to complete the requested action. Please verify your connection and try again.',
  onRetry,
  retryLabel = 'Try Again',
  icon = 'alert-circle-outline',
  style,
}) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.outerRing}>
        <View style={styles.iconCircle}>
          <Ionicons name={icon} size={30} color={COLORS.danger} />
        </View>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>

      {onRetry && (
        <View style={styles.actionWrapper}>
          <AppButton
            title={retryLabel}
            variant="primary"
            size="md"
            icon="reload"
            onPress={onRetry}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.xl,
  },
  outerRing: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: COLORS.dangerBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    borderWidth: 1.5,
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.cardBg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.15)',
  },
  title: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.xs,
    letterSpacing: -0.3,
  },
  message: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textTertiary,
    textAlign: 'center',
    lineHeight: 21,
    maxWidth: 290,
  },
  actionWrapper: {
    marginTop: SPACING.lg,
    minWidth: 160,
  },
});
