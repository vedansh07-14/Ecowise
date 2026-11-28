import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  ScrollView,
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
import { useAppliances } from '../../context/ApplianceContext';
import { useSettings } from '../../context/SettingsContext';
import dailyTracking from '../../services/tracking/dailyTracking';
import {
  getTodayLocalDateString,
  addDaysToLocalDate,
  formatDisplayDate,
} from '../../utils/dateUtils';
import { calculateApplianceEnergy, calculateElectricityCost } from '../../utils/calculations/energy';
import { calculateApplianceWater, calculateWaterCost } from '../../utils/calculations/water';

export default function LogUsageScreen({ route, navigation }) {
  const { applianceId } = route.params || {};
  const { appliances } = useAppliances();
  const { settings } = useSettings();

  const [selectedApplianceId, setSelectedApplianceId] = useState(
    applianceId || appliances[0]?.id || ''
  );

  const selectedAppliance =
    appliances.find((a) => a.id === selectedApplianceId) || appliances[0] || {};

  const todayStr = getTodayLocalDateString();
  const yesterdayStr = addDaysToLocalDate(todayStr, -1);
  const twoDaysAgoStr = addDaysToLocalDate(todayStr, -2);

  const [date, setDate] = useState(todayStr);
  const [operatingHours, setOperatingHours] = useState(
    String(selectedAppliance.operatingHours || 4)
  );
  const [cycles, setCycles] = useState('1');
  const [customWater, setCustomWater] = useState('');
  const [isWaterHeated, setIsWaterHeated] = useState(false);
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [recentEntries, setRecentEntries] = useState([]);

  // Fetch recent usage events for selected appliance
  const loadRecentEntries = useCallback(async () => {
    if (!selectedAppliance.id) return;
    try {
      const history = await dailyTracking.getApplianceUsageHistory(selectedAppliance.id, 5);
      setRecentEntries(history);
    } catch (e) {
      console.warn('Failed to load usage history:', e);
    }
  }, [selectedAppliance.id]);

  useEffect(() => {
    loadRecentEntries();
  }, [loadRecentEntries]);

  // When appliance changes, reset defaults
  const handleSelectAppliance = (app) => {
    setSelectedApplianceId(app.id);
    setOperatingHours(String(app.operatingHours || 4));
    setCycles(app.category === 'washing_machine' ? '1' : '0');
    setCustomWater('');
    setNotes('');
  };

  // Instant calculation preview
  const numHours = Number(operatingHours) || 0;
  const numCycles = Number(cycles) || 0;
  const tariff = settings?.electricityTariff || 8.5;
  const wTariff = settings?.waterTariff || 25.0;

  let previewKWh = 0;
  let previewLiters = 0;

  if (selectedAppliance.category === 'washing_machine') {
    const motorWatts = selectedAppliance.powerRating || 450;
    const heaterKwh = isWaterHeated ? 1.4 : 0;
    previewKWh = Number((((motorWatts * 1.0) / 1000 + heaterKwh) * Math.max(1, numCycles)).toFixed(2));
    const perCycle = selectedAppliance.waterConsumption || selectedAppliance.waterLiters || 55;
    previewLiters = customWater ? Number(customWater) : perCycle * Math.max(1, numCycles);
  } else if (selectedAppliance.category === 'desert_cooler') {
    previewKWh = Number(((Number(selectedAppliance.powerRating || 180) * numHours) / 1000).toFixed(2));
    const perHour = selectedAppliance.waterConsumption || selectedAppliance.waterLiters || 8;
    previewLiters = customWater ? Number(customWater) : Number((perHour * numHours).toFixed(1));
  } else {
    const calc = calculateApplianceEnergy(
      { ...selectedAppliance, operatingHours: numHours },
      { period: 'day', tariff }
    );
    previewKWh = Number(calc.energyKwh.toFixed(2));
    if (selectedAppliance.waterConsumption || selectedAppliance.waterLiters) {
      const wCalc = calculateApplianceWater(
        { ...selectedAppliance, operatingHours: numHours },
        { period: 'day', tariff: wTariff }
      );
      previewLiters = customWater ? Number(customWater) : Number(wCalc.waterLiters.toFixed(1));
    }
  }

  const previewECost = calculateElectricityCost(previewKWh, tariff);
  const previewWCost = calculateWaterCost(previewLiters, wTariff);
  const previewTotalCost = (previewECost + previewWCost).toFixed(2);

  const handleSave = async () => {
    if (!selectedAppliance.id) {
      Alert.alert('Selection Error', 'Please select an appliance.');
      return;
    }

    try {
      setIsSaving(true);
      await dailyTracking.recordDailyUsage({
        applianceId: selectedAppliance.id,
        date,
        operatingHours: numHours,
        cycles: numCycles,
        isWaterHeated,
        waterVolume: customWater ? Number(customWater) : undefined,
        notes: notes.trim(),
        source: 'user_input',
      });

      Alert.alert(
        'Usage Record Saved',
        `Logged ${previewKWh} kWh for ${selectedAppliance.name} on ${formatDisplayDate(date)}.`,
        [{ text: 'OK', onPress: () => loadRecentEntries() }]
      );
      setNotes('');
    } catch (err) {
      Alert.alert('Save Failed', err.message || 'Unable to record usage');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteEntry = async (entry) => {
    Alert.alert(
      'Delete Entry',
      `Delete recorded usage on ${formatDisplayDate(entry.date)}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await dailyTracking.deleteUsageEvent(entry.id);
            loadRecentEntries();
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Log Resource Usage"
        subtitle="Record daily operating hours & cycle counts"
        badgeText="DAILY TRACKING"
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* APPLIANCE SELECTOR */}
        <Text style={styles.groupLabel}>Select Target Appliance</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.appliancePillsScroll}
        >
          {appliances.map((app) => {
            const isSelected = app.id === selectedApplianceId;
            return (
              <Pressable
                key={app.id}
                onPress={() => handleSelectAppliance(app)}
                style={[
                  styles.appPill,
                  isSelected && styles.appPillActive,
                ]}
              >
                <Ionicons
                  name={app.icon || 'cube-outline'}
                  size={15}
                  color={isSelected ? COLORS.textInverse : COLORS.forestDeep}
                  style={{ marginRight: 6 }}
                />
                <Text
                  style={[
                    styles.appPillText,
                    isSelected && styles.appPillTextActive,
                  ]}
                >
                  {app.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* DATE SELECTOR */}
        <Text style={styles.groupLabel}>Usage Calendar Date</Text>
        <View style={styles.dateSelectorRow}>
          {[
            { label: 'Today', value: todayStr },
            { label: 'Yesterday', value: yesterdayStr },
            { label: '2 Days Ago', value: twoDaysAgoStr },
          ].map((item) => {
            const isSelected = date === item.value;
            return (
              <Pressable
                key={item.value}
                onPress={() => setDate(item.value)}
                style={[
                  styles.dateChip,
                  isSelected && styles.dateChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.dateChipText,
                    isSelected && styles.dateChipTextActive,
                  ]}
                >
                  {item.label}
                </Text>
                <Text
                  style={[
                    styles.dateChipSub,
                    isSelected && styles.dateChipSubActive,
                  ]}
                >
                  {item.value}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* INPUT FORM BASED ON CATEGORY */}
        <View style={styles.inputCard}>
          <View style={styles.inputCardHeader}>
            <Ionicons
              name={selectedAppliance.icon || 'hardware-chip-outline'}
              size={20}
              color={COLORS.primaryGreen}
            />
            <Text style={styles.inputCardTitle}>
              {selectedAppliance.name} ({selectedAppliance.brand})
            </Text>
          </View>

          {selectedAppliance.category === 'washing_machine' ? (
            <View>
              <CustomTextInput
                label="Wash Cycles Run on This Date"
                value={cycles}
                onChangeText={setCycles}
                placeholder="e.g. 2"
                keyboardType="numeric"
                leftIcon="repeat-outline"
                suffix="cycles"
                helperText={`Standard load consumes ~${selectedAppliance.waterConsumption || 55} L/cycle`}
              />

              <Pressable
                onPress={() => setIsWaterHeated(!isWaterHeated)}
                style={styles.toggleRow}
              >
                <View style={{ flex: 1, marginRight: SPACING.md }}>
                  <Text style={styles.toggleLabel}>High-Temperature Water Heating</Text>
                  <Text style={styles.toggleSub}>
                    Check if 40°C-60°C heated wash was selected (~1.4 kWh extra per load).
                  </Text>
                </View>
                <Ionicons
                  name={isWaterHeated ? 'checkbox' : 'square-outline'}
                  size={24}
                  color={isWaterHeated ? COLORS.primaryGreen : COLORS.borderLight}
                />
              </Pressable>
            </View>
          ) : (
            <CustomTextInput
              label="Operating Duration on This Date"
              value={operatingHours}
              onChangeText={setOperatingHours}
              placeholder="e.g. 6"
              keyboardType="numeric"
              leftIcon="time-outline"
              suffix="hours"
              helperText={`Appliance rated at ${selectedAppliance.powerRating || selectedAppliance.watts || 1000} W`}
            />
          )}

          {/* Optional Water Volume Override for water-consuming appliances */}
          {(selectedAppliance.category === 'washing_machine' ||
            selectedAppliance.category === 'desert_cooler' ||
            selectedAppliance.category === 'dishwasher') && (
            <CustomTextInput
              label="Estimated Water Volume (Optional Override)"
              value={customWater}
              onChangeText={setCustomWater}
              placeholder={`Auto-calculated (${previewLiters} L)`}
              keyboardType="numeric"
              leftIcon="water-outline"
              suffix="Liters"
              helperText="Leave empty to use manufacturer standard rating"
            />
          )}

          <CustomTextInput
            label="Optional Activity Notes"
            value={notes}
            onChangeText={setNotes}
            placeholder="e.g. Extra cooling during peak heatwave"
            leftIcon="create-outline"
          />
        </View>

        {/* INSTANT ESTIMATED PREVIEW */}
        <View style={styles.previewCard}>
          <View style={styles.previewHeader}>
            <Ionicons name="calculator-outline" size={18} color={COLORS.forestDeep} />
            <Text style={styles.previewTitle}>Calculated Resource Impact</Text>
            <View style={styles.estimateBadge}>
              <Text style={styles.estimateBadgeText}>ESTIMATED</Text>
            </View>
          </View>

          <View style={styles.previewGrid}>
            <View style={styles.previewCol}>
              <Text style={styles.previewValue}>{previewKWh} kWh</Text>
              <Text style={styles.previewLabel}>Electricity Draw</Text>
            </View>
            <View style={styles.previewCol}>
              <Text style={[styles.previewValue, { color: COLORS.waterBlue }]}>
                {previewLiters} L
              </Text>
              <Text style={styles.previewLabel}>Water Volume</Text>
            </View>
            <View style={styles.previewCol}>
              <Text style={[styles.previewValue, { color: COLORS.primaryGreen }]}>
                ₹{previewTotalCost}
              </Text>
              <Text style={styles.previewLabel}>Tariff Cost</Text>
            </View>
          </View>

          <Text style={styles.disclaimerText}>
            * Computed using certified BEE Star specifications and your local utility tariff (₹{tariff}/kWh, ₹{wTariff}/kL).
          </Text>
        </View>

        {/* SUBMIT BUTTON */}
        <AppButton
          title={isSaving ? 'Recording Log...' : `Save Record for ${formatDisplayDate(date)}`}
          loading={isSaving}
          onPress={handleSave}
          style={{ marginBottom: SPACING.xl }}
        />

        {/* RECENT LOGGED ENTRIES LIST */}
        <SectionHeader
          title="Recent Tracked Logs"
          subtitle={`Logged entries for ${selectedAppliance.name}`}
        />

        {recentEntries.length > 0 ? (
          recentEntries.map((entry) => (
            <View key={entry.id} style={[styles.historyCard, SHADOWS.card]}>
              <View style={styles.historyTopRow}>
                <View style={styles.dateBadge}>
                  <Text style={styles.dateBadgeText}>{formatDisplayDate(entry.date)}</Text>
                </View>
                <Pressable
                  onPress={() => handleDeleteEntry(entry)}
                  style={styles.deleteTouch}
                  hitSlop={8}
                >
                  <Ionicons name="trash-outline" size={16} color={COLORS.crimsonAlert} />
                </Pressable>
              </View>

              <View style={styles.historyMetricsRow}>
                <Text style={styles.historyMetric}>
                  ⚡ {entry.calculations.energyKWh} kWh
                </Text>
                {entry.calculations.waterLitres > 0 && (
                  <Text style={[styles.historyMetric, { color: COLORS.waterBlue }]}>
                    💧 {entry.calculations.waterLitres} L
                  </Text>
                )}
                <Text style={[styles.historyMetric, { color: COLORS.primaryGreen, fontWeight: '700' }]}>
                  ₹{entry.calculations.combinedCost}
                </Text>
              </View>

              {entry.inputs.notes ? (
                <Text style={styles.historyNotes}>“{entry.inputs.notes}”</Text>
              ) : null}
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>
            No historical logs saved yet for {selectedAppliance.name}. Record your first daily entry above.
          </Text>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 40,
  },
  groupLabel: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    marginTop: SPACING.xs,
  },
  appliancePillsScroll: {
    paddingVertical: 4,
    marginBottom: SPACING.md,
  },
  appPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginRight: SPACING.xs,
  },
  appPillActive: {
    backgroundColor: COLORS.forestDeep,
    borderColor: COLORS.forestDeep,
  },
  appPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.forestDeep,
  },
  appPillTextActive: {
    color: COLORS.textInverse,
  },
  dateSelectorRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginBottom: SPACING.md,
  },
  dateChip: {
    flex: 1,
    backgroundColor: COLORS.surfaceLight,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    alignItems: 'center',
  },
  dateChipActive: {
    backgroundColor: '#F0FDF4',
    borderColor: COLORS.primaryGreen,
  },
  dateChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  dateChipTextActive: {
    color: COLORS.primaryGreen,
  },
  dateChipSub: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  dateChipSubActive: {
    color: COLORS.forestDeep,
  },
  inputCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: SPACING.md,
  },
  inputCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  inputCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.forestDeep,
    marginLeft: 8,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  toggleLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.forestDeep,
  },
  toggleSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  previewCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: SPACING.lg,
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  previewTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.forestDeep,
    marginLeft: 6,
    flex: 1,
  },
  estimateBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  estimateBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#92400E',
  },
  previewGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  previewCol: {
    flex: 1,
    alignItems: 'center',
  },
  previewValue: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.forestDeep,
  },
  previewLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  disclaimerText: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  historyCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm + 2,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: SPACING.xs + 2,
  },
  historyTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  dateBadge: {
    backgroundColor: COLORS.surfaceLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  dateBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.forestDeep,
  },
  deleteTouch: {
    padding: 4,
  },
  historyMetricsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: 4,
  },
  historyMetric: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.forestDeep,
  },
  historyNotes: {
    fontSize: 11,
    fontStyle: 'italic',
    color: COLORS.textMuted,
    marginTop: 4,
  },
  emptyText: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginVertical: SPACING.md,
  },
});
