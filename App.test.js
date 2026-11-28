import React from 'react';
import { render, screen, act } from '@testing-library/react-native';
import App from './App';
import onboardingService from './src/services/onboarding/onboardingService';

describe('EcoWise App Root Navigation Smoke Test', () => {
  beforeEach(async () => {
    await onboardingService.resetOnboarding();
  });

  it('routes first-time user to Onboarding flow on fresh launch', async () => {
    await render(<App />);

    expect(screen.getByText('Welcome to EcoWise')).toBeTruthy();
    expect(screen.getByText('Smart Home Energy & Water Conservation Platform')).toBeTruthy();
    expect(screen.getByText('Get Started')).toBeTruthy();
    expect(screen.getByText('Step 1 of 5')).toBeTruthy();
  });

  it('routes returning user directly to MainTabs Dashboard on app launch', async () => {
    await onboardingService.setOnboardingCompleted(true);

    await render(<App />);

    expect(screen.getByText('EcoWise Home')).toBeTruthy();
    expect(screen.getByText('SUSTAINABILITY INDEX')).toBeTruthy();
    expect(screen.getByText("Today's Resource Glance")).toBeTruthy();
    expect(screen.getByText('Connected Appliances')).toBeTruthy();
  });
});
