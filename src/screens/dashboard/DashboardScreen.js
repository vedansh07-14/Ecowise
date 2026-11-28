import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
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
import StatCard from '../../components/common/StatCard';
import ApplianceCard from '../../components/common/ApplianceCard';
import AppButton from '../../components/common/AppButton';
import StatusBadge from '../../components/common/StatusBadge';
import { useAppliances } from '../../context/ApplianceContext';
import { useSettings } from '../../context/SettingsContext';
import auditStorage from '../../services/storage/auditStorage';
import weatherService from '../../services/api/weatherService';
import { CITIES } from '../../data/mockData';
import {
  calculateFleetResourceTotals,
  calculateFleetSavings,
} from '../../utils/calculations';

export default function DashboardScreen({ navigation }) {
  const { appliances, toggleAppliancePower, setLastOpened, refreshAppliances, loading } = useAppliances();
  const { settings } = useSettings();

  const [cachedWeather, setCachedWeather] = useState(null);
  const [recentAudits, setRecentAudits] = useState([]);

  // Load weather and recent audit records
  const loadDashboardData = useCallback(async () => {
    try {
      // 1. Instantly display cached weather & past audits to prevent UI flicker
      const [weatherCache, audits] = await Promise.all([
        auditStorage.getCachedWeather(),
        auditStorage.getAuditHistory(),
      ]);
      if (weatherCache) {
        setCachedWeather(weatherCache);
      }
      setRecentAudits(audits);

      // 2. Actively fetch real live Open-Meteo atmospheric telemetry for user preferred city
      try {
        const cityName = settings?.preferredCity || 'Delhi NCR';
        const cityConfig =
          CITIES.find((c) => c.name.toLowerCase().includes(cityName.toLowerCase())) ||
          CITIES[0];

        const liveWeather = await weatherService.fetchWeather(
          cityConfig.lat,
          cityConfig.lon,
          cityConfig.name
        );
        if (liveWeather) {
          setCachedWeather(liveWeather);
        }
      } catch (weatherErr) {
        // Graceful offline or test environment fallback without unhandled rejections
      }
    } catch (e) {
      console.warn('Dashboard data fetch error:', e);
    }
  }, [settings?.preferredCity]);

  useEffect(() => {
    loadDashboardData();
    const unsubscribe = navigation.addListener('focus', () => {
      loadDashboardData();
    });
    return unsubscribe;
  }, [navigation, loadDashboardData]);

  const handleTogglePower = (val, targetAppliance) => {
    toggleAppliancePower(targetAppliance.id, val);
  };

  const handleAppliancePress = (appliance) => {
    setLastOpened(appliance.id);
    navigation.navigate('ApplianceDetails', { applianceId: appliance.id });
  };

  // Dynamic fleet calculations
  const activeCount = appliances.filter((a) => a.isActive).length;
  const dailyTotals = calculateFleetResourceTotals(appliances, settings, 'day');
  const monthlyTotals = calculateFleetResourceTotals(appliances, settings, 'month');
  const savingsAnalysis = calculateFleetSavings(appliances, settings);

  // Dynamic Sustainability Score (0-100) based on fleet BEE star ratings & recent audits
  const appliancesWithRating = appliances.filter((a) => a.starRating !== undefined && a.starRating !== null && a.starRating !== '');
  const averageStarRating =
    appliancesWithRating.length > 0
      ? appliancesWithRating.reduce((sum, a) => sum + Number(a.starRating), 0) / appliancesWithRating.length
      : null;

  const sustainabilityScore = recentAudits.length > 0
    ? Math.round(recentAudits[0].score)
    : averageStarRating !== null
    ? Math.round((averageStarRating / (28 / 6)) * 88)
    : '--';

  const scoreTier =
    sustainabilityScore === '--'
      ? 'No Appliances Connected'
      : sustainabilityScore >= 90
      ? 'Elite 5-Star Fleet'
      : sustainabilityScore >= 80
      ? 'Excellent Tier'
      : sustainabilityScore >= 65
      ? 'Standard Tier'
      : 'Optimization Needed';

  // Real live weather telemetry formatting (handles both top-level and nested schemas)
  const displayCity =
    cachedWeather?.cityName ||
    cachedWeather?.city ||
    settings?.preferredCity ||
    'Delhi NCR';

  const rawTemp =
    cachedWeather?.temperature !== undefined
      ? cachedWeather.temperature
      : cachedWeather?.current?.temperature;

  const displayTemp =
    rawTemp !== undefined && rawTemp !== null
      ? `${Math.round(rawTemp)}°C`
      : '28°C';

  const rawHumidity =
    cachedWeather?.humidity !== undefined
      ? cachedWeather.humidity
      : cachedWeather?.current?.humidity;

  const displayHumidity =
    rawHumidity !== undefined && rawHumidity !== null
      ? `${Math.round(rawHumidity)}% RH`
      : '54% RH';

  const displayCondition =
    cachedWeather?.condition ||
    cachedWeather?.description ||
    cachedWeather?.current?.condition ||
    'Clear';

  const weatherIcon =
    cachedWeather?.icon ||
    cachedWeather?.current?.icon ||
    (displayCondition.toLowerCase().includes('rain') ? 'rainy' : 'partly-sunny');

  // Highest draw appliance
  const highestPowerAppliance = appliances.reduce(
    (max, cur) => ((cur.powerRating || cur.watts || 0) > (max.powerRating || max.watts || 0) ? cur : max),
    appliances[0] || {}
  );

  const handleRefresh = async () => {
    await Promise.all([refreshAppliances(), loadDashboardData()]);
  };

  return (
    <ScreenContainer refreshing={loading} onRefresh={handleRefresh}>
      {/* Top Header with Notification Trigger */}
      <AppHeader
        title="EcoWise Home"
        subtitle={`${activeCount} of ${appliances.length} Connected Devices Active`}
        badgeText="SMART FLEET"
        rightIcon="notifications-outline"
        onRightAction={() => navigation.navigate('Notifications')}
      />

      {/* Hero Sustainability Hub */}
      <View style={[styles.heroCard, SHADOWS.card]}>
        <View style={styles.heroTopRow}>
          <View>
            <View style={styles.heroPill}>
              <Ionicons name="sparkles" size={12} color={COLORS.emeraldGlow} />
              <Text style={styles.heroPillText}>SUSTAINABILITY INDEX</Text>
            </View>
            <Text style={styles.heroScore}>{sustainabilityScore}</Text>
            <Text style={styles.heroScoreLabel}>EcoScore • {scoreTier}</Text>
          </View>

          {/* Real Weather Telemetry Banner */}
          <Pressable
            onPress={() => navigation.navigate('WeatherInsights')}
            style={({ pressed }) => [
              styles.weatherBadge,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Weather Insights"
          >
            <View style={styles.weatherIconCircle}>
              <Ionicons
                name={weatherIcon}
                size={20}
                color={COLORS.solarAmberVibrant}
              />
            </View>
            <Text style={styles.weatherTemp}>{displayTemp}</Text>
            <Text style={styles.weatherCondition} numberOfLines={1}>
              {displayCity} • {displayCondition}
            </Text>
          </Pressable>
        </View>

        <View style={styles.heroDivider} />

        <View style={styles.heroFooter}>
          <View style={styles.heroFooterItem}>
            <Ionicons name="leaf-outline" size={15} color={COLORS.emeraldGlow} />
            <Text style={styles.heroFooterText}>
              {savingsAnalysis.totalPotentialSavingsRupees > 0
                ? `₹${savingsAnalysis.totalPotentialSavingsRupees} potential monthly savings`
                : 'Add appliances to uncover savings'}
            </Text>
          </View>

          <Pressable
            onPress={() => navigation.navigate('ResourceAudit')}
            style={({ pressed }) => [
              styles.auditBtn,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
          >
            <Text style={styles.auditBtnText}>Run Audit</Text>
            <Ionicons name="chevron-forward" size={13} color={COLORS.textInverse} />
          </Pressable>
        </View>
      </View>

      {/* Quick Resource Stat Cards (Daily & Monthly Live Totals) */}
      <SectionHeader
        title="Today's Resource Glance"
        subtitle="Estimated consumption • Appliance specs & usage"
        actionLabel="Analytics"
        onActionPress={() => navigation.navigate('AnalyticsTab')}
      />
      <View style={styles.statsRow}>
        <View style={styles.statCol}>
          <StatCard
            label="Daily Energy"
            value={dailyTotals.hasCalculableEnergy ? `${dailyTotals.totalKwh} kWh` : '-- kWh'}
            subtext={dailyTotals.hasCalculableEnergy ? `Est. ₹${dailyTotals.totalElectricityCost} / day` : 'Awaiting appliance specs'}
            icon="flash"
            iconColor={COLORS.solarAmber}
            iconBgColor={COLORS.solarAmberLight}
            trend={dailyTotals.hasCalculableEnergy ? `${monthlyTotals.totalKwh} kWh/mo` : '-- kWh/mo'}
            trendDirection="down"
            onPress={() => navigation.navigate('AnalyticsTab')}
          />
        </View>
        <View style={styles.statCol}>
          <StatCard
            label="Daily Water"
            value={dailyTotals.hasCalculableWater ? `${dailyTotals.totalWaterLiters} L` : '-- L'}
            subtext={
              dailyTotals.hasCalculableWater
                ? `Est. ₹${dailyTotals.totalWaterCost} / day`
                : (appliances.some((a) => ['washing_machine', 'desert_cooler'].includes(a.category))
                    ? 'Water specs needed'
                    : 'No water draw')
            }
            icon="water"
            iconColor={COLORS.waterBlue}
            iconBgColor={COLORS.waterBlueLight}
            trend={dailyTotals.hasCalculableWater ? `${monthlyTotals.totalWaterLiters} L/mo` : '-- L/mo'}
            trendDirection="down"
            onPress={() => navigation.navigate('AnalyticsTab')}
          />
        </View>
      </View>

      {/* Estimate Transparency Disclaimer */}
      <View style={styles.estimateDisclaimerRow}>
        <Ionicons name="information-circle-outline" size={13} color={COLORS.textTertiary} />
        <Text style={styles.estimateDisclaimerText}>
          Estimated consumption • Calculated using appliance specifications and user-provided usage.
        </Text>
      </View>

      {/* Fleet Overview Badge Bar */}
      <View style={[styles.fleetOverviewCard, SHADOWS.card]}>
        <View style={styles.overviewMetric}>
          <Text style={styles.overviewVal}>{appliances.length}</Text>
          <Text style={styles.overviewLbl}>Total Units</Text>
        </View>
        <View style={styles.overviewDivider} />
        <View style={styles.overviewMetric}>
          <Text style={[styles.overviewVal, { color: COLORS.emeraldVibrant }]}>{activeCount}</Text>
          <Text style={styles.overviewLbl}>Active Now</Text>
        </View>
        <View style={styles.overviewDivider} />
        <View style={styles.overviewMetric}>
          <Text style={[styles.overviewVal, { color: COLORS.solarAmber }]}>
            {highestPowerAppliance && (highestPowerAppliance.powerRating || highestPowerAppliance.watts)
              ? `${highestPowerAppliance.powerRating || highestPowerAppliance.watts}W`
              : '-- W'}
          </Text>
          <Text style={styles.overviewLbl}>
            Peak Load ({highestPowerAppliance?.name ? highestPowerAppliance.name.split(' ')[0] : 'None'})
          </Text>
        </View>
      </View>

      {/* Connected Appliances Preview */}
      <SectionHeader
        title="Connected Appliances"
        subtitle="Tap to view telemetry, modes, and star ratings"
        actionLabel={appliances.length > 0 ? `View All (${appliances.length})` : undefined}
        onActionPress={() => navigation.navigate('AppliancesTab')}
      />

      {appliances.length === 0 ? (
        <View style={[styles.emptyAppliancesCard, SHADOWS.card]}>
          <View style={styles.emptyIconCircle}>
            <Ionicons name="hardware-chip-outline" size={32} color={COLORS.forestPrimary} />
          </View>
          <Text style={styles.emptyAppliancesTitle}>No Appliances Added</Text>
          <Text style={styles.emptyAppliancesSub}>
            EcoWise calculates resource consumption exclusively from your real appliances. Add your first refrigerator, AC, washer, or cooler to start tracking.
          </Text>
          <View style={styles.emptyBtnWrap}>
            <AppButton
              title="Add Your First Appliance"
              icon="add-circle-outline"
              variant="primary"
              size="md"
              onPress={() => navigation.navigate('AddAppliance')}
            />
          </View>
        </View>
      ) : (
        <>
          {dailyTotals.incompleteAppliancesCount > 0 && (
            <View style={styles.incompleteBanner}>
              <Ionicons name="alert-circle" size={20} color={COLORS.solarAmber} />
              <View style={styles.incompleteBannerCol}>
                <Text style={styles.incompleteBannerTitle}>
                  Setup Incomplete ({dailyTotals.incompleteAppliancesCount} device{dailyTotals.incompleteAppliancesCount > 1 ? 's' : ''})
                </Text>
                <Text style={styles.incompleteBannerSub}>
                  Please provide rated wattage or wash cycle specifications to enable calculations.
                </Text>
              </View>
            </View>
          )}

          {appliances.slice(0, 3).map((item) => (
            <ApplianceCard
              key={item.id}
              appliance={item}
              tariff={settings.electricityTariff}
              onTogglePower={handleTogglePower}
              onPress={handleAppliancePress}
            />
          ))}
        </>
      )}

      {/* Recent Audits Section */}
      <SectionHeader
        title="Recent Resource Audits"
        subtitle="Audited telemetry history & grade reports"
        actionLabel={recentAudits.length > 0 ? "New Audit" : undefined}
        onActionPress={() => navigation.navigate('ResourceAudit')}
      />

      {recentAudits.length > 0 ? (
        recentAudits.slice(0, 2).map((audit) => {
          const auditedAppliance = appliances.find((a) => a.id === audit.applianceId);
          return (
            <Pressable
              key={audit.id}
              onPress={() => navigation.navigate('AuditResults', { auditRecord: audit })}
              style={({ pressed }) => [
                styles.auditHistoryCard,
                SHADOWS.card,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.auditIconBadge}>
                <Text style={styles.auditGradeText}>{audit.grade || 'A'}</Text>
              </View>

              <View style={styles.auditTextCol}>
                <View style={styles.auditCardTop}>
                  <Text style={styles.auditApplianceName}>
                    {auditedAppliance ? auditedAppliance.name : 'Fleet Resource Audit'}
                  </Text>
                  <StatusBadge label={`Score ${audit.score}/100`} variant="success" size="sm" />
                </View>

                <Text style={styles.auditSub}>
                  {audit.energyConsumption} kWh • Est. ₹{audit.estimatedCost} •{' '}
                  {new Date(audit.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                </Text>
              </View>

              <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
            </Pressable>
          );
        })
      ) : (
        <View style={styles.emptyAuditBox}>
          <Ionicons name="analytics-outline" size={28} color={COLORS.forestMid} />
          <Text style={styles.emptyAuditTitle}>No Audits Completed Yet</Text>
          <Text style={styles.emptyAuditSub}>
            Run your first smart resource audit to calculate precise kilowatt-hour waste and water recovery.
          </Text>
          <View style={styles.emptyAuditBtnWrapper}>
            <AppButton
              title="Launch Smart Audit"
              icon="sparkles"
              size="sm"
              variant="outline"
              onPress={() => navigation.navigate('ResourceAudit')}
            />
          </View>
        </View>
      )}

      {/* Quick Action Navigation Buttons */}
      <View style={styles.quickActions}>
        <AppButton
          title="Add New Appliance"
          icon="add-circle-outline"
          variant="secondary"
          size="md"
          onPress={() => navigation.navigate('AddAppliance')}
        />
        <AppButton
          title="View Conservation Recommendations"
          icon="bulb-outline"
          variant="outline"
          size="md"
          onPress={() => navigation.navigate('Recommendations')}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: COLORS.forestDeep,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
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
  weatherBadge: {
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
    maxWidth: 130,
    textAlign: 'center',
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
  auditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.emerald,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.full,
    gap: 4,
  },
  auditBtnText: {
    fontSize: 11,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textInverse,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  statCol: {
    flex: 1,
  },
  fleetOverviewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.md,
  },
  overviewMetric: {
    alignItems: 'center',
  },
  overviewVal: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
  },
  overviewLbl: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: TYPOGRAPHY.weights.medium,
    marginTop: 2,
  },
  overviewDivider: {
    width: 1,
    height: 24,
    backgroundColor: COLORS.borderSubtle,
  },
  auditHistoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: 8,
    gap: 12,
  },
  auditIconBadge: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.emeraldLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  auditGradeText: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.forestMid,
  },
  auditTextCol: {
    flex: 1,
  },
  auditCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  auditApplianceName: {
    fontSize: TYPOGRAPHY.sizes.xs + 1,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
  },
  auditSub: {
    fontSize: 10,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  emptyAuditBox: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    borderStyle: 'dashed',
    marginBottom: SPACING.md,
  },
  emptyAuditTitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
    marginTop: 6,
  },
  emptyAuditSub: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textTertiary,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 10,
    maxWidth: 260,
  },
  emptyAuditBtnWrapper: {
    width: '100%',
    maxWidth: 200,
  },
  emptyAppliancesCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.md,
  },
  emptyIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  emptyAppliancesTitle: {
    fontSize: TYPOGRAPHY.sizes.md,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  emptyAppliancesSub: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SPACING.lg,
    maxWidth: 280,
  },
  emptyBtnWrap: {
    width: '100%',
  },
  incompleteBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  incompleteBannerCol: {
    flex: 1,
  },
  incompleteBannerTitle: {
    fontSize: TYPOGRAPHY.sizes.xs + 1,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.solarAmber,
  },
  incompleteBannerSub: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
    lineHeight: 16,
  },
  quickActions: {
    gap: 10,
    marginTop: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  pressed: {
    opacity: 0.75,
  },
  estimateDisclaimerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.xs,
    marginBottom: SPACING.sm,
    paddingHorizontal: SPACING.sm,
  },
  estimateDisclaimerText: {
    fontSize: 11,
    color: COLORS.textTertiary,
    marginLeft: 4,
    textAlign: 'center',
    fontWeight: '500',
  },
});
