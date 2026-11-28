import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Modal,
  Pressable,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  COLORS,
  TYPOGRAPHY,
  SPACING,
  BORDER_RADIUS,
  SHADOWS,
} from '../../constants/theme';
import AppButton from './AppButton';

export default function CustomModal({
  visible = false,
  onClose,
  title,
  subtitle,
  children,
  primaryLabel,
  onPrimaryPress,
  primaryLoading = false,
  secondaryLabel,
  onSecondaryPress,
  icon,
  iconColor = COLORS.forestPrimary,
  style,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={styles.keyboardContainer}
            >
              <View style={[styles.modalCard, SHADOWS.float, style]}>
                {/* Header */}
                <View style={styles.header}>
                  <View style={styles.titleRow}>
                    {icon && (
                      <View style={styles.iconCircle}>
                        <Ionicons name={icon} size={20} color={iconColor} />
                      </View>
                    )}
                    <View style={styles.titleWrapper}>
                      {title && <Text style={styles.title}>{title}</Text>}
                      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
                    </View>
                  </View>

                  <Pressable
                    onPress={onClose}
                    style={({ pressed }) => [
                      styles.closeButton,
                      pressed && styles.closePressed,
                    ]}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    accessibilityRole="button"
                    accessibilityLabel="Close modal"
                  >
                    <Ionicons name="close" size={18} color={COLORS.textTertiary} />
                  </Pressable>
                </View>

                {/* Body Content */}
                <View style={styles.body}>{children}</View>

                {/* Action Buttons */}
                {(primaryLabel || secondaryLabel) && (
                  <View style={styles.footer}>
                    {secondaryLabel && (
                      <View style={styles.secondaryBtnWrapper}>
                        <AppButton
                          title={secondaryLabel}
                          variant="secondary"
                          size="md"
                          onPress={onSecondaryPress || onClose}
                          disabled={primaryLoading}
                        />
                      </View>
                    )}
                    {primaryLabel && (
                      <View style={styles.primaryBtnWrapper}>
                        <AppButton
                          title={primaryLabel}
                          variant="primary"
                          size="md"
                          onPress={onPrimaryPress}
                          loading={primaryLoading}
                        />
                      </View>
                    )}
                  </View>
                )}
              </View>
            </KeyboardAvoidingView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.backdrop,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  keyboardContainer: {
    width: '100%',
    alignItems: 'center',
  },
  modalCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    width: '100%',
    maxWidth: 420,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: SPACING.sm,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.emeraldLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  titleWrapper: {
    flex: 1,
  },
  title: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textTertiary,
    marginTop: 2,
    lineHeight: 16,
  },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.canvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closePressed: {
    opacity: 0.7,
  },
  body: {
    marginBottom: SPACING.md,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  secondaryBtnWrapper: {
    flex: 1,
  },
  primaryBtnWrapper: {
    flex: 1,
  },
});
