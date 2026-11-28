import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS, DEFAULT_SETTINGS } from './storageKeys';

class StorageService {
  /**
   * Retrieves an item from AsyncStorage, safely parsing JSON.
   * If the key does not exist, or the stored data is corrupted,
   * returns the provided defaultValue without throwing an exception.
   */
  async getItem(key, defaultValue = null) {
    if (!key || typeof key !== 'string') {
      console.warn('[StorageService] getItem called with invalid key:', key);
      return defaultValue;
    }

    try {
      const rawValue = await AsyncStorage.getItem(key);
      if (rawValue === null || rawValue === undefined) {
        return defaultValue;
      }

      try {
        const parsed = JSON.parse(rawValue);
        return parsed !== null && parsed !== undefined ? parsed : defaultValue;
      } catch (parseError) {
        console.warn(
          `[StorageService] Corrupted JSON detected for key "${key}". Falling back to default value.`,
          parseError.message
        );
        return defaultValue;
      }
    } catch (storageError) {
      console.error(`[StorageService] Error reading key "${key}":`, storageError);
      return defaultValue;
    }
  }

  /**
   * Serializes an item using JSON.stringify and writes it to AsyncStorage.
   * Always serializes before writing to avoid storing raw JavaScript objects.
   */
  async setItem(key, value) {
    if (!key || typeof key !== 'string') {
      throw new Error(`[StorageService] Cannot set item: key must be a non-empty string.`);
    }

    try {
      const serialized = JSON.stringify(value);
      await AsyncStorage.setItem(key, serialized);
      return true;
    } catch (error) {
      console.error(`[StorageService] Error serializing/writing key "${key}":`, error);
      throw error;
    }
  }

  /**
   * Removes a single key from AsyncStorage.
   */
  async removeItem(key) {
    if (!key || typeof key !== 'string') {
      return false;
    }
    try {
      await AsyncStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`[StorageService] Error removing key "${key}":`, error);
      return false;
    }
  }

  /**
   * Clears all user-created application data and restores default configuration.
   */
  async clearUserData() {
    try {
      const keysToClear = [
        STORAGE_KEYS.APPLIANCES,
        STORAGE_KEYS.SETTINGS,
        STORAGE_KEYS.ONBOARDING,
        STORAGE_KEYS.LAST_OPENED_APPLIANCE,
        STORAGE_KEYS.AUDITS,
        STORAGE_KEYS.REMINDERS,
        STORAGE_KEYS.WEATHER_CACHE,
      ];
      await AsyncStorage.multiRemove(keysToClear);
      return true;
    } catch (error) {
      console.error('[StorageService] Error clearing user data:', error);
      return false;
    }
  }

  /**
   * Gets all AsyncStorage keys.
   */
  async getAllKeys() {
    try {
      return await AsyncStorage.getAllKeys();
    } catch (error) {
      console.error('[StorageService] Error getting all keys:', error);
      return [];
    }
  }
}

export const storageService = new StorageService();
export default storageService;
