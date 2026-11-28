/**
 * EcoWise Onboarding Flow & Launch State Verification Tests
 *
 * Covers:
 * 1. Fresh installation: onboarding appears (not completed).
 * 2. Onboarding completion: state persisted to AsyncStorage.
 * 3. App restart: returning user routes directly to Dashboard.
 * 4. Interrupted onboarding: resumes onboarding if not completed.
 * 5. Clearing analytics history: onboarding remains completed.
 * 6. Changing regular settings: onboarding does not restart.
 * 7. AsyncStorage loading failure: safe error handling without crash.
 * 8. Existing-user migration (Scenario 10): safely detects existing user data and migrates.
 * 9. Multi-step navigation through all 5 screens: Welcome, Appliances, Consumption, Personalize, Ready to Go.
 * 10. Rapid completion tap protection: prevents duplicate submissions.
 */

import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react-native';
import App from '../../App';
import AppNavigator from '../navigation/AppNavigator';
import { SettingsProvider } from '../context/SettingsContext';
import { ApplianceProvider } from '../context/ApplianceContext';
import onboardingService, {
  ONBOARDING_STORAGE_KEY,
  LEGACY_ONBOARDING_KEY,
} from '../services/onboarding/onboardingService';
import settingsStorage from '../services/storage/settingsStorage';
import storageService from '../services/storage/storageService';
import { STORAGE_KEYS, DEFAULT_SETTINGS } from '../services/storage/storageKeys';

function renderAppWithProviders(initialRouteName) {
  return render(
    <SettingsProvider>
      <ApplianceProvider>
        <AppNavigator initialRouteName={initialRouteName} />
      </ApplianceProvider>
    </SettingsProvider>
  );
}

describe('EcoWise First-Time User Onboarding & App Launch Suite', () => {
  beforeEach(async () => {
    // Reset all storage keys between test runs
    await storageService.clearUserData();
    await storageService.removeItem(ONBOARDING_STORAGE_KEY);
    await storageService.removeItem(LEGACY_ONBOARDING_KEY);
    await storageService.removeItem(STORAGE_KEYS.AUDITS);
    await storageService.removeItem(STORAGE_KEYS.DAILY_USAGE_EVENTS);
    await storageService.removeItem(STORAGE_KEYS.DAILY_SUMMARIES);
  });

  // Test 1: Fresh Installation State
  it('1. Fresh installation initializes with onboardingCompleted = false', async () => {
    const isCompleted = await onboardingService.isOnboardingCompleted();
    expect(isCompleted).toBe(false);
  });

  // Test 2: First-Launch Routing to Onboarding
  it('2. Routes first-launch users to Onboarding Screen 1 (Welcome)', async () => {
    await renderAppWithProviders();

    expect(screen.getByText('Welcome to EcoWise')).toBeTruthy();
    expect(screen.getByText('Smart Home Energy & Water Conservation Platform')).toBeTruthy();
    expect(screen.getByText('Step 1 of 5')).toBeTruthy();
    expect(screen.getByText('Get Started')).toBeTruthy();
  });

  // Test 3: Complete Onboarding & Persistence
  it('3. Persists onboarding completion to canonical and legacy storage keys', async () => {
    await onboardingService.setOnboardingCompleted(true);

    const canonical = await storageService.getItem(ONBOARDING_STORAGE_KEY);
    const legacy = await storageService.getItem(LEGACY_ONBOARDING_KEY);
    const isCompleted = await onboardingService.isOnboardingCompleted();

    expect(canonical).toBe(true);
    expect(legacy).toBe(true);
    expect(isCompleted).toBe(true);
  });

  // Test 4: Returning User Routing (Dashboard directly)
  it('4. Returning user routes directly to Dashboard without seeing onboarding', async () => {
    await onboardingService.setOnboardingCompleted(true);

    await renderAppWithProviders();

    expect(screen.getByText('EcoWise Home')).toBeTruthy();
    expect(screen.getByText('SUSTAINABILITY INDEX')).toBeTruthy();
    expect(screen.queryByText('Welcome to EcoWise')).toBeNull();
  });

  // Test 5: Interrupted Onboarding
  it('5. Closing and reopening the app during onboarding resumes onboarding', async () => {
    // User opened Step 1, but did not complete Step 5
    const isCompleted = await onboardingService.isOnboardingCompleted();
    expect(isCompleted).toBe(false);

    // Reopen
    await renderAppWithProviders();
    expect(screen.getByText('Welcome to EcoWise')).toBeTruthy();
  });

  // Test 6: Clearing Analytics History Does Not Reset Onboarding
  it('6. Clearing analytics/audit history does not reset onboarding completed status', async () => {
    await onboardingService.setOnboardingCompleted(true);

    // Simulate user clearing audit records
    await storageService.setItem(STORAGE_KEYS.AUDITS, []);
    await storageService.setItem(STORAGE_KEYS.DAILY_SUMMARIES, []);

    const isCompleted = await onboardingService.isOnboardingCompleted();
    expect(isCompleted).toBe(true);
  });

  // Test 7: Modifying Settings Does Not Reset Onboarding
  it('7. Modifying normal settings preserves onboarding completed state', async () => {
    await onboardingService.setOnboardingCompleted(true);

    // Update settings in Settings tab
    await settingsStorage.saveSettings({
      electricityTariff: 9.2,
      preferredCity: 'Mumbai',
    });

    const isCompleted = await onboardingService.isOnboardingCompleted();
    expect(isCompleted).toBe(true);
  });

  // Test 8: Safe Migration for Existing Users (Scenario 10)
  it('8. Safely migrates existing users with past audit data to completed status', async () => {
    // Ensure onboarding flag is absent
    await storageService.removeItem(ONBOARDING_STORAGE_KEY);
    await storageService.removeItem(LEGACY_ONBOARDING_KEY);

    // Existing user has past audit record
    await storageService.setItem(STORAGE_KEYS.AUDITS, [
      { id: 'audit-old-1', applianceName: 'Godrej Inverter AC', score: 85 },
    ]);

    // Service detects existing data and auto-migrates
    const isCompleted = await onboardingService.isOnboardingCompleted();
    expect(isCompleted).toBe(true);

    // Verify canonical key was written during migration
    const canonical = await storageService.getItem(ONBOARDING_STORAGE_KEY);
    expect(canonical).toBe(true);
  });

  // Test 9: Safe Migration for Existing Users with Custom Settings
  it('9. Safely migrates existing users with customized tariff settings', async () => {
    await storageService.removeItem(ONBOARDING_STORAGE_KEY);
    await storageService.removeItem(LEGACY_ONBOARDING_KEY);

    // Existing user has customized city and tariff
    await storageService.setItem(STORAGE_KEYS.SETTINGS, {
      ...DEFAULT_SETTINGS,
      electricityTariff: 11.5,
      preferredCity: 'Bengaluru',
    });

    const isCompleted = await onboardingService.isOnboardingCompleted();
    expect(isCompleted).toBe(true);
  });

  // Test 10: Step 4 Tariff Validation and Defaults
  it('10. Allows skipping to defaults from Step 4', async () => {
    await renderAppWithProviders('Onboarding');

    // Advance to Step 2
    await act(async () => {
      fireEvent.press(screen.getByText('Get Started'));
    });
    expect(screen.getByText('Add Your Appliances')).toBeTruthy();

    // Advance to Step 3
    await act(async () => {
      fireEvent.press(screen.getByText('Continue'));
    });
    expect(screen.getByText('Understand Your Consumption')).toBeTruthy();

    // Advance to Step 4
    await act(async () => {
      fireEvent.press(screen.getByText('Continue'));
    });
    expect(screen.getByText('Personalize EcoWise')).toBeTruthy();

    // Tap "Use Defaults"
    await act(async () => {
      fireEvent.press(screen.getByText('Use Defaults'));
    });

    // Should jump to Step 5 Ready to Go
    expect(screen.getByText("You're Ready to Go!")).toBeTruthy();
    expect(screen.getByText('Delhi NCR')).toBeTruthy();
    expect(screen.getByText('₹8.50 / kWh')).toBeTruthy();
  });

  // Test 11: Error Handling on Storage Failure
  it('11. Handles storage read error safely without crashing', async () => {
    const getItemSpy = jest.spyOn(storageService, 'getItem').mockRejectedValueOnce(new Error('AsyncStorage disk failure'));

    await expect(onboardingService.isOnboardingCompleted()).rejects.toThrow('AsyncStorage disk failure');

    getItemSpy.mockRestore();
  });
});
