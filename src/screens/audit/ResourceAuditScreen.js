import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  ScrollView,
  Switch,
  ActivityIndicator,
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
import StatusBadge from '../../components/common/StatusBadge';
import ProgressIndicator from '../../components/common/ProgressIndicator';
import { useAppliances } from '../../context/ApplianceContext';
import { useSettings } from '../../context/SettingsContext';
import { executeResourceAudit, AUDIT_LIFECYCLE } from '../../services/audit/auditEngine';

export default function ResourceAuditScreen({ navigation }) {
  const { appliances } = useAppliances();
  const { settings } = useSettings();

  // Selected appliance
  const [selectedApplianceIndex, setSelectedApplianceIndex] = useState(0);
  const currentAppliance = appliances[selectedApplianceIndex] || appliances[0] || {
    id: 'app_sample',
    name: 'Sample Split AC',
    category: 'air_conditioner',
    brand: 'LG',
    powerRating: 1400,
    operatingHours: 6,
    starRating: 5,
    room: 'Master Bedroom',
  };

  // Usage details state
  const [operatingHours, setOperatingHours] = useState(
    String(currentAppliance.operatingHours || 6)
  );
  const [setpointTemp, setSetpointTemp] = useState('21'); // For AC
  const [isColdWash, setIsColdWash] = useState(false); // For Washing Machine
  const [isFullLoad, setIsFullLoad] = useState(true); // For Washing Machine
  const [hasVentilation, setHasVentilation] = useState(true); // For Desert Cooler
  const [doorFrequency, setDoorFrequency] = useState('moderate'); // For Fridge

  // Lifecycle state
  const [lifecycle, setLifecycle] = useState(AUDIT_LIFECYCLE.IDLE);
  const [lifecycleMessage, setLifecycleMessage] = useState('');
  const [auditError, setAuditError] = useState(null);
  const [allowLocalFallback, setAllowLocalFallback] = useState(true);

  const handleApplianceSelect = (index) => {
    setSelectedApplianceIndex(index);
    const target = appliances[index];
    if (target) {
      setOperatingHours(String(target.operatingHours || 4));
    }
  };

  const handleStartAudit = async () => {
    // Prevent duplicate button taps while already processing
    if (lifecycle !== AUDIT_LIFECYCLE.IDLE && lifecycle !== AUDIT_LIFECYCLE.FAILED) {
      return;
    }

    setAuditError(null);

    const usageDetails = {
      operatingHours: parseFloat(operatingHours) || 0,
      powerRating: currentAppliance.powerRating || currentAppliance.watts || 1000,
      setpointTemp: parseInt(setpointTemp, 10) || 21,
      isColdWash,
      isFullLoad,
      hasVentilation,
      doorOpenFrequency: doorFrequency,
    };

    try {
      const result = await executeResourceAudit(
        currentAppliance,
        usageDetails,
        settings,
        {
          allowLocalFallback,
          onStateChange: (state, payload) => {
            setLifecycle(state);
            switch (state) {
              case AUDIT_LIFECYCLE.VALIDATING:
                setLifecycleMessage('Verifying appliance parameters and operating hours...');
                break;
              case AUDIT_LIFECYCLE.FETCHING_WEATHER:
                setLifecycleMessage('Synchronizing ambient climate with Open-Meteo satellite API...');
                break;
              case AUDIT_LIFECYCLE.CALCULATING:
                setLifecycleMessage('Running thermodynamic equations and BEE rule engine...');
                break;
              case AUDIT_LIFECYCLE.COMPLETED:
                setLifecycleMessage('Audit completed successfully!');
                break;
              case AUDIT_LIFECYCLE.FAILED:
                setLifecycleMessage('Audit calculation halted.');
                break;
              default:
                setLifecycleMessage('');
            }
          },
        }
      );

      // Transition to results screen
      navigation.navigate('AuditResults', { auditRecord: result });
    } catch (err) {
      setAuditError(err.message || 'Audit failed to complete.');
      setLifecycle(AUDIT_LIFECYCLE.FAILED);
    }
  };

  const isProcessing =
    lifecycle === AUDIT_LIFECYCLE.VALIDATING ||
    lifecycle === AUDIT_LIFECYCLE.FETCHING_WEATHER ||
    lifecycle === AUDIT_LIFECYCLE.CALCULATING;

  const category = (currentAppliance.category || '').toLowerCase();

  return (
    <ScreenContainer>
      <AppHeader
        title="Smart Resource Audit"
        subtitle="Appliance-Specific Conservation Diagnostic"
        badgeText="AI DIAGNOSTIC"
        onBack={() => navigation.goBack()}
      />

      {/* 1. Appliance Selection Section */}
      <SectionHeader
        title="1. Select Appliance"
        subtitle="Choose a registered appliance from your fleet"
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.applianceSelector}
      >
        {appliances.map((app, idx) => {
          const isSelected = selectedApplianceIndex === idx;
          return (
            <Pressable
              key={app.id || idx}
              onPress={() => handleApplianceSelect(idx)}
              disabled={isProcessing}
              style={[
                styles.applianceChip,
                isSelected && styles.applianceChipActive,
                isProcessing && styles.disabledChip,
              ]}
              accessibilityRole="button"
            >
              <Ionicons
                name={app.icon || 'cube-outline'}
                size={18}
                color={isSelected ? COLORS.textInverse : COLORS.forestDeep}
              />
              <View>
                <Text
                  style={[
                    styles.applianceChipTitle,
                    isSelected && styles.applianceChipTitleActive,
                  ]}
                  numberOfLines={1}
                >
                  {app.name}
                </Text>
                <Text
                  style={[
                    styles.applianceChipSub,
                    isSelected && styles.applianceChipSubActive,
                  ]}
                >
                  {app.brand} • {app.watts || app.powerRating}W
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* 2. Review Settings Card */}
      <SectionHeader
        title="2. Review Appliance Hardware Profile"
        subtitle="Verified manufacturer specifications"
      />
      <View style={[styles.profileCard, SHADOWS.card]}>
        <View style={styles.profileRow}>
          <Text style={styles.profileLabel}>Device Name</Text>
          <Text style={styles.profileVal}>{currentAppliance.name}</Text>
        </View>
        <View style={styles.divider} />

        <View style={styles.profileRow}>
          <Text style={styles.profileLabel}>Manufacturer Brand</Text>
          <Text style={styles.profileVal}>{currentAppliance.brand || 'Generic'}</Text>
        </View>
        <View style={styles.divider} />

        <View style={styles.profileRow}>
          <Text style={styles.profileLabel}>Rated Power Draw</Text>
          <Text style={styles.profileVal}>{currentAppliance.watts || currentAppliance.powerRating || 1000} Watts</Text>
        </View>
        <View style={styles.divider} />

        <View style={styles.profileRow}>
          <Text style={styles.profileLabel}>BEE Energy Star Rating</Text>
          <Text style={[styles.profileVal, { color: COLORS.solarAmberVibrant }]}>
            {currentAppliance.starRating || 5} Stars Certified
          </Text>
        </View>
      </View>

      {/* 3. Usage Inputs Form */}
      <SectionHeader
        title="3. Configure Usage Patterns"
        subtitle="Adjust operational habits to pinpoint savings"
      />
      <View style={[styles.inputsCard, SHADOWS.card]}>
        <CustomTextInput
          label="Daily Operating Hours"
          value={operatingHours}
          onChangeText={setOperatingHours}
          placeholder="4"
          keyboardType="numeric"
          leftIcon="time-outline"
          suffix="Hours / Day"
          helperText="Typical active run time per 24-hour cycle"
          editable={!isProcessing}
        />

        {/* Category-Specific Dynamic Inputs */}
        {category === 'air_conditioner' && (
          <CustomTextInput
            label="Current Thermostat Setpoint (°C)"
            value={setpointTemp}
            onChangeText={setSetpointTemp}
            placeholder="21"
            keyboardType="numeric"
            leftIcon="thermometer-outline"
            suffix="°C"
            helperText="BEE recommended energy-saving baseline is 24°C"
            editable={!isProcessing}
          />
        )}

        {category === 'washing_machine' && (
          <View style={styles.switchGroup}>
            <View style={styles.switchRow}>
              <View style={styles.switchLabelCol}>
                <Text style={styles.switchTitle}>Use Cold Eco-Wash (30°C)</Text>
                <Text style={styles.switchSub}>Avoids internal electric water heating coil</Text>
              </View>
              <Switch
                value={isColdWash}
                onValueChange={setIsColdWash}
                disabled={isProcessing}
                trackColor={{ false: COLORS.borderLight, true: COLORS.emeraldVibrant }}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.switchRow}>
              <View style={styles.switchLabelCol}>
                <Text style={styles.switchTitle}>Always Wash Full Drum Loads</Text>
                <Text style={styles.switchSub}>Consolidates laundry to prevent partial cycles</Text>
              </View>
              <Switch
                value={isFullLoad}
                onValueChange={setIsFullLoad}
                disabled={isProcessing}
                trackColor={{ false: COLORS.borderLight, true: COLORS.emeraldVibrant }}
              />
            </View>
          </View>
        )}

        {category === 'desert_cooler' && (
          <View style={styles.switchRow}>
            <View style={styles.switchLabelCol}>
              <Text style={styles.switchTitle}>Cross-Ventilation Window Open</Text>
              <Text style={styles.switchSub}>Essential for evaporative cooling moisture exhaust</Text>
            </View>
            <Switch
              value={hasVentilation}
              onValueChange={setHasVentilation}
              disabled={isProcessing}
              trackColor={{ false: COLORS.borderLight, true: COLORS.emeraldVibrant }}
            />
          </View>
        )}

        {category === 'refrigerator' && (
          <View style={styles.frequencyPicker}>
            <Text style={styles.pickerTitle}>Door Opening Habits</Text>
            <View style={styles.pickerRow}>
              {[
                { key: 'low', label: 'Brief / Rare' },
                { key: 'moderate', label: 'Moderate' },
                { key: 'frequent', label: 'Frequent' },
              ].map((opt) => (
                <Pressable
                  key={opt.key}
                  onPress={() => setDoorFrequency(opt.key)}
                  disabled={isProcessing}
                  style={[
                    styles.pickerBtn,
                    doorFrequency === opt.key && styles.pickerBtnActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.pickerText,
                      doorFrequency === opt.key && styles.pickerTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}
      </View>

      {/* 4. Action Lifecycle State Monitor */}
      {lifecycle !== AUDIT_LIFECYCLE.IDLE && (
        <View style={[styles.lifecycleCard, SHADOWS.card]}>
          <View style={styles.lifecycleHeader}>
            <View style={styles.lifecycleStatusBadge}>
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor:
                      lifecycle === AUDIT_LIFECYCLE.FAILED
                        ? COLORS.danger
                        : lifecycle === AUDIT_LIFECYCLE.COMPLETED
                        ? COLORS.emeraldVibrant
                        : COLORS.solarAmber,
                  },
                ]}
              />
              <Text style={styles.lifecycleStatusText}>LIFECYCLE: {lifecycle}</Text>
            </View>
            {isProcessing && <ActivityIndicator size="small" color={COLORS.emeraldVibrant} />}
          </View>

          <Text style={styles.lifecycleMessage}>{lifecycleMessage}</Text>

          {/* Staged Visual Progress Bar */}
          <View style={styles.progressContainer}>
            <ProgressIndicator
              progress={
                lifecycle === AUDIT_LIFECYCLE.VALIDATING
                  ? 0.25
                  : lifecycle === AUDIT_LIFECYCLE.FETCHING_WEATHER
                  ? 0.55
                  : lifecycle === AUDIT_LIFECYCLE.CALCULATING
                  ? 0.85
                  : lifecycle === AUDIT_LIFECYCLE.COMPLETED
                  ? 1.0
                  : 0.1
              }
              color={
                lifecycle === AUDIT_LIFECYCLE.FAILED
                  ? COLORS.danger
                  : COLORS.emeraldVibrant
              }
              height={6}
            />
          </View>

          {/* Lifecycle Failure State & Recovery Options */}
          {lifecycle === AUDIT_LIFECYCLE.FAILED && (
            <View style={styles.failureBox}>
              <Ionicons name="alert-circle" size={20} color={COLORS.danger} />
              <View style={styles.failureTextCol}>
                <Text style={styles.failureTitle}>Audit Execution Halted</Text>
                <Text style={styles.failureSub}>{auditError}</Text>
              </View>
              <AppButton
                title="Retry Audit"
                size="sm"
                variant="primary"
                onPress={handleStartAudit}
              />
            </View>
          )}
        </View>
      )}

      {/* 5. Start Audit Action Button */}
      <View style={styles.submitBlock}>
        <AppButton
          title={isProcessing ? 'Processing Audit...' : 'Start Smart Resource Audit'}
          icon={isProcessing ? undefined : 'shield-checkmark-outline'}
          variant="primary"
          size="lg"
          loading={isProcessing}
          disabled={isProcessing}
          onPress={handleStartAudit}
        />
        <Text style={styles.auditDisclaimer}>
          Audits compute localized thermodynamic models based on BEE guidelines and real ambient weather.
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  applianceSelector: {
    gap: 10,
    paddingBottom: SPACING.md,
  },
  applianceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    minWidth: 160,
  },
  applianceChipActive: {
    backgroundColor: COLORS.forestDeep,
    borderColor: COLORS.forestDeep,
  },
  disabledChip: {
    opacity: 0.5,
  },
  applianceChipTitle: {
    fontSize: 13,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
  },
  applianceChipTitleActive: {
    color: COLORS.textInverse,
  },
  applianceChipSub: {
    fontSize: 10,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  applianceChipSubActive: {
    color: COLORS.textInverseSubtle,
  },
  profileCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.md,
  },
  profileRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profileLabel: {
    fontSize: TYPOGRAPHY.sizes.xs + 1,
    color: COLORS.textSecondary,
  },
  profileVal: {
    fontSize: TYPOGRAPHY.sizes.xs + 1,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.canvas,
    marginVertical: SPACING.sm,
  },
  inputsCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.md,
  },
  switchGroup: {
    gap: 4,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  switchLabelCol: {
    flex: 1,
    marginRight: 10,
  },
  switchTitle: {
    fontSize: 13,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
  },
  switchSub: {
    fontSize: 11,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  frequencyPicker: {
    marginTop: SPACING.sm,
  },
  pickerTitle: {
    fontSize: 12,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  pickerRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pickerBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.canvas,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  pickerBtnActive: {
    backgroundColor: COLORS.emeraldVibrant,
    borderColor: COLORS.emeraldVibrant,
  },
  pickerText: {
    fontSize: 11,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textSecondary,
  },
  pickerTextActive: {
    color: COLORS.textInverse,
  },
  lifecycleCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.md,
  },
  lifecycleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  lifecycleStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  lifecycleStatusText: {
    fontSize: 11,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
  },
  lifecycleMessage: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 10,
  },
  progressContainer: {
    marginVertical: 4,
  },
  failureBox: {
    marginTop: 12,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.dangerBg,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.25)',
    gap: 8,
  },
  failureTextCol: {
    gap: 2,
  },
  failureTitle: {
    fontSize: 12,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.danger,
  },
  failureSub: {
    fontSize: 11,
    color: COLORS.textPrimary,
  },
  submitBlock: {
    marginTop: SPACING.sm,
    marginBottom: SPACING.xxl,
    gap: 8,
  },
  auditDisclaimer: {
    fontSize: 11,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 16,
  },
});
