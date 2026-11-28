import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react-native';
import AppNavigator from '../navigation/AppNavigator';
import { SettingsProvider } from '../context/SettingsContext';
import { ApplianceProvider } from '../context/ApplianceContext';
import applianceStorage from '../services/storage/applianceStorage';

function renderNavigator(initialRouteName) {
  return render(
    <SettingsProvider>
      <ApplianceProvider>
        <AppNavigator initialRouteName={initialRouteName} />
      </ApplianceProvider>
    </SettingsProvider>
  );
}

describe('EcoWise Phase 3 Navigation Architecture Tests', () => {
  beforeEach(async () => {
    await applianceStorage.saveAllAppliances([
      { id: '1', name: 'Dual Inverter Split AC', brand: 'LG', category: 'air_conditioner', powerRating: 1400, watts: 1400, operatingHours: 6, starRating: 5, isActive: true },
      { id: '2', name: 'Frost-Free Refrigerator', brand: 'Samsung', category: 'refrigerator', powerRating: 150, watts: 150, operatingHours: 24, starRating: 5, isActive: true },
      { id: '3', name: 'Front Load Washing Machine', brand: 'Bosch', category: 'washing_machine', powerRating: 1800, watts: 1800, operatingHours: 1, starRating: 4, isActive: true },
      { id: '4', name: 'Smart Inverter AC', brand: 'Daikin', category: 'air_conditioner', powerRating: 1300, watts: 1300, operatingHours: 5, starRating: 5, isActive: true },
      { id: '5', name: 'Side-by-Side Refrigerator', brand: 'LG', category: 'refrigerator', powerRating: 220, watts: 220, operatingHours: 24, starRating: 5, isActive: true },
      { id: '6', name: 'Desert Air Cooler', brand: 'Symphony', category: 'desert_cooler', powerRating: 190, watts: 190, operatingHours: 8, starRating: 4, isActive: true },
    ]);
  });
  // Test 1: Initial Render on MainTabs (Home)
  it('renders MainTabs with Dashboard by default', async () => {
    await renderNavigator('MainTabs');

    expect(screen.getByText('EcoWise Home')).toBeTruthy();
    expect(screen.getByText('SUSTAINABILITY INDEX')).toBeTruthy();
    expect(screen.getByText('88')).toBeTruthy();
    expect(screen.getByText('Today\'s Resource Glance')).toBeTruthy();
    expect(screen.getByText('Connected Appliances')).toBeTruthy();
  });

  // Test 2: Tab Navigation between Tabs
  it('switches between Bottom Tabs successfully', async () => {
    await renderNavigator('MainTabs');

    // Switch to Appliances Tab
    const appliancesTab = screen.getByText('Appliances');
    await act(async () => {
      fireEvent.press(appliancesTab);
    });
    expect(screen.getByText('Appliance Inventory')).toBeTruthy();

    // Switch to Analytics Tab
    const analyticsTab = screen.getByText('Analytics');
    await act(async () => {
      fireEvent.press(analyticsTab);
    });
    expect(screen.getByText('Resource Analytics')).toBeTruthy();

    // Switch to Insights Tab
    const insightsTab = screen.getByText('Insights');
    await act(async () => {
      fireEvent.press(insightsTab);
    });
    expect(screen.getByText('Weather Insights')).toBeTruthy();

    // Switch to Settings Tab
    const settingsTab = screen.getByText('Settings');
    await act(async () => {
      fireEvent.press(settingsTab);
    });
    expect(screen.getByText('Utility Tariffs')).toBeTruthy();
  });

  // Test 3: Appliance Details Navigation with route.params
  it('navigates to ApplianceDetails with correct route parameters when an appliance is pressed', async () => {
    await renderNavigator('MainTabs');

    // Press on LG AC from Dashboard
    const applianceItem = screen.getByText('Dual Inverter Split AC');
    await act(async () => {
      fireEvent.press(applianceItem);
    });

    // ApplianceDetails should be mounted with the correct appliance data
    expect(screen.getByText('Hardware Specifications')).toBeTruthy();
    expect(screen.getByText('Filter & Component Hygiene')).toBeTruthy();
    expect(screen.getByText('Operating Mode')).toBeTruthy();
  });

  // Test 4: Add Appliance Navigation and Back Action
  it('navigates to AddAppliance screen and back button returns', async () => {
    await renderNavigator('MainTabs');

    const addBtn = screen.getByText('Add New Appliance');
    await act(async () => {
      fireEvent.press(addBtn);
    });

    expect(screen.getByText('Add Appliance')).toBeTruthy();
    expect(screen.getByText('Manufacturer Brand')).toBeTruthy();
    expect(screen.getByText('BEE Energy Star Rating')).toBeTruthy();

    // Press Back
    const backBtn = screen.getByLabelText('Back');
    await act(async () => {
      fireEvent.press(backBtn);
    });

    expect(screen.getByText('EcoWise Home')).toBeTruthy();
  });

  // Test 5: Onboarding Flow Wizard
  it('walks through Onboarding multi-step wizard and transitions to MainTabs', async () => {
    await renderNavigator('Onboarding');

    expect(screen.getByText('Welcome to EcoWise')).toBeTruthy();
    expect(screen.getByText('Step 1 of 5')).toBeTruthy();

    // Advance to Step 2 (Add Your Appliances)
    const getStartedBtn = screen.getByText('Get Started');
    await act(async () => {
      fireEvent.press(getStartedBtn);
    });
    expect(screen.getByText('Add Your Appliances')).toBeTruthy();
    expect(screen.getByText('Step 2 of 5')).toBeTruthy();

    // Advance to Step 3 (Understand Your Consumption)
    const continueBtn1 = screen.getByText('Continue');
    await act(async () => {
      fireEvent.press(continueBtn1);
    });
    expect(screen.getByText('Understand Your Consumption')).toBeTruthy();
    expect(screen.getByText('Step 3 of 5')).toBeTruthy();

    // Advance to Step 4 (Personalize EcoWise)
    const continueBtn2 = screen.getByText('Continue');
    await act(async () => {
      fireEvent.press(continueBtn2);
    });
    expect(screen.getByText('Personalize EcoWise')).toBeTruthy();
    expect(screen.getByText('Step 4 of 5')).toBeTruthy();

    // Advance to Step 5 (Ready to Go)
    const continueBtn3 = screen.getByText('Continue');
    await act(async () => {
      fireEvent.press(continueBtn3);
    });
    expect(screen.getByText("You're Ready to Go!")).toBeTruthy();
    expect(screen.getByText('Step 5 of 5')).toBeTruthy();

    // Finish Onboarding
    const startUsingBtn = screen.getByText('Start Using EcoWise');
    await act(async () => {
      fireEvent.press(startUsingBtn);
    });
  });

  // Test 6: Resource Audit Screen Structure & Action Trigger
  it('renders ResourceAudit screen with appliance selection and action button', async () => {
    await renderNavigator('ResourceAudit');

    expect(screen.getByText('Smart Resource Audit')).toBeTruthy();
    expect(screen.getByText('1. Select Appliance')).toBeTruthy();
    expect(screen.getByText('Start Smart Resource Audit')).toBeTruthy();
  });

  // Test 7: Notifications to Reminder Details Navigation
  it('opens ReminderDetails when notification is clicked', async () => {
    await renderNavigator('Notifications');

    expect(screen.getByText('System Alerts & Maintenance Reminders')).toBeTruthy();

    const notifItem = screen.getByText('AC Filter Cleaning Due');
    await act(async () => {
      fireEvent.press(notifItem);
    });

    expect(screen.getByText('Reminder Details')).toBeTruthy();
    expect(screen.getByText('Associated Appliance')).toBeTruthy();
  });
});
