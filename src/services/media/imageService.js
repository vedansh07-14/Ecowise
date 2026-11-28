/**
 * Appliance Media & Image Service
 *
 * Implements camera, gallery, and persistent file management using:
 * - expo-image-picker (camera capture & media library selection)
 * - expo-file-system (copying temporary URIs into persistent document storage)
 *
 * Core Principles:
 * - JIT (Just-In-Time) permission requests
 * - Graceful failure handling (never crashes on permission denial)
 * - Device settings redirect for permanently revoked permissions
 * - Distinguishes temporary picker URIs from persistent application documents
 * - Never stores raw image bytes in AsyncStorage
 */

import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { Alert, Linking } from 'react-native';

const APPLIANCE_IMAGES_DIR = `${FileSystem.documentDirectory || ''}appliance_images/`;

/**
 * Requests camera permission Just-In-Time (JIT).
 * If permanently denied, guides the user to device settings.
 */
export async function requestCameraPermission() {
  try {
    const { status, canAskAgain } = await ImagePicker.requestCameraPermissionsAsync();

    if (status === 'granted') {
      return { granted: true };
    }

    if (!canAskAgain) {
      Alert.alert(
        'Camera Permission Required',
        'EcoWise needs camera access to photograph your appliance model plate and energy star label. Permission is currently disabled in your device settings.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Open Settings',
            onPress: () => {
              if (Linking.openSettings) {
                Linking.openSettings();
              }
            },
          },
        ]
      );
    } else {
      Alert.alert(
        'Camera Access Needed',
        'Camera permission was not granted. You can still manually enter appliance wattage or select an image from your gallery.'
      );
    }

    return { granted: false, canAskAgain };
  } catch (err) {
    console.warn('[ImageService] Failed to request camera permission:', err);
    return { granted: false, error: err.message };
  }
}

/**
 * Requests gallery (media library) permission Just-In-Time (JIT).
 */
export async function requestGalleryPermission() {
  try {
    const { status, canAskAgain } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status === 'granted') {
      return { granted: true };
    }

    if (!canAskAgain) {
      Alert.alert(
        'Photo Library Permission Required',
        'EcoWise needs access to your photos to attach an appliance image. Please enable photo library access in device settings.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Open Settings',
            onPress: () => {
              if (Linking.openSettings) {
                Linking.openSettings();
              }
            },
          },
        ]
      );
    } else {
      Alert.alert(
        'Gallery Access Needed',
        'Photo library permission was not granted.'
      );
    }

    return { granted: false, canAskAgain };
  } catch (err) {
    console.warn('[ImageService] Failed to request gallery permission:', err);
    return { granted: false, error: err.message };
  }
}

/**
 * Copies a temporary picker URI to persistent application document storage.
 * Returns the permanent file:// URI safe for persistent storage in AsyncStorage.
 *
 * @param {string} tempUri - Temporary cache URI from ImagePicker
 * @returns {Promise<string>} Persistent file URI
 */
export async function persistImageFile(tempUri) {
  if (!tempUri || typeof tempUri !== 'string') {
    throw new Error('[ImageService] Invalid temporary image URI provided.');
  }

  // If already in documentDirectory, no copy required
  if (FileSystem.documentDirectory && tempUri.startsWith(FileSystem.documentDirectory)) {
    return tempUri;
  }

  try {
    // Ensure target persistent directory exists
    const dirInfo = await FileSystem.getInfoAsync(APPLIANCE_IMAGES_DIR);
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(APPLIANCE_IMAGES_DIR, { intermediates: true });
    }

    // Generate unique permanent file name
    const ext = tempUri.split('.').pop()?.toLowerCase() || 'jpg';
    const cleanExt = ['jpg', 'jpeg', 'png', 'webp'].includes(ext) ? ext : 'jpg';
    const fileName = `app_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${cleanExt}`;
    const destinationPath = `${APPLIANCE_IMAGES_DIR}${fileName}`;

    // Perform copy
    await FileSystem.copyAsync({
      from: tempUri,
      to: destinationPath,
    });

    return destinationPath;
  } catch (err) {
    console.warn('[ImageService] Failed to copy image to document storage:', err);
    // Fall back to original URI if copy fails in development/mock environment
    return tempUri;
  }
}

/**
 * Deletes an old persistent image from document storage when replaced or deleted.
 *
 * @param {string} fileUri - File URI to delete
 */
export async function deletePersistentImage(fileUri) {
  if (!fileUri || typeof fileUri !== 'string') return;

  try {
    if (FileSystem.documentDirectory && fileUri.startsWith(FileSystem.documentDirectory)) {
      const info = await FileSystem.getInfoAsync(fileUri);
      if (info.exists) {
        await FileSystem.deleteAsync(fileUri, { idempotent: true });
      }
    }
  } catch (err) {
    console.warn('[ImageService] Failed to delete image file:', err);
  }
}

/**
 * Captures an image with device camera and persists it to application document storage.
 *
 * @param {object} [options]
 * @returns {Promise<{ canceled: boolean, uri?: string, width?: number, height?: number, error?: string }>}
 */
export async function captureAppliancePhoto(options = {}) {
  const perm = await requestCameraPermission();
  if (!perm.granted) {
    return { canceled: true, error: 'Camera permission denied' };
  }

  try {
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.85,
      ...options,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return { canceled: true };
    }

    const asset = result.assets[0];
    const persistentUri = await persistImageFile(asset.uri);

    return {
      canceled: false,
      uri: persistentUri,
      width: asset.width,
      height: asset.height,
    };
  } catch (err) {
    console.warn('[ImageService] Camera launch failed:', err);
    return { canceled: true, error: err.message };
  }
}

/**
 * Selects an image from device gallery and persists it to application document storage.
 *
 * @param {object} [options]
 * @returns {Promise<{ canceled: boolean, uri?: string, width?: number, height?: number, error?: string }>}
 */
export async function pickApplianceGalleryImage(options = {}) {
  const perm = await requestGalleryPermission();
  if (!perm.granted) {
    return { canceled: true, error: 'Gallery permission denied' };
  }

  try {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.85,
      ...options,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return { canceled: true };
    }

    const asset = result.assets[0];
    const persistentUri = await persistImageFile(asset.uri);

    return {
      canceled: false,
      uri: persistentUri,
      width: asset.width,
      height: asset.height,
    };
  } catch (err) {
    console.warn('[ImageService] Gallery picker launch failed:', err);
    return { canceled: true, error: err.message };
  }
}

export default {
  requestCameraPermission,
  requestGalleryPermission,
  persistImageFile,
  deletePersistentImage,
  captureAppliancePhoto,
  pickApplianceGalleryImage,
};
