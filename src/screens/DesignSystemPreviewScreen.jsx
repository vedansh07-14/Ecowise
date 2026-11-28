import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Alert,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  COLORS,
  TYPOGRAPHY,
  SPACING,
  BORDER_RADIUS,
  SHADOWS,
} from '../constants/theme';
import ScreenContainer from '../components/common/ScreenContainer';
import AppHeader from '../components/common/AppHeader';
import SectionHeader from '../components/common/SectionHeader';
import AppButton from '../components/common/AppButton';
import StatCard from '../components/common/StatCard';
import ApplianceCard from '../components/common/ApplianceCard';
import ConsumptionCard from '../components/common/ConsumptionCard';
import StatusBadge from '../components/common/StatusBadge';
import ProgressIndicator from '../components/common/ProgressIndicator';
import CustomTextInput from '../components/common/CustomTextInput';
import CustomModal from '../components/common/CustomModal';
import EmptyState from '../components/common/EmptyState';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import BottomActionBar from '../components/common/BottomActionBar';

export default function DesignSystemPreviewScreen() {
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [inputText, setInputText] = useState('1420');
  const [searchText, setSearchText] = useState('');
  const [acActive, setAcActive] = useState(true);
  const [fridgeActive, setFridgeActive] = useState(true);
  const [washerActive, setWasherActive] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  };

  const sampleAppliance1 = {
    id: '1',
    name: 'Dual Inverter Split AC',
    brand: 'LG',
    room: 'Master Bedroom',
    category: 'air_conditioner',
    watts: 1420,
    starRating: 5,
    mode: 'Eco-Saver 24°C',
    isActive: acActive,
    icon: 'snow-outline',
  };

  const sampleAppliance2 = {
    id: '2',
    name: 'Frost-Free Smart Refrigerator',
    brand: 'Samsung',
    room: 'Kitchen',
    category: 'refrigerator',
    watts: 210,
    starRating: 5,
    mode: 'Standard Cool',
    isActive: fridgeActive,
    icon: 'cube-outline',
  };

  const sampleAppliance3 = {
    id: '3',
    name: 'All-Star Smart Washer',
    brand: 'Godrej',
    room: 'Utility Area',
    category: 'washing_machine',
    watts: 480,
    waterLiters: 55,
    starRating: 5,
    mode: 'Cold Eco-Wash',
    isActive: washerActive,
    icon: 'shirt-outline',
  };

  return (
    <View style={styles.root}>
      <ScreenContainer
        refreshing={refreshing}
        onRefresh={onRefresh}
        contentContainerStyle={styles.containerPadding}
      >
        {/* Top Editorial App Header */}
        <AppHeader
          title="EcoWise Design"
          subtitle="Precision Smart-Home Sustainability System"
          badgeText="PHASE 2 FOUNDATION"
          rightIcon="options-outline"
          onRightAction={() =>
            Alert.alert('Configuration', 'System preference panel.')
          }
        />

        {/* Hero Sustainability Overview Card */}
        <View style={[styles.heroCard, SHADOWS.card]}>
          <View style={styles.heroTopRow}>
            <View>
              <View style={styles.heroPill}>
                <Ionicons name="sparkles" size={12} color={COLORS.emeraldVibrant} />
                <Text style={styles.heroPillText}>WHOLE-HOME AUDIT</Text>
              </View>
              <Text style={styles.heroScore}>88</Text>
              <Text style={styles.heroScoreLabel}>EcoScore • Excellent</Text>
            </View>

            <View style={styles.heroWeatherBadge}>
              <View style={styles.weatherIconCircle}>
                <Ionicons name="partly-sunny" size={20} color={COLORS.solarAmberVibrant} />
              </View>
              <Text style={styles.weatherTemp}>28°C</Text>
              <Text style={styles.weatherCondition}>54% RH • Clear</Text>
            </View>
          </View>

          <View style={styles.heroDivider} />

          <View style={styles.heroFooter}>
            <View style={styles.heroFooterItem}>
              <Ionicons name="trending-down" size={15} color={COLORS.emeraldVibrant} />
              <Text style={styles.heroFooterText}>18% below seasonal avg</Text>
            </View>
            <Pressable
              onPress={() => setModalVisible(true)}
              style={({ pressed }) => [
                styles.heroActionBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.heroActionText}>Tune Fleet</Text>
              <Ionicons name="arrow-forward" size={13} color={COLORS.textInverse} />
            </Pressable>
          </View>
        </View>

        {/* Category Filter Pills Bar */}
        <View style={styles.filterBar}>
          {['All', 'Cooling', 'Kitchen', 'Laundry', 'Heating'].map((cat) => {
            const isSelected = selectedFilter === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => setSelectedFilter(cat)}
                style={[
                  styles.filterChip,
                  isSelected ? styles.filterChipActive : styles.filterChipInactive,
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    isSelected
                      ? styles.filterChipTextActive
                      : styles.filterChipTextInactive,
                  ]}
                >
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Section: Status Badges */}
        <SectionHeader
          title="Status Indicators"
          subtitle="Semantic state badges for energy, water and alert conditions"
        />
        <View style={styles.badgesWrap}>
          <StatusBadge label="Eco Active" variant="success" showDot />
          <StatusBadge label="Energy Saving" variant="energy" icon="flash" />
          <StatusBadge label="Water Recycled" variant="water" icon="water" />
          <StatusBadge label="High Usage" variant="warning" showDot />
          <StatusBadge label="Filter Alert" variant="danger" icon="alert-circle" />
          <StatusBadge label="Standby" variant="neutral" />
        </View>

        {/* Section: Stat Cards */}
        <SectionHeader
          title="Resource Glances"
          subtitle="Real-time daily electricity and water conservation metrics"
        />
        <View style={styles.statsRow}>
          <View style={styles.statCol}>
            <StatCard
              label="Energy Today"
              value="18.4 kWh"
              subtext="₹156.40 est."
              icon="flash"
              iconColor={COLORS.solarAmber}
              iconBgColor={COLORS.solarAmberLight}
              trend="-12%"
              trendDirection="down"
              onPress={() =>
                Alert.alert('Energy Telemetry', 'Detailed energy analytics view.')
              }
            />
          </View>
          <View style={styles.statCol}>
            <StatCard
              label="Water Conserved"
              value="142 L"
              subtext="4 cycles today"
              icon="water"
              iconColor={COLORS.waterBlue}
              iconBgColor={COLORS.waterBlueLight}
              trend="+24 L"
              trendDirection="down"
              onPress={() =>
                Alert.alert('Water Telemetry', 'Detailed water analytics view.')
              }
            />
          </View>
        </View>

        {/* Section: Consumption Cards */}
        <SectionHeader
          title="Consumption Tracker"
          subtitle="Live telemetry vs daily budget ceiling"
        />
        <ConsumptionCard
          type="energy"
          title="Electricity Budget Target"
          currentValue="18.4"
          unit="kWh"
          targetValue="22.0"
          costEstimate="₹156.40"
          savingsEstimate="₹32.00 saved vs avg"
          period="Today"
          percentage={83}
          onPress={() =>
            Alert.alert('Consumption Details', 'Navigating to Energy Analytics.')
          }
        />

        <ConsumptionCard
          type="water"
          title="Daily Water Target"
          currentValue="85"
          unit="L"
          targetValue="120"
          costEstimate="35 L saved"
          savingsEstimate="Optimal wash loads"
          period="Today"
          percentage={71}
          onPress={() =>
            Alert.alert('Consumption Details', 'Navigating to Water Analytics.')
          }
        />

        {/* Section: Appliance Cards */}
        <SectionHeader
          title="Universal Appliance Cards"
          subtitle="Multi-brand connected fleet with instant tactile power switches"
          actionLabel="View Fleet (3)"
          onActionPress={() =>
            Alert.alert('Appliances', 'Appliance screen preview.')
          }
        />
        <ApplianceCard
          appliance={sampleAppliance1}
          onTogglePower={(val) => setAcActive(val)}
          onPress={(item) =>
            Alert.alert(item.name, `Appliance ID ${item.id} selected.`)
          }
        />
        <ApplianceCard
          appliance={sampleAppliance2}
          onTogglePower={(val) => setFridgeActive(val)}
          onPress={(item) =>
            Alert.alert(item.name, `Appliance ID ${item.id} selected.`)
          }
        />
        <ApplianceCard
          appliance={sampleAppliance3}
          onTogglePower={(val) => setWasherActive(val)}
          onPress={(item) =>
            Alert.alert(item.name, `Appliance ID ${item.id} selected.`)
          }
        />

        {/* Section: Form Controls */}
        <SectionHeader
          title="Form Controls"
          subtitle="Controlled text inputs with icons, validation, and suffixes"
        />
        <CustomTextInput
          label="Appliance Search"
          placeholder="Search by name, room or brand..."
          value={searchText}
          onChangeText={setSearchText}
          leftIcon="search-outline"
          rightIcon={searchText ? 'close-circle' : undefined}
          onRightIconPress={() => setSearchText('')}
          helperText="Filter across all 16 supported household categories"
        />
        <CustomTextInput
          label="Rated Power Draw"
          placeholder="e.g. 1500"
          value={inputText}
          onChangeText={setInputText}
          leftIcon="flash-outline"
          suffix="Watts"
          keyboardType="numeric"
          helperText="Used to compute real-time hourly consumption"
        />
        <CustomTextInput
          label="Validation Error State"
          placeholder="Enter numeric tariff"
          value="invalid_text"
          onChangeText={() => {}}
          leftIcon="cash-outline"
          errorText="Tariff must be a positive numeric value in ₹/unit"
        />

        {/* Section: Button Hierarchy */}
        <SectionHeader
          title="Button Hierarchy"
          subtitle="Primary, secondary, outline, danger and modal triggers"
        />
        <View style={styles.buttonStack}>
          <AppButton
            title="Open Interactive Custom Modal"
            icon="albums-outline"
            size="md"
            variant="primary"
            onPress={() => setModalVisible(true)}
          />
          <AppButton
            title="Secondary Action"
            icon="refresh-outline"
            size="md"
            variant="secondary"
            onPress={() =>
              Alert.alert('Action', 'Secondary button tapped.')
            }
          />
          <View style={styles.buttonRow}>
            <View style={styles.flex1}>
              <AppButton
                title="Outline"
                size="sm"
                variant="outline"
                onPress={() => {}}
              />
            </View>
            <View style={styles.flex1}>
              <AppButton
                title="Danger"
                size="sm"
                variant="danger"
                onPress={() => {}}
              />
            </View>
            <View style={styles.flex1}>
              <AppButton
                title="Loading"
                size="sm"
                variant="primary"
                loading
                onPress={() => {}}
              />
            </View>
          </View>
        </View>

        {/* Section: Progress Indicators */}
        <SectionHeader
          title="Progress Indicators"
          subtitle="Linear conservation tracks with variable gauges"
        />
        <View style={[styles.progressCard, SHADOWS.card]}>
          <View style={styles.progressLabelRow}>
            <Text style={styles.progressTitle}>Solar Grid Energy Match</Text>
            <Text style={styles.progressValue}>78%</Text>
          </View>
          <ProgressIndicator progress={0.78} color={COLORS.emeraldVibrant} height={8} />

          <View style={[styles.progressLabelRow, { marginTop: SPACING.md }]}>
            <Text style={styles.progressTitle}>Peak Tariff Threshold</Text>
            <Text style={styles.progressValue}>92%</Text>
          </View>
          <ProgressIndicator progress={0.92} color={COLORS.solarAmberVibrant} height={8} />
        </View>

        {/* Section: Feedback States */}
        <SectionHeader
          title="Feedback & Empty States"
          subtitle="Non-blocking asynchronous placeholders"
        />
        <View style={[styles.stateCard, SHADOWS.card]}>
          <LoadingState message="Syncing Open-Meteo local telemetry..." />
        </View>

        <View style={[styles.stateCard, SHADOWS.card]}>
          <EmptyState
            icon="water-outline"
            title="No Coolers Configured"
            description="Add an evaporative air cooler to receive weather-responsive humidity alerts."
            actionLabel="Add Cooler"
            onActionPress={() =>
              Alert.alert('Action', 'Add cooler action triggered.')
            }
          />
        </View>

        <View style={[styles.stateCard, SHADOWS.card]}>
          <ErrorState
            title="Telemetry Sync Paused"
            message="Unable to reach weather API. Cached local readings are currently active."
            retryLabel="Reconnect"
            onRetry={() =>
              Alert.alert('Retry', 'Re-attempting weather synchronization.')
            }
          />
        </View>
      </ScreenContainer>

      {/* Persistent Bottom Action Bar */}
      <BottomActionBar
        primaryLabel="Run Smart Audit"
        onPrimaryPress={() =>
          Alert.alert('Audit', 'Smart Resource Audit preview action.')
        }
        secondaryLabel="Catalog"
        onSecondaryPress={() =>
          Alert.alert('Catalog', 'Universal appliance catalog preview.')
        }
        infoText="Overall Sustainability"
        infoHighlight="EcoScore: 88/100"
      />

      {/* Interactive Custom Modal */}
      <CustomModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title="Appliance Telemetry"
        subtitle="Universal multi-brand energy and water parameters"
        icon="speedometer-outline"
        primaryLabel="Confirm Setting"
        onPrimaryPress={() => {
          setModalVisible(false);
          Alert.alert('Confirmed', 'Appliance eco-mode updated.');
        }}
        secondaryLabel="Dismiss"
        onSecondaryPress={() => setModalVisible(false)}
      >
        <Text style={styles.modalBodyText}>
          EcoWise dynamically tunes appliance setpoints based on local weather
          and peak grid tariff windows. All components are styled with the EcoWise
          Nordic forest palette, luminous emerald accents, and native elevation tokens.
        </Text>
        <View style={styles.modalBadgeRow}>
          <StatusBadge label="Inverter Optimized" variant="success" showDot />
          <StatusBadge label="24°C Policy" variant="info" icon="snow" />
        </View>
      </CustomModal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  containerPadding: {
    paddingBottom: 24,
  },
  heroCard: {
    backgroundColor: COLORS.forestDeep,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.full,
    alignSelf: 'flex-start',
    gap: 4,
    marginBottom: 6,
  },
  heroPillText: {
    fontSize: 9,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.emeraldGlow,
    letterSpacing: 0.8,
  },
  heroScore: {
    fontSize: 48,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textInverse,
    letterSpacing: -2,
    lineHeight: 52,
  },
  heroScoreLabel: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.semiBold,
    color: COLORS.emeraldGlow,
    marginTop: 2,
  },
  heroWeatherBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    minWidth: 110,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  weatherIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(245, 158, 11, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  weatherTemp: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textInverse,
  },
  weatherCondition: {
    fontSize: 10,
    color: COLORS.textInverseSubtle,
    marginTop: 2,
  },
  heroDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginVertical: SPACING.md,
  },
  heroFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroFooterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroFooterText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textInverseSubtle,
    fontWeight: TYPOGRAPHY.weights.medium,
  },
  heroActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.emerald,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.full,
    gap: 4,
  },
  heroActionText: {
    fontSize: 11,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textInverse,
  },
  filterBar: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SPACING.md,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.full,
  },
  filterChipActive: {
    backgroundColor: COLORS.forestPrimary,
  },
  filterChipInactive: {
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: TYPOGRAPHY.weights.bold,
  },
  filterChipTextActive: {
    color: COLORS.textInverse,
  },
  filterChipTextInactive: {
    color: COLORS.textSecondary,
  },
  badgesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  statCol: {
    flex: 1,
  },
  buttonStack: {
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  flex1: {
    flex: 1,
  },
  progressCard: {
    backgroundColor: COLORS.cardBg,
    padding: SPACING.md + 2,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.sm,
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  progressTitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.semiBold,
    color: COLORS.textPrimary,
  },
  progressValue: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.forestMid,
  },
  stateCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.sm,
    overflow: 'hidden',
  },
  modalBodyText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textSecondary,
    lineHeight: 22,
    marginBottom: SPACING.md,
  },
  modalBadgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  pressed: {
    opacity: 0.8,
  },
});
