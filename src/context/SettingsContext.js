import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import settingsStorage from '../services/storage/settingsStorage';
import storageService from '../services/storage/storageService';
import { DEFAULT_SETTINGS } from '../services/storage/storageKeys';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const loadSettings = useCallback(async () => {
    try {
      setLoading(true);
      const data = await settingsStorage.getSettings();
      setSettings(data);
    } catch (error) {
      console.error('[SettingsContext] Failed to load settings:', error);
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

  const completeOnboarding = async () => {
    await settingsStorage.setOnboardingCompleted(true);
    setSettings((prev) => ({ ...prev, hasCompletedOnboarding: true }));
  };

  const resetAllData = async () => {
    await storageService.clearUserData();
    setSettings(DEFAULT_SETTINGS);
  };

  const value = {
    settings,
    loading,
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
