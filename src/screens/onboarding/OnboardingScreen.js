import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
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
import AppButton from '../../components/common/AppButton';
import CustomTextInput from '../../components/common/CustomTextInput';
import ProgressIndicator from '../../components/common/ProgressIndicator';
import { CITIES } from '../../data/mockData';
import { useSettings } from '../../context/SettingsContext';

const STEPS = [
  { key: 'welcome', title: 'Welcome to EcoWise', subtitle: 'Smart Resource Conservation' },
  { key: 'intro', title: 'How It Works', subtitle: 'Energy, Water & Weather Synergy' },
  { key: 'household', title: 'Household Profile', subtitle: 'Tailor calculations to your home' },
  { key: 'tariff', title: 'Utility Tariffs', subtitle: 'Accurate rupee cost tracking' },
  { key: 'city', title: 'Select Location', subtitle: 'Weather-adaptive appliance intelligence' },
];

export default function OnboardingScreen({ navigation }) {
  const { updateSettings, completeOnboarding } = useSettings();
  const [currentStep, setCurrentStep] = useState(0);

  // Form State
  const [occupants, setOccupants] = useState('3');
  const [dwellingType, setDwellingType] = useState('Apartment');
  const [electricityRate, setElectricityRate] = useState('8.50');
  const [waterRate, setWaterRate] = useState('25.00');
  const [selectedCity, setSelectedCity] = useState(CITIES[0].name);

  // Validation Errors
  const [errors, setErrors] = useState({});

  const handleNext = () => {
    // Validate current step
    if (currentStep === 2) {
      if (!occupants || isNaN(occupants) || parseInt(occupants, 10) <= 0) {
        setErrors({ occupants: 'Please enter a valid number of occupants (e.g. 3)' });
        return;
      }
      setErrors({});
    } else if (currentStep === 3) {
      if (!electricityRate || isNaN(electricityRate) || parseFloat(electricityRate) <= 0) {
        setErrors({ electricityRate: 'Enter a valid rate in ₹/kWh (e.g. 8.50)' });
        return;
      }
      setErrors({});
    }

    if (currentStep < STEPS.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      finishOnboarding();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setErrors({});
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleSkip = () => {
    finishOnboarding();
  };

  const finishOnboarding = async () => {
    try {
      await updateSettings({
        occupants: parseInt(occupants, 10) || 3,
        dwellingType,
        electricityTariff: parseFloat(electricityRate) || 8.5,
        waterTariff: parseFloat(waterRate) || 25.0,
        preferredCity: selectedCity,
      });
      await completeOnboarding();
    } catch (err) {
      console.warn('Failed to save onboarding settings:', err);
    }
    navigation.replace('MainTabs');
  };

  const stepProgress = (currentStep + 1) / STEPS.length;

  return (
    <ScreenContainer scrollable style={styles.container}>
      {/* Top Navigation Row: Back / Step Count / Skip */}
      <View style={styles.topNav}>
        {currentStep > 0 ? (
          <Pressable
            onPress={handleBack}
            style={({ pressed }) => [
              styles.navBtn,
              pressed && styles.pressed,
            ]}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <Ionicons name="arrow-back" size={20} color={COLORS.forestDeep} />
          </Pressable>
        ) : (
          <View style={styles.navPlaceholder} />
        )}

        <View style={styles.stepBadge}>
          <Text style={styles.stepBadgeText}>
            Step {currentStep + 1} of {STEPS.length}
          </Text>
        </View>

        {currentStep < STEPS.length - 1 ? (
          <Pressable
            onPress={handleSkip}
            style={({ pressed }) => [
              styles.skipBtn,
              pressed && styles.pressed,
            ]}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
          >
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        ) : (
          <View style={styles.navPlaceholder} />
        )}
      </View>

      {/* Progress Bar */}
      <View style={styles.progressWrapper}>
        <ProgressIndicator progress={stepProgress} color={COLORS.emeraldVibrant} height={6} />
      </View>

      {/* Step Heading */}
      <View style={styles.headerBlock}>
        <Text style={styles.title}>{STEPS[currentStep].title}</Text>
        <Text style={styles.subtitle}>{STEPS[currentStep].subtitle}</Text>
      </View>

      {/* Step Content */}
      <View style={styles.contentCard}>
        {/* Step 0: Welcome */}
        {currentStep === 0 && (
          <View style={styles.stepContainer}>
            <View style={styles.heroIconCircle}>
              <Ionicons name="leaf" size={44} color={COLORS.emeraldVibrant} />
            </View>
            <Text style={styles.bodyText}>
              EcoWise empowers households to cut electricity and water consumption
              across air conditioners, refrigerators, washing machines, and desert coolers.
            </Text>
            <View style={styles.featureList}>
              <View style={styles.featureItem}>
                <Ionicons name="flash-outline" size={18} color={COLORS.solarAmber} />
                <Text style={styles.featureText}>Real-time energy telemetry and peak tariff alerts</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="water-outline" size={18} color={COLORS.waterBlue} />
                <Text style={styles.featureText}>Water cycle conservation and RO reject harvesting</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="partly-sunny-outline" size={18} color={COLORS.emerald} />
                <Text style={styles.featureText}>Weather-adaptive evaporative cooler efficiency triggers</Text>
              </View>
            </View>
          </View>
        )}

        {/* Step 1: Introduction */}
        {currentStep === 1 && (
          <View style={styles.stepContainer}>
            <View style={[styles.heroIconCircle, { backgroundColor: COLORS.waterBlueLight }]}>
              <Ionicons name="git-network-outline" size={42} color={COLORS.waterBlue} />
            </View>
            <Text style={styles.bodyText}>
              Universal multi-brand compatibility: Connect Samsung, LG, Godrej,
              Whirlpool, Daikin, Voltas, and generic appliances seamlessly.
            </Text>
            <View style={styles.highlightBox}>
              <Text style={styles.highlightTitle}>BEE Star Rating Aware</Text>
              <Text style={styles.highlightText}>
                EcoWise compares your appliance fleet against Bureau of Energy Efficiency
                baselines to identify phantom load and high-drain units.
              </Text>
            </View>
          </View>
        )}

        {/* Step 2: Household Setup */}
        {currentStep === 2 && (
          <View style={styles.stepContainer}>
            <CustomTextInput
              label="Household Occupants"
              value={occupants}
              onChangeText={(text) => {
                setOccupants(text);
                setErrors({});
              }}
              placeholder="e.g. 4"
              keyboardType="numeric"
              leftIcon="people-outline"
              suffix="Persons"
              helperText="Used to normalize per-capita daily energy and water quotas"
              errorText={errors.occupants}
            />

            <Text style={styles.inputGroupLabel}>Dwelling Type</Text>
            <View style={styles.pillSelectorRow}>
              {['Apartment', 'Independent Villa', 'Row House'].map((type) => {
                const isSelected = dwellingType === type;
                return (
                  <Pressable
                    key={type}
                    onPress={() => setDwellingType(type)}
                    style={[
                      styles.choicePill,
                      isSelected && styles.choicePillActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.choicePillText,
                        isSelected && styles.choicePillTextActive,
                      ]}
                    >
                      {type}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {/* Step 3: Tariff Setup */}
        {currentStep === 3 && (
          <View style={styles.stepContainer}>
            <CustomTextInput
              label="Electricity Unit Tariff"
              value={electricityRate}
              onChangeText={(text) => {
                setElectricityRate(text);
                setErrors({});
              }}
              placeholder="e.g. 8.50"
              keyboardType="numeric"
              leftIcon="cash-outline"
              suffix="₹ / kWh"
              helperText="Average domestic power cost per unit in your region"
              errorText={errors.electricityRate}
            />

            <CustomTextInput
              label="Water Supply Tariff"
              value={waterRate}
              onChangeText={setWaterRate}
              placeholder="e.g. 25.00"
              keyboardType="numeric"
              leftIcon="water-outline"
              suffix="₹ / 1,000L"
              helperText="Municipal or tanker water cost per 1,000 Liters"
            />
          </View>
        )}

        {/* Step 4: City Selection */}
        {currentStep === 4 && (
          <View style={styles.stepContainer}>
            <Text style={styles.inputGroupLabel}>Select Your Weather Zone</Text>
            <Text style={styles.groupSublabel}>
              Supplies outdoor temperature & relative humidity data via Open-Meteo
            </Text>

            <View style={styles.cityGrid}>
              {CITIES.map((city) => {
                const isSelected = selectedCity === city.name;
                return (
                  <Pressable
                    key={city.name}
                    onPress={() => setSelectedCity(city.name)}
                    style={[
                      styles.cityCard,
                      isSelected && styles.cityCardActive,
                    ]}
                  >
                    <Ionicons
                      name="location"
                      size={16}
                      color={isSelected ? COLORS.emeraldVibrant : COLORS.textMuted}
                    />
                    <View style={styles.cityTextCol}>
                      <Text
                        style={[
                          styles.cityName,
                          isSelected && styles.cityNameActive,
                        ]}
                      >
                        {city.name}
                      </Text>
                      <Text style={styles.cityClimate}>{city.climate}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
      </View>

      {/* Footer Action Buttons */}
      <View style={styles.footer}>
        <AppButton
          title={currentStep === STEPS.length - 1 ? 'Go to Dashboard' : 'Continue'}
          icon={currentStep === STEPS.length - 1 ? 'rocket-outline' : 'arrow-forward'}
          iconPosition="right"
          variant="primary"
          size="lg"
          onPress={handleNext}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.canvas,
  },
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  navBtn: {
    width: 38,
    height: 38,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.cardBg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  navPlaceholder: {
    width: 38,
  },
  stepBadge: {
    backgroundColor: COLORS.cardBg,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  stepBadgeText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.forestDeep,
    letterSpacing: 0.4,
  },
  skipBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  skipText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textTertiary,
  },
  pressed: {
    opacity: 0.7,
  },
  progressWrapper: {
    marginBottom: SPACING.lg,
  },
  headerBlock: {
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: TYPOGRAPHY.sizes.xxl,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.sizes.md,
    color: COLORS.textTertiary,
    marginTop: 4,
  },
  contentCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.xl,
    ...SHADOWS.card,
  },
  stepContainer: {
    minHeight: 280,
  },
  heroIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.emeraldLight,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  bodyText: {
    fontSize: TYPOGRAPHY.sizes.md,
    color: COLORS.textSecondary,
    lineHeight: 23,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  featureList: {
    gap: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.canvas,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    gap: 10,
  },
  featureText: {
    fontSize: TYPOGRAPHY.sizes.xs + 1,
    fontWeight: TYPOGRAPHY.weights.medium,
    color: COLORS.textPrimary,
    flex: 1,
  },
  highlightBox: {
    backgroundColor: COLORS.emeraldLight,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
  },
  highlightTitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.forestDeep,
    marginBottom: 4,
  },
  highlightText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  inputGroupLabel: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  groupSublabel: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textMuted,
    marginBottom: 12,
  },
  pillSelectorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  choicePill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.canvas,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  choicePillActive: {
    backgroundColor: COLORS.forestPrimary,
    borderColor: COLORS.forestPrimary,
  },
  choicePillText: {
    fontSize: TYPOGRAPHY.sizes.xs + 1,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textSecondary,
  },
  choicePillTextActive: {
    color: COLORS.textInverse,
  },
  cityGrid: {
    gap: 8,
  },
  cityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.canvas,
    padding: 12,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.borderSubtle,
    gap: 10,
  },
  cityCardActive: {
    borderColor: COLORS.emeraldVibrant,
    backgroundColor: COLORS.emeraldLight,
  },
  cityTextCol: {
    flex: 1,
  },
  cityName: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
  },
  cityNameActive: {
    color: COLORS.forestDeep,
  },
  cityClimate: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  footer: {
    marginBottom: SPACING.xl,
  },
});
