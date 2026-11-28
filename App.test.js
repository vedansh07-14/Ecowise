import React from 'react';
import { render, screen } from '@testing-library/react-native';
import App from './App';

describe('EcoWise App Root Smoke Test', () => {
  it('renders the DesignSystemPreviewScreen successfully in App root', async () => {
    await render(<App />);

    expect(screen.getByText('EcoWise Design')).toBeTruthy();
    expect(screen.getByText('PHASE 2 FOUNDATION')).toBeTruthy();
    expect(screen.getByText('WHOLE-HOME AUDIT')).toBeTruthy();
    expect(screen.getByText('88')).toBeTruthy();
    expect(screen.getByText('Status Indicators')).toBeTruthy();
    expect(screen.getByText('Resource Glances')).toBeTruthy();
    expect(screen.getByText('Consumption Tracker')).toBeTruthy();
    expect(screen.getByText('Universal Appliance Cards')).toBeTruthy();
    expect(screen.getByText('Dual Inverter Split AC')).toBeTruthy();
    expect(screen.getByText('Frost-Free Smart Refrigerator')).toBeTruthy();
    expect(screen.getByText('All-Star Smart Washer')).toBeTruthy();
  });
});
