import storageService from './storageService';
import { STORAGE_KEYS, DEFAULT_SETTINGS } from './storageKeys';
import { createSettingsModel } from './models';

class SettingsStorage {
  async getSettings() {
    const raw = await storageService.getItem(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    return createSettingsModel(raw);
  }

  async saveSettings(updates) {
    const current = await this.getSettings();
    const updated = createSettingsModel({ ...current, ...updates });
    await storageService.setItem(STORAGE_KEYS.SETTINGS, updated);
    return updated;
  }

  async updateSettings(updates) {
    return await this.saveSettings(updates);
  }

  async isOnboardingCompleted() {
    const completed = await storageService.getItem(STORAGE_KEYS.ONBOARDING, false);
    return Boolean(completed);
  }

  async setOnboardingCompleted(completed = true) {
    await storageService.setItem(STORAGE_KEYS.ONBOARDING, Boolean(completed));
    await this.saveSettings({ hasCompletedOnboarding: Boolean(completed) });
    return true;
  }

  async resetSettingsToDefault() {
    await storageService.setItem(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    return DEFAULT_SETTINGS;
  }
}

export const settingsStorage = new SettingsStorage();
export default settingsStorage;
