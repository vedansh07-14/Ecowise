import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  Pressable,
  Modal,
  ActivityIndicator,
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
import imageService from '../../services/media/imageService';

export default function ApplianceImagePicker({
  imageUri,
  onImageSelected,
  onImageRemoved,
  label = 'Appliance Identification Photo',
  helperText = 'Photograph the BEE star rating label or model plate',
  disabled = false,
}) {
  const [modalVisible, setModalVisible] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  // Handle Camera Capture
  const handleTakePhoto = async () => {
    setModalVisible(false);
    setLoading(true);
    try {
      const result = await imageService.captureAppliancePhoto();
      if (!result.canceled && result.uri) {
        onImageSelected && onImageSelected(result.uri);
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle Gallery Selection
  const handlePickGallery = async () => {
    setModalVisible(false);
    setLoading(true);
    try {
      const result = await imageService.pickApplianceGalleryImage();
      if (!result.canceled && result.uri) {
        onImageSelected && onImageSelected(result.uri);
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle Removal
  const handleRemovePhoto = async () => {
    setModalVisible(false);
    setPreviewVisible(false);
    if (imageUri) {
      await imageService.deletePersistentImage(imageUri);
    }
    onImageRemoved && onImageRemoved();
  };

  return (
    <View style={styles.container}>
      {label && <Text style={styles.fieldLabel}>{label}</Text>}

      {/* Main Container / Trigger */}
      {imageUri ? (
        <View style={[styles.previewCard, SHADOWS.card]}>
          <Pressable
            onPress={() => setPreviewVisible(true)}
            style={styles.imageWrapper}
            accessibilityRole="imagebutton"
            accessibilityLabel="Preview appliance photo"
          >
            <Image source={{ uri: imageUri }} style={styles.previewImage} resizeMode="cover" />
            <View style={styles.overlayPill}>
              <Ionicons name="expand-outline" size={13} color={COLORS.textInverse} />
              <Text style={styles.overlayText}>Preview</Text>
            </View>
          </Pressable>

          <View style={styles.previewActions}>
            <Pressable
              onPress={() => setModalVisible(true)}
              disabled={disabled || loading}
              style={({ pressed }) => [
                styles.actionBtn,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Replace photo"
            >
              <Ionicons name="camera-reverse-outline" size={16} color={COLORS.forestDeep} />
              <Text style={styles.actionBtnText}>Replace</Text>
            </Pressable>

            <View style={styles.divider} />

            <Pressable
              onPress={handleRemovePhoto}
              disabled={disabled || loading}
              style={({ pressed }) => [
                styles.actionBtn,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Remove photo"
            >
              <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
              <Text style={[styles.actionBtnText, { color: COLORS.danger }]}>Remove</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable
          onPress={() => setModalVisible(true)}
          disabled={disabled || loading}
          style={({ pressed }) => [
            styles.emptyBox,
            pressed && styles.pressed,
            disabled && styles.disabledBox,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Add appliance photo"
        >
          {loading ? (
            <ActivityIndicator size="small" color={COLORS.emeraldVibrant} />
          ) : (
            <>
              <View style={styles.iconCircle}>
                <Ionicons name="camera-outline" size={24} color={COLORS.emeraldVibrant} />
              </View>
              <Text style={styles.emptyTitle}>Add Appliance Photo</Text>
              <Text style={styles.emptySub}>Capture Camera Photo or Select from Gallery</Text>
            </>
          )}
        </Pressable>
      )}

      {helperText && <Text style={styles.helperText}>{helperText}</Text>}

      {/* Action Sheet Modal (Camera vs Gallery) */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setModalVisible(false)}>
          <View style={[styles.modalSheet, SHADOWS.modal]}>
            <Text style={styles.modalTitle}>Attach Appliance Photo</Text>
            <Text style={styles.modalSubtitle}>
              Photograph the device model plate or BEE rating sticker
            </Text>

            <View style={styles.optionsList}>
              <Pressable
                style={({ pressed }) => [styles.optionItem, pressed && styles.pressed]}
                onPress={handleTakePhoto}
              >
                <View style={[styles.optionIconBox, { backgroundColor: COLORS.emeraldLight }]}>
                  <Ionicons name="camera" size={20} color={COLORS.emerald} />
                </View>
                <View style={styles.optionTextCol}>
                  <Text style={styles.optionTitle}>Take Photo</Text>
                  <Text style={styles.optionSub}>Launch device camera</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={COLORS.textTertiary} />
              </Pressable>

              <Pressable
                style={({ pressed }) => [styles.optionItem, pressed && styles.pressed]}
                onPress={handlePickGallery}
              >
                <View style={[styles.optionIconBox, { backgroundColor: COLORS.waterBlueLight }]}>
                  <Ionicons name="images" size={20} color={COLORS.waterBlue} />
                </View>
                <View style={styles.optionTextCol}>
                  <Text style={styles.optionTitle}>Choose from Gallery</Text>
                  <Text style={styles.optionSub}>Select existing saved image</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={COLORS.textTertiary} />
              </Pressable>

              {imageUri && (
                <Pressable
                  style={({ pressed }) => [styles.optionItem, pressed && styles.pressed]}
                  onPress={handleRemovePhoto}
                >
                  <View style={[styles.optionIconBox, { backgroundColor: COLORS.dangerBg }]}>
                    <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
                  </View>
                  <View style={styles.optionTextCol}>
                    <Text style={[styles.optionTitle, { color: COLORS.danger }]}>Remove Image</Text>
                    <Text style={styles.optionSub}>Delete current attached photo</Text>
                  </View>
                </Pressable>
              )}
            </View>

            <AppButton
              title="Cancel"
              variant="secondary"
              size="md"
              onPress={() => setModalVisible(false)}
            />
          </View>
        </Pressable>
      </Modal>

      {/* Fullscreen Image Preview Modal */}
      <Modal
        visible={previewVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setPreviewVisible(false)}
      >
        <View style={styles.fullscreenBackdrop}>
          <View style={styles.fullscreenHeader}>
            <Text style={styles.fullscreenTitle}>Appliance Photo Preview</Text>
            <Pressable
              onPress={() => setPreviewVisible(false)}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close preview"
            >
              <Ionicons name="close" size={22} color={COLORS.textInverse} />
            </Pressable>
          </View>

          <View style={styles.fullscreenImageContainer}>
            {imageUri && (
              <Image
                source={{ uri: imageUri }}
                style={styles.fullscreenImage}
                resizeMode="contain"
              />
            )}
          </View>

          <View style={styles.fullscreenFooter}>
            <AppButton
              title="Replace Photo"
              icon="camera-reverse-outline"
              variant="secondary"
              size="md"
              onPress={() => {
                setPreviewVisible(false);
                setModalVisible(true);
              }}
            />
            <AppButton
              title="Close Preview"
              variant="primary"
              size="md"
              onPress={() => setPreviewVisible(false)}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  fieldLabel: {
    fontSize: TYPOGRAPHY.sizes.xs + 1,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
    marginBottom: 6,
    letterSpacing: 0.3,
  },
  helperText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textTertiary,
    marginTop: 5,
  },
  emptyBox: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.emeraldVibrant,
    backgroundColor: COLORS.emeraldLight,
    borderRadius: BORDER_RADIUS.xl,
    paddingVertical: SPACING.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  disabledBox: {
    opacity: 0.5,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.cardBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  emptyTitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.forestDeep,
  },
  emptySub: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  previewCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  imageWrapper: {
    height: 180,
    width: '100%',
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  overlayPill: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.full,
    gap: 4,
  },
  overlayText: {
    fontSize: 10,
    color: COLORS.textInverse,
    fontWeight: TYPOGRAPHY.weights.bold,
  },
  previewActions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    backgroundColor: COLORS.cardBg,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.forestDeep,
  },
  divider: {
    width: 1,
    height: 20,
    backgroundColor: COLORS.borderSubtle,
  },
  pressed: {
    opacity: 0.75,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.cardBg,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
  },
  modalSubtitle: {
    fontSize: 12,
    color: COLORS.textTertiary,
    marginTop: 2,
    marginBottom: SPACING.md,
  },
  optionsList: {
    gap: 10,
    marginBottom: SPACING.lg,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.canvas,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    gap: 12,
  },
  optionIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionTextCol: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
  },
  optionSub: {
    fontSize: 11,
    color: COLORS.textTertiary,
    marginTop: 1,
  },
  fullscreenBackdrop: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    justifyContent: 'space-between',
    paddingVertical: SPACING.xxl,
  },
  fullscreenHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
  },
  fullscreenTitle: {
    fontSize: 16,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textInverse,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullscreenImageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: SPACING.md,
  },
  fullscreenImage: {
    width: '100%',
    height: '100%',
  },
  fullscreenFooter: {
    paddingHorizontal: SPACING.lg,
    gap: 10,
  },
});
