import React, { useState } from 'react';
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
import StatusBadge from '../../components/common/StatusBadge';
import { CITIES } from '../../data/mockData';

export default function WeatherInsightsScreen({ navigation }) {
  const [selectedCity, setSelectedCity] = useState(CITIES[0]);

  return (
    <ScreenContainer>
      <AppHeader
        title="Weather Insights"
        subtitle="Open-Meteo Adaptive Energy & Water Logic"
        badgeText="CLIMATE SYNC"
        onBack={() => navigation.goBack()}
      />

      {/* City Switcher Row */}
      <View style={styles.cityRow}>
        {CITIES.slice(0, 5).map((city) => {
          const isSelected = selectedCity.name === city.name;
          return (
            <Pressable
              key={city.name}
              onPress={() => setSelectedCity(city)}
              style={[
                styles.cityChip,
                isSelected && styles.cityChipActive,
              ]}
              accessibilityRole="button"
            >
              <Text
                style={[
                  styles.cityChipText,
                  isSelected && styles.cityChipTextActive,
                ]}
              >
                {city.name}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Live Weather Hero Card */}
      <View style={[styles.weatherHero, SHADOWS.card]}>
        <View style={styles.heroTop}>
          <View>
            <View style={styles.livePill}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>OPEN-METEO TELEMETRY</Text>
            </View>
            <Text style={styles.cityName}>{selectedCity.name}</Text>
            <Text style={styles.climateTag}>{selectedCity.climate}</Text>
          </View>
          <View style={styles.weatherIconBox}>
            <Ionicons name="sunny" size={38} color={COLORS.solarAmberVibrant} />
          </View>
        </View>

        <View style={styles.tempMetricsRow}>
          <View>
            <Text style={styles.bigTemp}>28°C</Text>
            <Text style={styles.tempSubtext}>Feels like 30°C</Text>
          </View>

          <View style={styles.metricsCol}>
            <View style={styles.metricItem}>
              <Ionicons name="water-outline" size={15} color={COLORS.waterBlue} />
              <Text style={styles.metricLabel}>Humidity: </Text>
              <Text style={styles.metricVal}>54% RH</Text>
            </View>
            <View style={styles.metricItem}>
              <Ionicons name="rainy-outline" size={15} color={COLORS.waterBlue} />
              <Text style={styles.metricLabel}>Rain Chance: </Text>
              <Text style={styles.metricVal}>10%</Text>
            </View>
            <View style={styles.metricItem}>
              <Ionicons name="speedometer-outline" size={15} color={COLORS.emerald} />
              <Text style={styles.metricLabel}>Wind: </Text>
              <Text style={styles.metricVal}>12 km/h</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Appliance Impact Advisories */}
      <SectionHeader
        title="Appliance Efficiency Advisories"
        subtitle="Automatic operational rules derived from current weather"
      />

      {/* 1. Desert Cooler Advisory */}
      <View style={[styles.advisoryCard, SHADOWS.card]}>
        <View style={styles.advisoryTopRow}>
          <View style={[styles.iconBox, { backgroundColor: COLORS.waterBlueLight }]}>
            <Ionicons name="water" size={20} color={COLORS.waterBlue} />
          </View>
          <View style={styles.advisoryMeta}>
            <Text style={styles.advisoryTitle}>Desert Cooler: Optimal Conditions</Text>
            <StatusBadge label="Efficiency: 92%" variant="success" size="sm" />
          </View>
        </View>
        <Text style={styles.advisoryBody}>
          Current outdoor humidity is 54% (under the 65% RH threshold). Evaporative
          cooling is highly effective right now, consuming 85% less power than an AC.
        </Text>
      </View>

      {/* 2. AC Setpoint Advisory */}
      <View style={[styles.advisoryCard, SHADOWS.card]}>
        <View style={styles.advisoryTopRow}>
          <View style={[styles.iconBox, { backgroundColor: COLORS.solarAmberLight }]}>
            <Ionicons name="snow" size={20} color={COLORS.solarAmber} />
          </View>
          <View style={styles.advisoryMeta}>
            <Text style={styles.advisoryTitle}>Air Conditioner: Inverter Mod</Text>
            <StatusBadge label="Lock at 24°C" variant="energy" size="sm" />
          </View>
        </View>
        <Text style={styles.advisoryBody}>
          Exterior temperature is 28°C. A 24°C setpoint requires minimal compressor
          power while maintaining human comfort. Avoid lowering setpoint to 18°C.
        </Text>
      </View>

      {/* 3. Laundry Drying Advisory */}
      <View style={[styles.advisoryCard, SHADOWS.card]}>
        <View style={styles.advisoryTopRow}>
          <View style={[styles.iconBox, { backgroundColor: COLORS.emeraldLight }]}>
            <Ionicons name="sunny" size={20} color={COLORS.emerald} />
          </View>
          <View style={styles.advisoryMeta}>
            <Text style={styles.advisoryTitle}>Laundry: Outdoor Air Drying</Text>
            <StatusBadge label="Save 100% Dryer Power" variant="success" size="sm" />
          </View>
        </View>
        <Text style={styles.advisoryBody}>
          Clear skies and warm breezes allow 100% natural clothes drying. Avoid
          running electric clothes dryers today.
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  cityRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SPACING.md,
  },
  cityChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  cityChipActive: {
    backgroundColor: COLORS.forestPrimary,
    borderColor: COLORS.forestPrimary,
  },
  cityChipText: {
    fontSize: 12,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textSecondary,
  },
  cityChipTextActive: {
    color: COLORS.textInverse,
  },
  weatherHero: {
    backgroundColor: COLORS.forestDeep,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: SPACING.lg,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.full,
    alignSelf: 'flex-start',
    gap: 5,
    marginBottom: 6,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.emeraldVibrant,
  },
  liveText: {
    fontSize: 9,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.emeraldGlow,
    letterSpacing: 0.8,
  },
  cityName: {
    fontSize: 22,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textInverse,
  },
  climateTag: {
    fontSize: 12,
    color: COLORS.textInverseSubtle,
    marginTop: 2,
  },
  weatherIconBox: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tempMetricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    paddingTop: SPACING.md,
  },
  bigTemp: {
    fontSize: 44,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textInverse,
    letterSpacing: -1.5,
  },
  tempSubtext: {
    fontSize: 12,
    color: COLORS.textInverseSubtle,
    marginTop: 2,
  },
  metricsCol: {
    gap: 4,
  },
  metricItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricLabel: {
    fontSize: 11,
    color: COLORS.textInverseSubtle,
  },
  metricVal: {
    fontSize: 11,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textInverse,
  },
  advisoryCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.md,
  },
  advisoryTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  advisoryMeta: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  advisoryTitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
  },
  advisoryBody: {
    fontSize: TYPOGRAPHY.sizes.xs + 1,
    color: COLORS.textTertiary,
    lineHeight: 19,
  },
});
