import React from 'react';
import {
  StyleSheet,
  View,
  Text,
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

export default function AuditResultsScreen({ route, navigation }) {
  const { score = 85, grade = 'A', date = 'Today' } = route.params || {};

  return (
    <ScreenContainer>
      <AppHeader
        title="Audit Results"
        subtitle={`Computed on ${date}`}
        badgeText="COMPLETED"
        onBack={() => navigation.goBack()}
      />

      {/* Main Score Hero Card */}
      <View style={[styles.heroCard, SHADOWS.card]}>
        <View style={styles.badgeRow}>
          <View style={styles.gradeCircle}>
            <Text style={styles.gradeText}>{grade}</Text>
          </View>
          <View style={styles.heroTextCol}>
            <Text style={styles.scoreNumber}>{score} / 100</Text>
            <Text style={styles.scoreSubtext}>
              {score >= 80 ? 'High Energy & Water Efficiency' : 'Moderate Savings Opportunity'}
            </Text>
          </View>
        </View>

        <View style={styles.progressBlock}>
          <ProgressIndicator progress={score / 100} color={COLORS.emeraldVibrant} height={10} />
        </View>

        <View style={styles.savingsHeroBox}>
          <Ionicons name="sparkles" size={16} color={COLORS.emeraldGlow} />
          <Text style={styles.savingsHeroText}>
            Potential Monthly Savings: ₹580 • 65 kWh • 240 Liters
          </Text>
        </View>
      </View>

      {/* Recommended Improvements Checklist */}
      <SectionHeader
        title="Prioritized Improvements"
        subtitle="Key operational changes to raise your EcoScore"
      />
      <View style={[styles.improvementsCard, SHADOWS.card]}>
        {[
          {
            title: 'Raise AC Setpoint to 24°C',
            impact: 'Save ₹420 / mo',
            icon: 'snow-outline',
            color: COLORS.solarAmber,
          },
          {
            title: 'Schedule Desert Cooler below 65% RH',
            impact: 'Prevent clamminess & energy waste',
            icon: 'water-outline',
            color: COLORS.waterBlue,
          },
          {
            title: 'Cold Water Eco-Wash for Laundry',
            impact: 'Save 22 kWh / mo',
            icon: 'shirt-outline',
            color: COLORS.emerald,
          },
          {
            title: 'Routine Air Filter Cleaning',
            impact: 'Restore 12% cooling airflow',
            icon: 'construct-outline',
            color: COLORS.forestMid,
          },
        ].map((item, index) => (
          <View key={item.title} style={styles.improvementItem}>
            <View style={[styles.itemIconBox, { backgroundColor: COLORS.canvas }]}>
              <Ionicons name={item.icon} size={18} color={item.color} />
            </View>
            <View style={styles.itemTextCol}>
              <Text style={styles.itemTitle}>{item.title}</Text>
              <Text style={styles.itemImpact}>{item.impact}</Text>
            </View>
            <Ionicons name="checkmark-circle-outline" size={20} color={COLORS.emerald} />
          </View>
        ))}
      </View>

      {/* Action Buttons */}
      <View style={styles.actionsBlock}>
        <AppButton
          title="View Conservation Recommendations"
          icon="bulb-outline"
          variant="primary"
          size="lg"
          onPress={() => navigation.navigate('Recommendations')}
        />
        <AppButton
          title="Return to Dashboard"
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
    padding: SPACING.xl,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: SPACING.md,
  },
  gradeCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.emeraldLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.emeraldVibrant,
  },
  gradeText: {
    fontSize: 28,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.forestDeep,
  },
  heroTextCol: {
    flex: 1,
  },
  scoreNumber: {
    fontSize: 32,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textInverse,
    letterSpacing: -1,
  },
  scoreSubtext: {
    fontSize: TYPOGRAPHY.sizes.xs + 1,
    color: COLORS.textInverseSubtle,
    marginTop: 2,
  },
  progressBlock: {
    marginVertical: SPACING.xs,
  },
  savingsHeroBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginTop: SPACING.md,
    gap: 8,
  },
  savingsHeroText: {
    fontSize: TYPOGRAPHY.sizes.xs + 1,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.emeraldGlow,
    flex: 1,
  },
  improvementsCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.lg,
    gap: 12,
  },
  improvementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 4,
  },
  itemIconBox: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemTextCol: {
    flex: 1,
  },
  itemTitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
  },
  itemImpact: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  actionsBlock: {
    gap: 10,
    marginBottom: SPACING.xxl,
  },
});
