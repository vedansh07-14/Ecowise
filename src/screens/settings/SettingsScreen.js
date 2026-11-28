import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  COLORS,
  TYPOGRAPHY,
  SPACING,
  BORDER_RADIUS,
  SHADOWS,
} from '../../constants/theme';
import ScreenContainer from '../../components/common/ScreenContainer';
import AppHeader from '../../components/common/AppHeader';
import SectionHeader from '../../components/common/SectionHeader';
import CustomTextInput from '../../components/common/CustomTextInput';
import AppButton from '../../components/common/AppButton';
import { useSettings } from '../../context/SettingsContext';
import { useAppliances } from '../../context/ApplianceContext';

export default function SettingsScreen({ navigation }) {
  const { settings, updateSettings, resetAllData } = useSettings();
  const { refreshAppliances } = useAppliances();

  const [electricityTariff, setElectricityTariff] = useState(String(settings?.electricityTariff ?? '8.50'));
  const [waterTariff, setWaterTariff] = useState(String(settings?.waterTariff ?? '25.00'));
  const [occupants, setOccupants] = useState(String(settings?.occupants ?? '3'));
  const [preferredCity, setPreferredCity] = useState(settings?.preferredCity || 'Delhi');

  useEffect(() => {
    if (settings) {
      setElectricityTariff(String(settings.electricityTariff ?? '8.50'));
      setWaterTariff(String(settings.waterTariff ?? '25.00'));
      setOccupants(String(settings.occupants ?? '3'));
      setPreferredCity(settings.preferredCity || 'Delhi');
    }
  }, [settings]);

  const handleSaveTariff = async () => {
    try {
      await updateSettings({
        electricityTariff: parseFloat(electricityTariff) || 8.5,
        waterTariff: parseFloat(waterTariff) || 25.0,
        occupants: parseInt(occupants, 10) || 3,
        preferredCity: preferredCity.trim() || 'Delhi',
      });
      Alert.alert('Settings Saved', 'Tariffs, household configuration, and preferred city updated.');
    } catch (err) {
      Alert.alert('Error', 'Failed to save settings: ' + err.message);
    }
  };

  const handleResetData = () => {
    Alert.alert(
      'Reset Data',
      'This will reset your custom telemetry to factory default values. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            try {
              await resetAllData();
              await refreshAppliances();
              Alert.alert('Reset Complete', 'Local data restored to defaults.');
            } catch (err) {
              Alert.alert('Error', 'Failed to reset data: ' + err.message);
            }
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Settings"
        subtitle="Household & Energy Tariffs"
        badgeText="PREFERENCES"
      />

      {/* Household & Tariff Configuration Card */}
      <SectionHeader
        title="Utility Tariffs"
        subtitle="Defines accurate rupee cost conversion formulas"
      />
      <View style={[styles.card, SHADOWS.card]}>
        <CustomTextInput
          label="Electricity Rate (₹ per kWh)"
          value={electricityTariff}
          onChangeText={setElectricityTariff}
          placeholder="8.50"
          keyboardType="numeric"
          leftIcon="flash-outline"
          suffix="₹/kWh"
          helperText="Standard residential per-unit power rate"
        />

        <CustomTextInput
          label="Water Tariff (₹ per 1,000 Liters)"
          value={waterTariff}
          onChangeText={setWaterTariff}
          placeholder="25.00"
          keyboardType="numeric"
          leftIcon="water-outline"
          suffix="₹/kL"
          helperText="Municipal or tanker supply rate"
        />

        <CustomTextInput
          label="Family Occupants"
          value={occupants}
          onChangeText={setOccupants}
          placeholder="3"
          keyboardType="numeric"
          leftIcon="people-outline"
          suffix="Persons"
        />

        <CustomTextInput
          label="Preferred City (Weather Telemetry)"
          value={preferredCity}
          onChangeText={setPreferredCity}
          placeholder="e.g. Delhi, Mumbai, Bengaluru"
          leftIcon="location-outline"
          helperText="Syncs real-time climate data for weather-adaptive algorithms"
        />

        <AppButton
          title="Save Tariff Configuration"
          icon="save-outline"
          variant="primary"
          size="md"
          onPress={handleSaveTariff}
        />
      </View>

      {/* Navigation Shortcuts */}
      <SectionHeader
        title="System Diagnostics & Onboarding"
        subtitle="Quick access to setup workflows"
      />
      <View style={styles.actionsBlock}>
        <AppButton
          title="Re-run Onboarding Flow"
          icon="refresh-outline"
          variant="secondary"
          size="md"
          onPress={() => navigation.navigate('Onboarding')}
        />

        <AppButton
          title="Run Smart Resource Audit"
          icon="shield-checkmark-outline"
          variant="secondary"
          size="md"
          onPress={() => navigation.navigate('ResourceAudit')}
        />

        <AppButton
          title="View Weather Climate Sync"
          icon="partly-sunny-outline"
          variant="secondary"
          size="md"
          onPress={() => navigation.navigate('WeatherInsights')}
        />

        <AppButton
          title="Reset Application Data"
          icon="trash-outline"
          variant="danger"
          size="md"
          onPress={handleResetData}
        />
      </View>

      {/* About Box */}
      <View style={styles.aboutBox}>
        <Text style={styles.aboutTitle}>EcoWise v1.0.0</Text>
        <Text style={styles.aboutText}>
          Smart Home Energy and Water Conservation Platform.
          Built with React Native & Expo Managed Workflow.
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.lg,
  },
  actionsBlock: {
    gap: 10,
    marginBottom: SPACING.xl,
  },
  aboutBox: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
    marginBottom: SPACING.xxl,
  },
  aboutTitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.forestDeep,
    marginBottom: 4,
  },
  aboutText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textMuted,
    textAlign: 'center',
    maxWidth: 280,
    lineHeight: 17,
  },
});
