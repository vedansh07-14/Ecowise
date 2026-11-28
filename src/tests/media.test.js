/**
 * Phase 8 Unit Tests: Camera, Gallery & Device Permissions
 */

import imageService, {
  requestCameraPermission,
  requestGalleryPermission,
  persistImageFile,
  deletePersistentImage,
  captureAppliancePhoto,
  pickApplianceGalleryImage,
} from '../services/media/imageService';
import applianceStorage from '../services/storage/applianceStorage';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { Alert, Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Mocks
jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(),
  requestMediaLibraryPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));

jest.mock('expo-file-system/legacy', () => ({
  documentDirectory: 'file:///data/user/0/com.ecowise.app/files/',
  getInfoAsync: jest.fn(),
  makeDirectoryAsync: jest.fn(),
  copyAsync: jest.fn(),
  deleteAsync: jest.fn(),
}));

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

describe('Phase 8: Camera, Gallery & Device Permissions', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();

    FileSystem.getInfoAsync.mockResolvedValue({ exists: true, isDirectory: true });
    FileSystem.makeDirectoryAsync.mockResolvedValue();
    FileSystem.copyAsync.mockResolvedValue();
    FileSystem.deleteAsync.mockResolvedValue();
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    jest.spyOn(Linking, 'openSettings').mockImplementation(() => Promise.resolve());
  });

  // 1. Camera Capture with Permission Granted & Persistent Storage
  it('1. Captures photo via camera and copies temporary URI to persistent document storage', async () => {
    ImagePicker.requestCameraPermissionsAsync.mockResolvedValueOnce({
      status: 'granted',
      canAskAgain: true,
    });

    const mockTempUri = 'file:///data/user/0/com.ecowise.app/cache/camera_raw_123.jpg';
    ImagePicker.launchCameraAsync.mockResolvedValueOnce({
      canceled: false,
      assets: [
        {
          uri: mockTempUri,
          width: 1920,
          height: 1080,
        },
      ],
    });

    const result = await captureAppliancePhoto();

    expect(ImagePicker.requestCameraPermissionsAsync).toHaveBeenCalledTimes(1);
    expect(ImagePicker.launchCameraAsync).toHaveBeenCalledTimes(1);
    expect(result.canceled).toBe(false);
    expect(result.uri).toMatch(/^file:\/\/\/data\/user\/0\/com\.ecowise\.app\/files\/appliance_images\/app_/);
    expect(result.uri).not.toBe(mockTempUri);

    // Verify FileSystem copy occurred from temporary to permanent storage
    expect(FileSystem.copyAsync).toHaveBeenCalledWith({
      from: mockTempUri,
      to: result.uri,
    });
  });

  // 2. Gallery Selection with Persistent Copying
  it('2. Selects photo from media library and saves persistent reference', async () => {
    ImagePicker.requestMediaLibraryPermissionsAsync.mockResolvedValueOnce({
      status: 'granted',
      canAskAgain: true,
    });

    const mockTempGalleryUri = 'file:///tmp/gallery_image_456.png';
    ImagePicker.launchImageLibraryAsync.mockResolvedValueOnce({
      canceled: false,
      assets: [
        {
          uri: mockTempGalleryUri,
          width: 1200,
          height: 900,
        },
      ],
    });

    const result = await pickApplianceGalleryImage();

    expect(result.canceled).toBe(false);
    expect(result.uri).toContain('appliance_images');
    expect(FileSystem.copyAsync).toHaveBeenCalledWith({
      from: mockTempGalleryUri,
      to: result.uri,
    });
  });

  // 3. Image Selection Cancellation
  it('3. Handles user cancellation in camera and gallery gracefully without errors', async () => {
    ImagePicker.requestCameraPermissionsAsync.mockResolvedValueOnce({
      status: 'granted',
    });
    ImagePicker.launchCameraAsync.mockResolvedValueOnce({
      canceled: true,
      assets: null,
    });

    const cameraCancel = await captureAppliancePhoto();
    expect(cameraCancel.canceled).toBe(true);
    expect(FileSystem.copyAsync).not.toHaveBeenCalled();

    ImagePicker.requestMediaLibraryPermissionsAsync.mockResolvedValueOnce({
      status: 'granted',
    });
    ImagePicker.launchImageLibraryAsync.mockResolvedValueOnce({
      canceled: true,
      assets: [],
    });

    const galleryCancel = await pickApplianceGalleryImage();
    expect(galleryCancel.canceled).toBe(true);
  });

  // 4. Permission Denial Handling
  it('4. Handles permission denial gracefully without crashing', async () => {
    ImagePicker.requestCameraPermissionsAsync.mockResolvedValueOnce({
      status: 'denied',
      canAskAgain: true,
    });

    const result = await captureAppliancePhoto();

    expect(result.canceled).toBe(true);
    expect(result.error).toContain('permission denied');
    expect(ImagePicker.launchCameraAsync).not.toHaveBeenCalled();
    expect(Alert.alert).toHaveBeenCalledWith(
      'Camera Access Needed',
      expect.stringContaining('Camera permission was not granted')
    );
  });

  // 5. Permanent Permission Denial (CanAskAgain = false) & Route to Settings
  it('5. Handles permanent permission revocation and offers route to device settings', async () => {
    ImagePicker.requestCameraPermissionsAsync.mockResolvedValueOnce({
      status: 'denied',
      canAskAgain: false,
    });

    const permResult = await requestCameraPermission();

    expect(permResult.granted).toBe(false);
    expect(permResult.canAskAgain).toBe(false);
    expect(Alert.alert).toHaveBeenCalledWith(
      'Camera Permission Required',
      expect.stringContaining('Permission is currently disabled in your device settings'),
      expect.arrayContaining([
        expect.objectContaining({ text: 'Cancel' }),
        expect.objectContaining({ text: 'Open Settings' }),
      ])
    );

    // Trigger the Open Settings alert callback
    const alertCall = Alert.alert.mock.calls[0];
    const openSettingsBtn = alertCall[2].find((btn) => btn.text === 'Open Settings');
    openSettingsBtn.onPress();
    expect(Linking.openSettings).toHaveBeenCalledTimes(1);
  });

  // 6. Persistent File Storage Directory Creation & Duplicate Prevention
  it('6. Ensures target persistent directory exists before writing image file', async () => {
    FileSystem.getInfoAsync.mockResolvedValueOnce({ exists: false });

    const persistentPath = await persistImageFile('file:///tmp/fresh_image.jpg');

    expect(FileSystem.makeDirectoryAsync).toHaveBeenCalledWith(
      'file:///data/user/0/com.ecowise.app/files/appliance_images/',
      { intermediates: true }
    );
    expect(persistentPath).toContain('appliance_images');

    // If file is already inside documentDirectory, avoids duplicate copy
    const existingDocPath = 'file:///data/user/0/com.ecowise.app/files/appliance_images/already_saved.jpg';
    const samePath = await persistImageFile(existingDocPath);
    expect(samePath).toBe(existingDocPath);
  });

  // 7. Persistent File Deletion Cleanup
  it('7. Deletes persistent image file when replaced or removed', async () => {
    const targetFile = 'file:///data/user/0/com.ecowise.app/files/appliance_images/old_photo.jpg';
    await deletePersistentImage(targetFile);

    expect(FileSystem.deleteAsync).toHaveBeenCalledWith(targetFile, { idempotent: true });
  });

  // 8. Appliance Persistence with Image URI in AsyncStorage
  it('8. Persists appliance with image URI in storage and restores intact across app restarts', async () => {
    const savedAppliance = await applianceStorage.addAppliance({
      name: 'Samsung WindFree AC',
      category: 'air_conditioner',
      brand: 'Samsung',
      powerRating: 1450,
      imageUri: 'file:///data/user/0/com.ecowise.app/files/appliance_images/app_custom_photo.jpg',
    });

    expect(savedAppliance.imageUri).toBe(
      'file:///data/user/0/com.ecowise.app/files/appliance_images/app_custom_photo.jpg'
    );

    // Verify it is saved in AsyncStorage
    const fetched = await applianceStorage.getApplianceById(savedAppliance.id);
    expect(fetched.imageUri).toBe(
      'file:///data/user/0/com.ecowise.app/files/appliance_images/app_custom_photo.jpg'
    );

    // Update image reference
    const updated = await applianceStorage.editAppliance(savedAppliance.id, {
      imageUri: 'file:///data/user/0/com.ecowise.app/files/appliance_images/app_replaced_photo.jpg',
    });
    expect(updated.imageUri).toBe(
      'file:///data/user/0/com.ecowise.app/files/appliance_images/app_replaced_photo.jpg'
    );
  });
});
