import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  ScrollView,
  Switch,
  ActivityIndicator,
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

const TOTAL_STEPS = 5;

export default function OnboardingScreen({ navigation }) {
  const { completeOnboarding } = useSettings();
  const [currentStep, setCurrentStep] = useState(1);

  // Form Configuration State
  const [selectedCity, setSelectedCity] = useState('Delhi NCR');
  const [electricityTariff, setElectricityTariff] = useState('8.50');
  const [waterTariff, setWaterTariff] = useState('25.00');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  // Submission State (Prevents rapid duplicate taps)
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Step Progress (1 to 5)
  const progressRatio = currentStep / TOTAL_STEPS;

  const handleNext = () => {
    setErrorMsg('');
    if (currentStep === 4) {
      // Validate tariffs
      const eRate = parseFloat(electricityTariff);
      if (isNaN(eRate) || eRate <= 0) {
        setErrorMsg('Please enter a valid electricity tariff greater than 0.');
        return;
      }
      const wRate = parseFloat(waterTariff);
      if (isNaN(wRate) || wRate < 0) {
        setErrorMsg('Please enter a valid water tariff.');
        return;
      }
    }

    if (currentStep < TOTAL_STEPS) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setErrorMsg('');
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleSkipToDefaults = () => {
    setSelectedCity('Delhi NCR');
    setElectricityTariff('8.50');
    setWaterTariff('25.00');
    setNotificationsEnabled(true);
    setCurrentStep(5);
  };

  const handleFinishOnboarding = async () => {
    if (isSubmitting) return;
    try {
      setIsSubmitting(true);
      setErrorMsg('');

      const cleanSettings = {
        preferredCity: selectedCity || 'Delhi NCR',
        electricityTariff: parseFloat(electricityTariff) || 8.5,
        waterTariff: parseFloat(waterTariff) || 25.0,
        notificationsEnabled: Boolean(notificationsEnabled),
        hasCompletedOnboarding: true,
      };

      await completeOnboarding(cleanSettings);

      // Navigate to MainTabs if navigator replacement is available
      if (navigation?.replace) {
        navigation.replace('MainTabs');
      } else if (navigation?.navigate) {
        navigation.navigate('MainTabs');
      }
    } catch (err) {
      console.error('[OnboardingScreen] Error finishing onboarding:', err);
      setErrorMsg('Failed to save preferences. Please tap retry.');
      setIsSubmitting(false);
    }
  };

  return (
    <ScreenContainer scrollable style={styles.container}>
      {/* Top Header Row with Back Button, Step Indicator & Skip */}
      <View style={styles.topBar}>
        {currentStep > 1 ? (
          <Pressable
            onPress={handleBack}
            disabled={isSubmitting}
            style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons name="arrow-back" size={20} color={COLORS.forestDeep} />
          </Pressable>
        ) : (
          <View style={styles.navPlaceholder} />
        )}

        <View style={styles.stepBadge}>
          <Text style={styles.stepBadgeText}>Step {currentStep} of {TOTAL_STEPS}</Text>
        </View>

        {currentStep === 4 ? (
          <Pressable
            onPress={handleSkipToDefaults}
            disabled={isSubmitting}
            style={({ pressed }) => [styles.skipBtn, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Text style={styles.skipBtnText}>Use Defaults</Text>
          </Pressable>
        ) : (
          <View style={styles.navPlaceholder} />
        )}
      </View>

      {/* Progress Track */}
      <View style={styles.progressRow}>
        <ProgressIndicator progress={progressRatio} color={COLORS.emerald} height={6} />
      </View>

      {/* Screen 1: Welcome to EcoWise */}
      {currentStep === 1 && (
        <View style={styles.stepContent}>
          <View style={styles.heroIconBox}>
            <Ionicons name="leaf" size={48} color={COLORS.emerald} />
          </View>

          <View style={styles.titleBlock}>
            <View style={styles.badgePill}>
              <Ionicons name="sparkles" size={13} color={COLORS.emerald} />
              <Text style={styles.badgePillText}>GODREJ APPLIANCES 2024</Text>
            </View>
            <Text style={styles.mainTitle}>Welcome to EcoWise</Text>
            <Text style={styles.mainSubtitle}>
              Smart Home Energy & Water Conservation Platform
            </Text>
          </View>

          <View style={styles.featureCardsStack}>
            <View style={[styles.featureCard, SHADOWS.card]}>
              <View style={[styles.iconCircle, { backgroundColor: COLORS.emeraldLight }]}>
                <Ionicons name="flash-outline" size={22} color={COLORS.forestMid} />
              </View>
              <View style={styles.featureCardText}>
                <Text style={styles.featureTitle}>Track Resource Footprints</Text>
                <Text style={styles.featureDesc}>
                  Monitor estimated kilowatt-hours (kWh) and water liters across all your domestic appliances.
                </Text>
              </View>
            </View>

            <View style={[styles.featureCard, SHADOWS.card]}>
              <View style={[styles.iconCircle, { backgroundColor: COLORS.solarAmberLight }]}>
                <Ionicons name="partly-sunny-outline" size={22} color={COLORS.solarAmber} />
              </View>
              <View style={styles.featureCardText}>
                <Text style={styles.featureTitle}>Weather-Adaptive Intelligence</Text>
                <Text style={styles.featureDesc}>
                  Real-time Open-Meteo atmospheric climate synchronization for smart evaporative and cooling advisories.
                </Text>
              </View>
            </View>

            <View style={[styles.featureCard, SHADOWS.card]}>
              <View style={[styles.iconCircle, { backgroundColor: COLORS.waterBlueLight }]}>
                <Ionicons name="cash-outline" size={22} color={COLORS.waterBlue} />
              </View>
              <View style={styles.featureCardText}>
                <Text style={styles.featureTitle}>Rupee Savings Analytics</Text>
                <Text style={styles.featureDesc}>
                  Convert energy and water conservation directly into estimated utility bill savings in ₹.
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.footerAction}>
            <AppButton
              title="Get Started"
              icon="arrow-forward"
              variant="primary"
              size="lg"
              onPress={handleNext}
            />
          </View>
        </View>
      )}

      {/* Screen 2: Add Your Appliances */}
      {currentStep === 2 && (
        <View style={styles.stepContent}>
          <View style={styles.titleBlock}>
            <Text style={styles.mainTitle}>Add Your Appliances</Text>
            <Text style={styles.mainSubtitle}>
              Universal support for the four major household appliances
            </Text>
          </View>

          <View style={styles.applianceGrid}>
            <View style={[styles.applianceItemCard, SHADOWS.card]}>
              <Ionicons name="snow-outline" size={28} color={COLORS.waterBlue} />
              <Text style={styles.applianceItemTitle}>Refrigerators</Text>
              <Text style={styles.applianceItemSub}>Frost-Free & Direct Cool</Text>
            </View>

            <View style={[styles.applianceItemCard, SHADOWS.card]}>
              <Ionicons name="thermometer-outline" size={28} color={COLORS.solarAmber} />
              <Text style={styles.applianceItemTitle}>Air Conditioners</Text>
              <Text style={styles.applianceItemSub}>Inverter & Split Units</Text>
            </View>

            <View style={[styles.applianceItemCard, SHADOWS.card]}>
              <Ionicons name="water-outline" size={28} color={COLORS.emerald} />
              <Text style={styles.applianceItemTitle}>Washing Machines</Text>
              <Text style={styles.applianceItemSub}>Front & Top Load</Text>
            </View>

            <View style={[styles.applianceItemCard, SHADOWS.card]}>
              <Ionicons name="swap-horizontal-outline" size={28} color={COLORS.forestMid} />
              <Text style={styles.applianceItemTitle}>Desert Coolers</Text>
              <Text style={styles.applianceItemSub}>Evaporative Cooling</Text>
            </View>
          </View>

          <View style={[styles.infoBanner, SHADOWS.card]}>
            <Ionicons name="camera-outline" size={22} color={COLORS.forestMid} />
            <View style={styles.infoBannerText}>
              <Text style={styles.infoBannerTitle}>Smart BEE Label Scanner</Text>
              <Text style={styles.infoBannerDesc}>
                Add appliances instantly using your camera to scan BEE Star Rating labels, search our verified 32+ appliance catalogue, or enter specs manually.
              </Text>
            </View>
          </View>

          <View style={styles.footerAction}>
            <AppButton
              title="Continue"
              icon="arrow-forward"
              variant="primary"
              size="lg"
              onPress={handleNext}
            />
          </View>
        </View>
      )}

      {/* Screen 3: Understand Your Consumption */}
      {currentStep === 3 && (
        <View style={styles.stepContent}>
          <View style={styles.titleBlock}>
            <Text style={styles.mainTitle}>Understand Your Consumption</Text>
            <Text style={styles.mainSubtitle}>
              Transparent resource calculations and financial forecasting
            </Text>
          </View>

          <View style={[styles.metricsPreviewCard, SHADOWS.card]}>
            <View style={styles.metricPreviewCol}>
              <Ionicons name="flash" size={24} color={COLORS.solarAmber} />
              <Text style={styles.metricVal}>kWh</Text>
              <Text style={styles.metricLbl}>Electricity</Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.metricPreviewCol}>
              <Ionicons name="water" size={24} color={COLORS.waterBlue} />
              <Text style={styles.metricVal}>Liters</Text>
              <Text style={styles.metricLbl}>Water Volume</Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.metricPreviewCol}>
              <Ionicons name="wallet-outline" size={24} color={COLORS.emerald} />
              <Text style={styles.metricVal}>₹ INR</Text>
              <Text style={styles.metricLbl}>Bill Estimate</Text>
            </View>
          </View>

          <View style={[styles.transparencyBox, SHADOWS.card]}>
            <View style={styles.transparencyHeader}>
              <Ionicons name="shield-checkmark-outline" size={20} color={COLORS.forestMid} />
              <Text style={styles.transparencyTitle}>Estimate Transparency</Text>
            </View>
            <Text style={styles.transparencyText}>
              EcoWise calculates resource consumption mathematically using manufacturer wattage, BEE star efficiency ratings, ambient weather telemetry, and your operating hours.
            </Text>
            <Text style={[styles.transparencyText, { marginTop: 8 }]}>
              EcoWise provides scientific estimates and does not claim physical hardware smart meter measurements without external telemetry devices.
            </Text>
          </View>

          <View style={styles.footerAction}>
            <AppButton
              title="Continue"
              icon="arrow-forward"
              variant="primary"
              size="lg"
              onPress={handleNext}
            />
          </View>
        </View>
      )}

      {/* Screen 4: Personalize EcoWise */}
      {currentStep === 4 && (
        <View style={styles.stepContent}>
          <View style={styles.titleBlock}>
            <Text style={styles.mainTitle}>Personalize EcoWise</Text>
            <Text style={styles.mainSubtitle}>
              Configure your location and tariffs for accurate rupee estimates
            </Text>
          </View>

          {/* City Selection */}
          <Text style={styles.sectionLabel}>Preferred City (For Weather Sync)</Text>
          <View style={styles.cityChipsWrap}>
            {CITIES.slice(0, 6).map((city) => {
              const isSelected = selectedCity === city.name;
              return (
                <Pressable
                  key={city.name}
                  onPress={() => setSelectedCity(city.name)}
                  style={[
                    styles.cityChip,
                    isSelected ? styles.cityChipActive : styles.cityChipInactive,
                  ]}
                  accessibilityRole="button"
                >
                  <Text
                    style={[
                      styles.cityChipText,
                      isSelected ? styles.cityChipTextActive : styles.cityChipTextInactive,
                    ]}
                  >
                    {city.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Tariffs */}
          <View style={styles.tariffInputsRow}>
            <View style={styles.inputCol}>
              <CustomTextInput
                label="Electricity Tariff (₹/kWh)"
                value={electricityTariff}
                onChangeText={setElectricityTariff}
                keyboardType="numeric"
                placeholder="8.50"
                helperText="Avg ₹6.50 – ₹9.50"
              />
            </View>
            <View style={styles.inputCol}>
              <CustomTextInput
                label="Water Tariff (₹/1000L)"
                value={waterTariff}
                onChangeText={setWaterTariff}
                keyboardType="numeric"
                placeholder="25.00"
                helperText="Avg ₹20 – ₹35"
              />
            </View>
          </View>

          {/* Notification Switch */}
          <View style={[styles.notificationCard, SHADOWS.card]}>
            <View style={styles.notifTextCol}>
              <Text style={styles.notifTitle}>Conservation & Maintenance Alerts</Text>
              <Text style={styles.notifSub}>
                Get timely reminders for filter cleaning, coil maintenance, and seasonal efficiency tips.
              </Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: COLORS.borderMedium, true: COLORS.emerald }}
              thumbColor={COLORS.white}
            />
          </View>

          {errorMsg ? (
            <Text style={styles.errorBanner}>{errorMsg}</Text>
          ) : null}

          <View style={styles.footerAction}>
            <AppButton
              title="Continue"
              icon="arrow-forward"
              variant="primary"
              size="lg"
              onPress={handleNext}
            />
          </View>
        </View>
      )}

      {/* Screen 5: Ready to Go */}
      {currentStep === 5 && (
        <View style={styles.stepContent}>
          <View style={styles.heroIconBox}>
            <Ionicons name="checkmark-circle" size={54} color={COLORS.emerald} />
          </View>

          <View style={styles.titleBlock}>
            <Text style={styles.mainTitle}>You're Ready to Go!</Text>
            <Text style={styles.mainSubtitle}>
              Review your customized configuration below
            </Text>
          </View>

          <View style={[styles.summaryCard, SHADOWS.card]}>
            <View style={styles.summaryItem}>
              <View style={styles.summaryItemLeft}>
                <Ionicons name="location-outline" size={18} color={COLORS.forestMid} />
                <Text style={styles.summaryItemLabel}>Location</Text>
              </View>
              <Text style={styles.summaryItemValue}>{selectedCity}</Text>
            </View>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryItem}>
              <View style={styles.summaryItemLeft}>
                <Ionicons name="flash-outline" size={18} color={COLORS.forestMid} />
                <Text style={styles.summaryItemLabel}>Electricity Tariff</Text>
              </View>
              <Text style={styles.summaryItemValue}>₹{electricityTariff} / kWh</Text>
            </View>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryItem}>
              <View style={styles.summaryItemLeft}>
                <Ionicons name="water-outline" size={18} color={COLORS.forestMid} />
                <Text style={styles.summaryItemLabel}>Water Tariff</Text>
              </View>
              <Text style={styles.summaryItemValue}>₹{waterTariff} / 1000L</Text>
            </View>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryItem}>
              <View style={styles.summaryItemLeft}>
                <Ionicons name="notifications-outline" size={18} color={COLORS.forestMid} />
                <Text style={styles.summaryItemLabel}>Smart Notifications</Text>
              </View>
              <Text style={styles.summaryItemValue}>
                {notificationsEnabled ? 'Enabled' : 'Disabled'}
              </Text>
            </View>
          </View>

          <View style={styles.changeNoticeRow}>
            <Ionicons name="information-circle-outline" size={16} color={COLORS.textTertiary} />
            <Text style={styles.changeNoticeText}>
              You can adjust tariffs, location, and reminders at any time in the Settings tab.
            </Text>
          </View>

          {errorMsg ? (
            <Text style={styles.errorBanner}>{errorMsg}</Text>
          ) : null}

          <View style={styles.footerAction}>
            <AppButton
              title={isSubmitting ? 'Finalizing Setup...' : 'Start Using EcoWise'}
              icon={isSubmitting ? null : 'sparkles'}
              variant="primary"
              size="lg"
              disabled={isSubmitting}
              onPress={handleFinishOnboarding}
            />
          </View>
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundSecondary,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xs,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.cardBg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  navPlaceholder: {
    width: 38,
    height: 38,
  },
  stepBadge: {
    backgroundColor: COLORS.emeraldLight,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
  },
  stepBadgeText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.forestDeep,
  },
  skipBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  skipBtnText: {
    fontSize: TYPOGRAPHY.sizes.xs + 1,
    color: COLORS.textMuted,
    fontWeight: TYPOGRAPHY.weights.semiBold,
  },
  progressRow: {
    paddingHorizontal: SPACING.md,
    marginVertical: SPACING.sm,
  },
  stepContent: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  heroIconBox: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.emeraldLight,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
  },
  titleBlock: {
    alignItems: 'center',
    marginVertical: SPACING.md,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.emeraldLight,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.full,
    marginBottom: 8,
  },
  badgePillText: {
    fontSize: 9,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.forestMid,
    letterSpacing: 0.8,
  },
  mainTitle: {
    fontSize: TYPOGRAPHY.sizes.xl + 2,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  mainSubtitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    maxWidth: 300,
    lineHeight: 20,
  },
  featureCardsStack: {
    gap: 12,
    marginVertical: SPACING.md,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    gap: 14,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureCardText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: TYPOGRAPHY.sizes.sm + 1,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
  },
  featureDesc: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textTertiary,
    marginTop: 3,
    lineHeight: 18,
  },
  applianceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginVertical: SPACING.md,
  },
  applianceItemCard: {
    width: '48%',
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  applianceItemTitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
    marginTop: 8,
  },
  applianceItemSub: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 2,
    textAlign: 'center',
  },
  infoBanner: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    gap: 12,
    alignItems: 'flex-start',
    marginBottom: SPACING.lg,
  },
  infoBannerText: {
    flex: 1,
  },
  infoBannerTitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
  },
  infoBannerDesc: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textTertiary,
    marginTop: 2,
    lineHeight: 18,
  },
  metricsPreviewCard: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginVertical: SPACING.md,
  },
  metricPreviewCol: {
    alignItems: 'center',
  },
  metricVal: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
    marginTop: 4,
  },
  metricLbl: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  metricDivider: {
    width: 1,
    height: 36,
    backgroundColor: COLORS.borderSubtle,
  },
  transparencyBox: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.lg,
  },
  transparencyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  transparencyTitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.forestMid,
  },
  transparencyText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  sectionLabel: {
    fontSize: TYPOGRAPHY.sizes.xs + 1,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
    marginBottom: 8,
    marginTop: 6,
  },
  cityChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SPACING.md,
  },
  cityChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
  },
  cityChipActive: {
    backgroundColor: COLORS.forestPrimary,
    borderColor: COLORS.forestPrimary,
  },
  cityChipInactive: {
    backgroundColor: COLORS.cardBg,
    borderColor: COLORS.borderSubtle,
  },
  cityChipText: {
    fontSize: 12,
    fontWeight: TYPOGRAPHY.weights.medium,
  },
  cityChipTextActive: {
    color: COLORS.textInverse,
    fontWeight: TYPOGRAPHY.weights.bold,
  },
  cityChipTextInactive: {
    color: COLORS.textSecondary,
  },
  tariffInputsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: SPACING.md,
  },
  inputCol: {
    flex: 1,
  },
  notificationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.md,
    gap: 12,
  },
  notifTextCol: {
    flex: 1,
  },
  notifTitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
  },
  notifSub: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textTertiary,
    marginTop: 3,
    lineHeight: 16,
  },
  summaryCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginVertical: SPACING.md,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  summaryItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  summaryItemLabel: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textSecondary,
    fontWeight: TYPOGRAPHY.weights.medium,
  },
  summaryItemValue: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
  },
  changeNoticeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    justifyContent: 'center',
    marginBottom: SPACING.lg,
    paddingHorizontal: SPACING.sm,
  },
  changeNoticeText: {
    fontSize: 11,
    color: COLORS.textTertiary,
    textAlign: 'center',
    flex: 1,
  },
  errorBanner: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.crimsonAlert,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  footerAction: {
    marginTop: SPACING.sm,
  },
  pressed: {
    opacity: 0.75,
  },
});
