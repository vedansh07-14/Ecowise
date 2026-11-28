import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import settingsStorage from '../services/storage/settingsStorage';
import storageService from '../services/storage/storageService';
import { DEFAULT_SETTINGS } from '../services/storage/storageKeys';

export const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [isOnboardingCompleted, setIsOnboardingCompleted] = useState(null);
  const [onboardingError, setOnboardingError] = useState(null);

  const loadSettings = useCallback(async () => {
    try {
      setLoading(true);
      setOnboardingError(null);
      const [data, completed] = await Promise.all([
        settingsStorage.getSettings(),
        settingsStorage.isOnboardingCompleted(),
      ]);
      setSettings(data);
      setIsOnboardingCompleted(completed);
    } catch (error) {
      console.error('[SettingsContext] Failed to load settings:', error);
      setOnboardingError(error?.message || 'Storage error loading user preferences');
      setIsOnboardingCompleted(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const updateSettings = async (updates) => {
    const updated = await settingsStorage.saveSettings(updates);
    setSettings(updated);
    return updated;
  };

  const completeOnboarding = async (initialUpdates = {}) => {
    if (initialUpdates && Object.keys(initialUpdates).length > 0) {
      const merged = await settingsStorage.saveSettings(initialUpdates);
      setSettings({ ...merged, hasCompletedOnboarding: true });
    } else {
      setSettings((prev) => ({ ...prev, hasCompletedOnboarding: true }));
    }
    await settingsStorage.setOnboardingCompleted(true);
    setIsOnboardingCompleted(true);
  };

  const resetAllData = async () => {
    await storageService.clearUserData();
    setSettings(DEFAULT_SETTINGS);
    setIsOnboardingCompleted(false);
  };

  const value = {
    settings,
    loading,
    isOnboardingCompleted,
    onboardingError,
    retryOnboardingCheck: loadSettings,
    updateSettings,
    completeOnboarding,
    resetAllData,
    refreshSettings: loadSettings,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
