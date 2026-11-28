import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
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
import AppButton from '../../components/common/AppButton';
import ProgressIndicator from '../../components/common/ProgressIndicator';
import StatusBadge from '../../components/common/StatusBadge';

export default function AuditResultsScreen({ route, navigation }) {
  const { auditRecord } = route.params || {};

  // Safe defaults if route params are empty
  const record = auditRecord || {
    applianceName: 'Dual Inverter Split AC',
    applianceCategory: 'air_conditioner',
    applianceBrand: 'LG',
    score: 86,
    grade: 'A',
    energyDailyKwh: 5.46,
    energyMonthlyKwh: 163.8,
    waterDailyLiters: 0,
    waterMonthlyLiters: 0,
    electricityCostDaily: 46.41,
    electricityCostMonthly: 1392.3,
    waterCostDaily: 0,
    waterCostMonthly: 0,
    totalCostMonthly: 1392.3,
    potentialSavings: {
      savedKwhMonthly: 36.0,
      savedWaterLitersMonthly: 0,
      savedRupeesMonthly: 306.0,
      isEstimate: true,
    },
    recommendations: [
      {
        id: 'rec_1',
        pillar: 'Temperature Settings',
        category: 'Setpoint Optimization',
        title: 'Lock Setpoint to 24°C (BEE Standard)',
        advice: 'Raising setpoint from 21°C to 24°C cuts compressor load by 18% without loss of comfort.',
        estimatedSavings: 'Save ~₹280 / month',
      },
    ],
    weatherContext: {
      available: true,
      cityName: 'Delhi NCR',
      temperature: 32,
      humidity: 42,
      condition: 'Clear Sky',
      note: 'Live Open-Meteo ambient climate synchronized.',
    },
    timestampFormatted: 'Today at 12:00 PM',
  };

  const {
    applianceName,
    applianceBrand,
    score = 85,
    grade = 'A',
    energyDailyKwh = 0,
    energyMonthlyKwh = 0,
    waterDailyLiters = 0,
    waterMonthlyLiters = 0,
    totalCostMonthly = 0,
    potentialSavings = {},
    recommendations = [],
    weatherContext = {},
    timestampFormatted = 'Recently',
  } = record;

  const isWaterApp = waterDailyLiters > 0 || waterMonthlyLiters > 0;

  return (
    <ScreenContainer>
      <AppHeader
        title="Audit Results"
        subtitle={`Computed ${timestampFormatted}`}
        badgeText="AUDIT VERIFIED"
        onBack={() => navigation.navigate('MainTabs')}
      />

      {/* Main Score Hero Card */}
      <View style={[styles.heroCard, SHADOWS.card]}>
        <View style={styles.badgeRow}>
          <View style={styles.gradeCircle}>
            <Text style={styles.gradeText}>{grade}</Text>
          </View>
          <View style={styles.heroTextCol}>
            <View style={styles.appliancePill}>
              <Text style={styles.appliancePillText}>
                {applianceBrand} • {applianceName}
              </Text>
            </View>
            <Text style={styles.scoreNumber}>{score} / 100</Text>
            <Text style={styles.scoreSubtext}>
              {score >= 85 ? 'High Efficiency Rating' : 'Moderate Savings Opportunity'}
            </Text>
          </View>
        </View>

        <View style={styles.progressBlock}>
          <ProgressIndicator progress={score / 100} color={COLORS.emeraldVibrant} height={8} />
        </View>

        {/* Projected Savings Banner - Clearly labeled as estimates */}
        <View style={styles.savingsHeroBox}>
          <Ionicons name="sparkles" size={18} color={COLORS.emeraldGlow} />
          <View style={styles.savingsTextCol}>
            <Text style={styles.savingsHeroTitle}>Projected Potential Monthly Savings (Est.)</Text>
            <Text style={styles.savingsHeroText}>
              Save ₹{potentialSavings.savedRupeesMonthly || 0} • {potentialSavings.savedKwhMonthly || 0} kWh
              {potentialSavings.savedWaterLitersMonthly > 0 ? ` • ${potentialSavings.savedWaterLitersMonthly} L` : ''}
            </Text>
          </View>
        </View>
      </View>

      {/* Telemetry Breakdown (Daily & Monthly Projections) */}
      <SectionHeader
        title="Estimated Resource Consumption"
        subtitle="Formula-based projections from active usage patterns"
      />
      <View style={[styles.metricsCard, SHADOWS.card]}>
        <View style={styles.metricsRow}>
          <View style={styles.metricBlock}>
            <View style={styles.metricIconRow}>
              <Ionicons name="flash" size={15} color={COLORS.solarAmber} />
              <Text style={styles.metricTitle}>Daily Energy (Est.)</Text>
            </View>
            <Text style={styles.metricValue}>{energyDailyKwh} kWh</Text>
            <Text style={styles.metricSub}>Est. ₹{record.electricityCostDaily || 0} / day</Text>
          </View>

          <View style={styles.verticalDivider} />

          <View style={styles.metricBlock}>
            <View style={styles.metricIconRow}>
              <Ionicons name="calendar-outline" size={15} color={COLORS.emerald} />
              <Text style={styles.metricTitle}>Monthly Energy (Est.)</Text>
            </View>
            <Text style={styles.metricValue}>{energyMonthlyKwh} kWh</Text>
            <Text style={styles.metricSub}>Est. ₹{record.electricityCostMonthly || 0} / month</Text>
          </View>
        </View>

        {isWaterApp && (
          <>
            <View style={styles.horizontalDivider} />
            <View style={styles.metricsRow}>
              <View style={styles.metricBlock}>
                <View style={styles.metricIconRow}>
                  <Ionicons name="water" size={15} color={COLORS.waterBlue} />
                  <Text style={styles.metricTitle}>Daily Water (Est.)</Text>
                </View>
                <Text style={styles.metricValue}>{waterDailyLiters} Liters</Text>
                <Text style={styles.metricSub}>Est. ₹{record.waterCostDaily || 0} / day</Text>
              </View>

              <View style={styles.verticalDivider} />

              <View style={styles.metricBlock}>
                <View style={styles.metricIconRow}>
                  <Ionicons name="water-outline" size={15} color={COLORS.waterBlue} />
                  <Text style={styles.metricTitle}>Monthly Water (Est.)</Text>
                </View>
                <Text style={styles.metricValue}>{waterMonthlyLiters} Liters</Text>
                <Text style={styles.metricSub}>Est. ₹{record.waterCostMonthly || 0} / month</Text>
              </View>
            </View>
          </>
        )}

        <View style={styles.horizontalDivider} />
        <View style={styles.totalCostRow}>
          <Text style={styles.totalCostLabel}>Estimated Monthly Utility Expense</Text>
          <Text style={styles.totalCostValue}>₹{totalCostMonthly}</Text>
        </View>
      </View>

      {/* Ambient Climate Integration Card */}
      <View style={[styles.weatherBox, SHADOWS.sm]}>
        <View style={styles.weatherHeader}>
          <Ionicons
            name={weatherContext.available ? 'cloud-done-outline' : 'cloud-offline-outline'}
            size={18}
            color={weatherContext.available ? COLORS.emerald : COLORS.solarAmber}
          />
          <Text style={styles.weatherTitle}>
            Ambient Climate Context: {weatherContext.cityName || 'Local City'}
          </Text>
        </View>
        <Text style={styles.weatherSub}>
          {weatherContext.available
            ? `${weatherContext.temperature}°C • ${weatherContext.humidity}% RH • ${weatherContext.condition}`
            : weatherContext.note || 'Offline climatic assumptions applied.'}
        </Text>
      </View>

      {/* Categorized Rule-Based Efficiency Recommendations */}
      <SectionHeader
        title="Prioritized Efficiency Recommendations"
        subtitle="Rule-based actions to restore optimum efficiency"
      />
      <View style={styles.recommendationsList}>
        {recommendations.length > 0 ? (
          recommendations.map((rec, idx) => (
            <View key={rec.id || idx} style={[styles.recCard, SHADOWS.card]}>
              <View style={styles.recHeader}>
                <View style={styles.recIconCircle}>
                  <Ionicons name={rec.icon || 'bulb-outline'} size={18} color={COLORS.forestDeep} />
                </View>
                <View style={styles.recMetaCol}>
                  <Text style={styles.recPillar}>{rec.pillar || rec.category || 'Efficiency Rule'}</Text>
                  <Text style={styles.recTitle}>{rec.title}</Text>
                </View>
              </View>
              <Text style={styles.recAdvice}>{rec.advice}</Text>
              <View style={styles.recFooter}>
                <Ionicons name="sparkles" size={13} color={COLORS.emerald} />
                <Text style={styles.recSavings}>{rec.estimatedSavings}</Text>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.emptyRecText}>No critical efficiency leaks detected.</Text>
        )}
      </View>

      {/* Action Buttons Block */}
      <View style={styles.actionsBlock}>
        <AppButton
          title="View In Resource Analytics"
          icon="stats-chart-outline"
          variant="outline"
          size="md"
          onPress={() => navigation.navigate('MainTabs', { screen: 'AnalyticsTab' })}
        />
        <AppButton
          title="Run Another Audit"
          icon="refresh-outline"
          variant="primary"
          size="md"
          onPress={() => navigation.navigate('ResourceAudit')}
        />
        <AppButton
          title="Return to Home Dashboard"
          icon="home-outline"
          variant="secondary"
          size="md"
          onPress={() => navigation.navigate('MainTabs')}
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
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: SPACING.lg,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: SPACING.md,
  },
  gradeCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.emeraldVibrant,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  gradeText: {
    fontSize: 32,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textInverse,
  },
  heroTextCol: {
    flex: 1,
  },
  appliancePill: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.full,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  appliancePillText: {
    fontSize: 10,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.emeraldGlow,
  },
  scoreNumber: {
    fontSize: 26,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textInverse,
  },
  scoreSubtext: {
    fontSize: 12,
    color: COLORS.textInverseSubtle,
    marginTop: 2,
  },
  progressBlock: {
    marginBottom: SPACING.md,
  },
  savingsHeroBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    gap: 12,
  },
  savingsTextCol: {
    flex: 1,
  },
  savingsHeroTitle: {
    fontSize: 10,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.emeraldGlow,
    letterSpacing: 0.5,
  },
  savingsHeroText: {
    fontSize: 13,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textInverse,
    marginTop: 2,
  },
  metricsCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.md,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metricBlock: {
    flex: 1,
  },
  metricIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 4,
  },
  metricTitle: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: TYPOGRAPHY.weights.bold,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
  },
  metricSub: {
    fontSize: 11,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  verticalDivider: {
    width: 1,
    height: 44,
    backgroundColor: COLORS.canvas,
    marginHorizontal: SPACING.md,
  },
  horizontalDivider: {
    height: 1,
    backgroundColor: COLORS.canvas,
    marginVertical: SPACING.md,
  },
  totalCostRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalCostLabel: {
    fontSize: 12,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textSecondary,
  },
  totalCostValue: {
    fontSize: 16,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.forestDeep,
  },
  weatherBox: {
    backgroundColor: COLORS.canvas,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.md,
  },
  weatherHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  weatherTitle: {
    fontSize: 12,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
  },
  weatherSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  recommendationsList: {
    gap: 12,
    marginBottom: SPACING.lg,
  },
  recCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  recHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 8,
  },
  recIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.emeraldLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recMetaCol: {
    flex: 1,
  },
  recPillar: {
    fontSize: 10,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.emeraldVibrant,
    letterSpacing: 0.6,
  },
  recTitle: {
    fontSize: 13,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  recAdvice: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
    marginBottom: 10,
  },
  recFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderTopWidth: 1,
    borderTopColor: COLORS.canvas,
    paddingTop: 8,
  },
  recSavings: {
    fontSize: 11,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.emerald,
  },
  emptyRecText: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginVertical: SPACING.md,
  },
  actionsBlock: {
    gap: 10,
    marginBottom: SPACING.xxl,
  },
});
