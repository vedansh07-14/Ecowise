/**
 * EcoWise Onboarding State & Migration Service
 *
 * Manages first-launch onboarding detection, persistence across application restarts,
 * and safe migration for existing users with active data.
 */

import storageService from '../storage/storageService';
import { STORAGE_KEYS, DEFAULT_SETTINGS } from '../storage/storageKeys';

export const ONBOARDING_STORAGE_KEY = '@ecowise/onboarding_completed';
export const LEGACY_ONBOARDING_KEY = '@ecowise_v1:onboarding_completed';

class OnboardingService {
  /**
   * Checks whether onboarding has been completed.
   *
   * Logic:
   * 1. Checks canonical key '@ecowise/onboarding_completed'.
   * 2. Checks legacy key '@ecowise_v1:onboarding_completed'.
   * 3. Checks settings model 'hasCompletedOnboarding'.
   * 4. Safe migration for existing users: if uncompleted but user data exists
   *    (past audits, daily usage events, or custom settings), automatically marks
   *    onboarding as completed to prevent interrupting returning users.
   *
   * @returns {Promise<boolean>} True if onboarding completed or migrated, false for fresh users.
   */
  async isOnboardingCompleted() {
    try {
      // 1. Check canonical storage key
      const canonicalVal = await storageService.getItem(ONBOARDING_STORAGE_KEY, null);
      if (canonicalVal === true) {
        return true;
      }

      // 2. Check legacy storage key
      const legacyVal = await storageService.getItem(LEGACY_ONBOARDING_KEY, null);
      if (legacyVal === true) {
        // Synchronize canonical key
        await storageService.setItem(ONBOARDING_STORAGE_KEY, true);
        return true;
      }

      // 3. Check settings stored state
      const savedSettings = await storageService.getItem(STORAGE_KEYS.SETTINGS, null);
      if (savedSettings && savedSettings.hasCompletedOnboarding === true) {
        await storageService.setItem(ONBOARDING_STORAGE_KEY, true);
        return true;
      }

      // 4. Scenario 10: Existing-user migration check
      const hasData = await this.checkExistingUserData(savedSettings);
      if (hasData) {
        // Automatically migrate existing user so they are not forced into onboarding
        await this.setOnboardingCompleted(true);
        return true;
      }

      // Truly fresh installation
      return false;
    } catch (error) {
      console.error('[OnboardingService] Error checking onboarding status:', error);
      throw error;
    }
  }

  /**
   * Inspects storage for signs of an existing active user.
   * Checks audits, usage events, daily summaries, or customized settings.
   *
   * @param {object|null} savedSettings
   * @returns {Promise<boolean>}
   */
  async checkExistingUserData(savedSettings) {
    try {
      // Check for past audit history
      const audits = await storageService.getItem(STORAGE_KEYS.AUDITS, []);
      if (Array.isArray(audits) && audits.length > 0) {
        return true;
      }

      // Check for daily usage events
      const events = await storageService.getItem(STORAGE_KEYS.DAILY_USAGE_EVENTS, []);
      if (Array.isArray(events) && events.length > 0) {
        return true;
      }

      // Check for daily summaries
      const summaries = await storageService.getItem(STORAGE_KEYS.DAILY_SUMMARIES, []);
      if (Array.isArray(summaries) && summaries.length > 0) {
        return true;
      }

      // Check for custom non-default settings
      if (savedSettings && typeof savedSettings === 'object') {
        const hasCustomTariff =
          savedSettings.electricityTariff !== undefined &&
          savedSettings.electricityTariff !== DEFAULT_SETTINGS.electricityTariff;
        const hasCustomCity =
          savedSettings.preferredCity !== undefined &&
          savedSettings.preferredCity !== DEFAULT_SETTINGS.preferredCity;
        if (hasCustomTariff || hasCustomCity) {
          return true;
        }
      }

      return false;
    } catch (e) {
      console.warn('[OnboardingService] Error checking existing user data:', e);
      return false;
    }
  }

  /**
   * Sets the onboarding completion flag in persistent storage.
   * Persists to both canonical key and legacy key, and updates settings.
   *
   * @param {boolean} completed
   * @returns {Promise<boolean>}
   */
  async setOnboardingCompleted(completed = true) {
    try {
      const boolVal = Boolean(completed);

      // Persist to canonical key
      await storageService.setItem(ONBOARDING_STORAGE_KEY, boolVal);

      // Persist to legacy key for backwards compatibility
      await storageService.setItem(LEGACY_ONBOARDING_KEY, boolVal);

      // Persist to settings
      const currentSettings = await storageService.getItem(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
      await storageService.setItem(STORAGE_KEYS.SETTINGS, {
        ...currentSettings,
        hasCompletedOnboarding: boolVal,
      });

      return true;
    } catch (error) {
      console.error('[OnboardingService] Failed to persist onboarding completion:', error);
      throw error;
    }
  }

  /**
   * Resets onboarding state (used for testing or explicit user reset).
   */
  async resetOnboarding() {
    await storageService.setItem(ONBOARDING_STORAGE_KEY, false);
    await storageService.setItem(LEGACY_ONBOARDING_KEY, false);
    const currentSettings = await storageService.getItem(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    await storageService.setItem(STORAGE_KEYS.SETTINGS, {
      ...currentSettings,
      hasCompletedOnboarding: false,
    });
    return true;
  }
}

export const onboardingService = new OnboardingService();
export default onboardingService;
