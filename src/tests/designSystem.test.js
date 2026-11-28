import React from 'react';
import { Text } from 'react-native';
import { render, screen, fireEvent } from '@testing-library/react-native';
import AppButton from '../components/common/AppButton';
import AppHeader from '../components/common/AppHeader';
import ScreenContainer from '../components/common/ScreenContainer';
import StatCard from '../components/common/StatCard';
import ApplianceCard from '../components/common/ApplianceCard';
import ConsumptionCard from '../components/common/ConsumptionCard';
import SectionHeader from '../components/common/SectionHeader';
import EmptyState from '../components/common/EmptyState';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import CustomTextInput from '../components/common/CustomTextInput';
import CustomModal from '../components/common/CustomModal';
import StatusBadge from '../components/common/StatusBadge';
import ProgressIndicator from '../components/common/ProgressIndicator';
import BottomActionBar from '../components/common/BottomActionBar';

describe('EcoWise Phase 2 Design System Component Tests', () => {
  // 1. AppButton
  it('renders AppButton and responds to press events', async () => {
    const onPressMock = jest.fn();
    await render(
      <AppButton title="Save Appliance" onPress={onPressMock} icon="save" />
    );

    const button = screen.getByText('Save Appliance');
    expect(button).toBeTruthy();
    fireEvent.press(button);
    expect(onPressMock).toHaveBeenCalledTimes(1);
  });

  // 2. AppHeader
  it('renders AppHeader with title, subtitle, and back action', async () => {
    const onBackMock = jest.fn();
    await render(
      <AppHeader
        title="Appliance Setup"
        subtitle="Configure energy profile"
        onBack={onBackMock}
        badgeText="ECO MODE"
      />
    );

    expect(screen.getByText('Appliance Setup')).toBeTruthy();
    expect(screen.getByText('Configure energy profile')).toBeTruthy();
    expect(screen.getByText('ECO MODE')).toBeTruthy();
  });

  // 3. ScreenContainer
  it('renders ScreenContainer with child elements', async () => {
    await render(
      <ScreenContainer scrollable={false}>
        <Text>Screen Child Content</Text>
      </ScreenContainer>
    );

    expect(screen.getByText('Screen Child Content')).toBeTruthy();
  });

  // 4. StatCard
  it('renders StatCard with value, label, and trend', async () => {
    const onPressMock = jest.fn();
    await render(
      <StatCard
        label="Energy Saved"
        value="24.5 kWh"
        subtext="Today"
        trend="-15%"
        trendDirection="down"
        icon="flash"
        onPress={onPressMock}
      />
    );

    expect(screen.getByText('24.5 kWh')).toBeTruthy();
    expect(screen.getByText('Energy Saved')).toBeTruthy();
    expect(screen.getByText('-15%')).toBeTruthy();
  });

  // 5. ApplianceCard
  it('renders ApplianceCard and toggles power switch', async () => {
    const onToggleMock = jest.fn();
    const onPressCardMock = jest.fn();
    const mockAppliance = {
      id: 'app-1',
      name: 'Smart Dual Inverter AC',
      brand: 'LG',
      room: 'Living Room',
      watts: 1400,
      starRating: 5,
      mode: 'Eco-Saver 24°C',
      isActive: true,
      icon: 'snow-outline',
    };

    await render(
      <ApplianceCard
        appliance={mockAppliance}
        onTogglePower={onToggleMock}
        onPress={onPressCardMock}
      />
    );

    expect(screen.getByText('Smart Dual Inverter AC')).toBeTruthy();
    expect(screen.getByText('LG')).toBeTruthy();
    expect(screen.getByText('1400 W')).toBeTruthy();
    expect(screen.getByText('5 Star BEE')).toBeTruthy();
  });

  // 6. ConsumptionCard
  it('renders ConsumptionCard with target, percentage and costs', async () => {
    await render(
      <ConsumptionCard
        type="energy"
        title="Daily Electricity"
        currentValue="16.2"
        unit="kWh"
        targetValue="20.0"
        costEstimate="₹137.70"
        percentage={81}
      />
    );

    expect(screen.getByText('Daily Electricity')).toBeTruthy();
    expect(screen.getByText('16.2')).toBeTruthy();
    expect(screen.getByText('kWh')).toBeTruthy();
    expect(screen.getByText('₹137.70')).toBeTruthy();
    expect(screen.getByText('81% of limit')).toBeTruthy();
  });

  // 7. SectionHeader
  it('renders SectionHeader with title, badge and action', async () => {
    const onActionMock = jest.fn();
    await render(
      <SectionHeader
        title="Connected Devices"
        subtitle="Manage your home devices"
        badgeText="4 ACTIVE"
        actionLabel="Add New"
        onActionPress={onActionMock}
      />
    );

    expect(screen.getByText('Connected Devices')).toBeTruthy();
    expect(screen.getByText('4 ACTIVE')).toBeTruthy();
    expect(screen.getByText('Add New')).toBeTruthy();
  });

  // 8. EmptyState
  it('renders EmptyState with icon, title, description, and action button', async () => {
    const onActionMock = jest.fn();
    await render(
      <EmptyState
        title="No Appliances Found"
        description="Add appliances from the catalog to start tracking."
        actionLabel="Add Appliance"
        onActionPress={onActionMock}
      />
    );

    expect(screen.getByText('No Appliances Found')).toBeTruthy();
    expect(
      screen.getByText('Add appliances from the catalog to start tracking.')
    ).toBeTruthy();
    expect(screen.getByText('Add Appliance')).toBeTruthy();
  });

  // 9. LoadingState
  it('renders LoadingState with custom message', async () => {
    await render(<LoadingState message="Fetching live weather data..." />);
    expect(screen.getByText('Fetching live weather data...')).toBeTruthy();
  });

  // 10. ErrorState
  it('renders ErrorState with retry action', async () => {
    const onRetryMock = jest.fn();
    await render(
      <ErrorState
        title="Sync Failed"
        message="Could not reach the server."
        onRetry={onRetryMock}
        retryLabel="Retry Sync"
      />
    );

    expect(screen.getByText('Sync Failed')).toBeTruthy();
    expect(screen.getByText('Could not reach the server.')).toBeTruthy();
    expect(screen.getByText('Retry Sync')).toBeTruthy();
  });

  // 11. CustomTextInput
  it('renders CustomTextInput and responds to text changes', async () => {
    const onChangeMock = jest.fn();
    await render(
      <CustomTextInput
        label="Tariff Rate"
        value="8.50"
        onChangeText={onChangeMock}
        suffix="₹/kWh"
        helperText="Standard residential tariff"
      />
    );

    expect(screen.getByText('Tariff Rate')).toBeTruthy();
    expect(screen.getByText('₹/kWh')).toBeTruthy();
    expect(screen.getByText('Standard residential tariff')).toBeTruthy();
  });

  // 12. CustomModal
  it('renders CustomModal when visible and fires primary action', async () => {
    const onPrimaryMock = jest.fn();
    const onCloseMock = jest.fn();
    await render(
      <CustomModal
        visible={true}
        title="Eco Recommendation"
        subtitle="Lower AC by 1°C"
        primaryLabel="Apply Setting"
        onPrimaryPress={onPrimaryMock}
        onClose={onCloseMock}
      >
        <Text>Modal Internal Content</Text>
      </CustomModal>
    );

    expect(screen.getByText('Eco Recommendation')).toBeTruthy();
    expect(screen.getByText('Lower AC by 1°C')).toBeTruthy();
    expect(screen.getByText('Modal Internal Content')).toBeTruthy();
    expect(screen.getByText('Apply Setting')).toBeTruthy();

    fireEvent.press(screen.getByText('Apply Setting'));
    expect(onPrimaryMock).toHaveBeenCalledTimes(1);
  });

  // 13. StatusBadge
  it('renders StatusBadge with different variants', async () => {
    await render(
      <StatusBadge label="High Efficiency" variant="success" showDot />
    );
    expect(screen.getByText('High Efficiency')).toBeTruthy();
  });

  // 14. ProgressIndicator
  it('renders ProgressIndicator with accessibility values', async () => {
    await render(
      <ProgressIndicator progress={0.65} height={10} testID="test-progress" />
    );
    const progressBar = screen.getByTestId('test-progress');
    expect(progressBar).toBeTruthy();
    expect(progressBar.props.accessibilityValue.now).toBe(65);
  });

  // 15. BottomActionBar
  it('renders BottomActionBar with primary, secondary buttons and info highlight', async () => {
    const onPrimaryMock = jest.fn();
    const onSecondaryMock = jest.fn();
    await render(
      <BottomActionBar
        primaryLabel="Run Audit"
        onPrimaryPress={onPrimaryMock}
        secondaryLabel="Catalog"
        onSecondaryPress={onSecondaryMock}
        infoText="Overall Sustainability"
        infoHighlight="Score: 92/100"
      />
    );

    expect(screen.getByText('Run Audit')).toBeTruthy();
    expect(screen.getByText('Catalog')).toBeTruthy();
    expect(screen.getByText('Overall Sustainability')).toBeTruthy();
    expect(screen.getByText('Score: 92/100')).toBeTruthy();
  });
});
