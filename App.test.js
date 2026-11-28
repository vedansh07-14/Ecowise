import React from 'react';
import { render, screen } from '@testing-library/react-native';
import App from './App';

describe('EcoWise Application Smoke Test', () => {
  it('renders the EcoWise title and welcome messaging correctly', async () => {
    await render(<App />);

    expect(screen.getByText('EcoWise')).toBeTruthy();
    expect(screen.getByText('SMART RESOURCE CONSERVATION')).toBeTruthy();
    expect(screen.getByText('Universal Appliance Engine Active')).toBeTruthy();
    expect(screen.getByText('Energy Saved')).toBeTruthy();
    expect(screen.getByText('Water Saved')).toBeTruthy();
  });
});
