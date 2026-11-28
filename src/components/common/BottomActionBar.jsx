import React from 'react';
import { StyleSheet, View, Text, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  COLORS,
  TYPOGRAPHY,
  SPACING,
  BORDER_RADIUS,
  SHADOWS,
} from '../../constants/theme';
import AppButton from './AppButton';

export default function BottomActionBar({
  primaryLabel = 'Save',
  onPrimaryPress,
  secondaryLabel,
  onSecondaryPress,
  infoText,
  infoHighlight,
  primaryLoading = false,
  primaryDisabled = false,
  style,
}) {
  return (
    <SafeAreaView edges={['bottom']} style={[styles.wrapper, style]}>
      <View style={styles.container}>
        {(infoText || infoHighlight) && (
          <View style={styles.infoRow}>
            {infoText && <Text style={styles.infoText}>{infoText}</Text>}
            {infoHighlight && (
              <View style={styles.highlightBadge}>
                <View style={styles.pulseDot} />
                <Text style={styles.infoHighlight}>{infoHighlight}</Text>
              </View>
            )}
          </View>
        )}

        <View style={styles.actionsRow}>
          {secondaryLabel && (
            <View style={styles.secondaryWrapper}>
              <AppButton
                title={secondaryLabel}
                variant="secondary"
                size="md"
                onPress={onSecondaryPress}
                disabled={primaryLoading}
              />
            </View>
          )}

          <View style={styles.primaryWrapper}>
            <AppButton
              title={primaryLabel}
              variant="primary"
              size="md"
              onPress={onPrimaryPress}
              loading={primaryLoading}
              disabled={primaryDisabled}
            />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: COLORS.cardBg,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    ...SHADOWS.float,
  },
  container: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: Platform.OS === 'android' ? SPACING.md : SPACING.xs,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  infoText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  highlightBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.emeraldLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.full,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.emeraldVibrant,
    marginRight: 5,
  },
  infoHighlight: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.forestMid,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  secondaryWrapper: {
    flex: 1,
  },
  primaryWrapper: {
    flex: 2,
  },
});
