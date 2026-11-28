import React from 'react';
import { render, screen } from '@testing-library/react-native';
import App from './App';

describe('EcoWise App Root Navigation Smoke Test', () => {
  it('renders the Root Navigation with MainTabs and Dashboard successfully', async () => {
    await render(<App />);

    expect(screen.getByText('EcoWise Home')).toBeTruthy();
    expect(screen.getByText('SUSTAINABILITY INDEX')).toBeTruthy();
    expect(screen.getByText('Today\'s Resource Glance')).toBeTruthy();
    expect(screen.getByText('Connected Appliances')).toBeTruthy();
    expect(screen.getByText('Dual Inverter Split AC')).toBeTruthy();
    expect(screen.getByText('Frost-Free Smart Refrigerator')).toBeTruthy();
    expect(screen.getByText('All-Star Eco Washer')).toBeTruthy();
  });
});
