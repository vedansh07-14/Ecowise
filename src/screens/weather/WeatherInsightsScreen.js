import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  ScrollView,
  TextInput,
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
import AppHeader from '../../components/common/AppHeader';
import SectionHeader from '../../components/common/SectionHeader';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import AppButton from '../../components/common/AppButton';
import { CITIES } from '../../data/mockData';
import weatherService from '../../services/api/weatherService';
import { useSettings } from '../../context/SettingsContext';

export default function WeatherInsightsScreen({ navigation }) {
  const { settings, updateSettings } = useSettings();

  // Search and selected city state
  const [searchQuery, setSearchQuery] = useState('');
  const [cityList, setCityList] = useState(CITIES);
  const [selectedCity, setSelectedCity] = useState(
    CITIES.find((c) => c.name === settings?.preferredCity) || CITIES[0]
  );
  const [isSearching, setIsSearching] = useState(false);

  // Live weather telemetry state
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Sync with settings preferredCity if changed externally
  useEffect(() => {
    if (settings?.preferredCity && settings.preferredCity !== selectedCity.name) {
      const matched = CITIES.find((c) => c.name.toLowerCase() === settings.preferredCity.toLowerCase()) || {
        name: settings.preferredCity,
        lat: selectedCity.lat,
        lon: selectedCity.lon,
        state: 'Custom',
      };
      setSelectedCity(matched);
    }
  }, [settings?.preferredCity]);

  // Fetch live weather data
  const loadWeather = useCallback(async (city) => {
    const targetCity = city || selectedCity;
    try {
      setLoading(true);
      setError(null);
      const data = await weatherService.fetchWeather(
        targetCity.lat,
        targetCity.lon,
        targetCity.name
      );
      setWeather(data);
    } catch (err) {
      setError(err.message || 'Unable to retrieve weather telemetry.');
    } finally {
      setLoading(false);
    }
  }, [selectedCity]);

  useEffect(() => {
    loadWeather(selectedCity);
  }, [selectedCity, loadWeather]);

  // Handle city search via Open-Meteo Geocoding
  const handleSearchSubmit = async () => {
    if (!searchQuery.trim()) {
      setCityList(CITIES);
      return;
    }
    try {
      setIsSearching(true);
      const results = await weatherService.searchCities(searchQuery);
      if (results && results.length > 0) {
        setCityList(results);
        setSelectedCity(results[0]);
        if (updateSettings) {
          updateSettings({ preferredCity: results[0].name });
        }
      }
    } catch (e) {
      console.warn('Geocoding search failed:', e);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectCity = (city) => {
    setSelectedCity(city);
    if (updateSettings && city?.name) {
      updateSettings({ preferredCity: city.name });
    }
  };

  const weatherRecommendations = weather
    ? weatherService.generateWeatherRecommendations(weather)
    : [];

  return (
    <ScreenContainer
      refreshing={loading}
      onRefresh={() => loadWeather(selectedCity)}
    >
      <AppHeader
        title="Weather Insights"
        subtitle="Open-Meteo Live Atmospheric Telemetry"
        badgeText="CLIMATE SYNC"
        onBack={() => navigation.goBack()}
        rightIcon="refresh-outline"
        onRightAction={() => loadWeather(selectedCity)}
      />

      {/* City Search Bar */}
      <View style={[styles.searchBar, SHADOWS.sm]}>
        <Ionicons name="search-outline" size={18} color={COLORS.textTertiary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search city (e.g. Mumbai, Daikin HQ, Tokyo)..."
          placeholderTextColor={COLORS.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={handleSearchSubmit}
          returnKeyType="search"
        />
        {isSearching ? (
          <ActivityIndicator size="small" color={COLORS.emeraldVibrant} />
        ) : searchQuery.length > 0 ? (
          <Pressable onPress={() => { setSearchQuery(''); setCityList(CITIES); }}>
            <Ionicons name="close-circle" size={18} color={COLORS.textTertiary} />
          </Pressable>
        ) : null}
      </View>

      {/* City Chips Row */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.cityRow}
      >
        {cityList.slice(0, 8).map((city) => {
          const isSelected = selectedCity.name === city.name;
          return (
            <Pressable
              key={`${city.name}-${city.lat}`}
              onPress={() => handleSelectCity(city)}
              style={[styles.cityChip, isSelected && styles.cityChipActive]}
              accessibilityRole="button"
            >
              <Text style={[styles.cityChipText, isSelected && styles.cityChipTextActive]}>
                {city.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Loading & Error States */}
      {loading && !weather ? (
        <LoadingState message="Connecting to Open-Meteo Satellite Telemetry..." />
      ) : error && !weather ? (
        <ErrorState
          title="Weather Telemetry Unavailable"
          message={error}
          onRetry={() => loadWeather(selectedCity)}
        />
      ) : weather ? (
        <>
          {/* Offline / Cache Banner */}
          {weather.isCached && (
            <View style={styles.cachedBanner}>
              <Ionicons name="cloud-offline" size={16} color={COLORS.solarAmber} />
              <View style={styles.cachedTextCol}>
                <Text style={styles.cachedTitle}>Offline Telemetry Mode</Text>
                <Text style={styles.cachedSub}>
                  Showing cached data from {weather.cachedAt || 'earlier session'}. Tap refresh to connect.
                </Text>
              </View>
              <Pressable
                onPress={() => loadWeather(selectedCity)}
                style={styles.cachedRetryBtn}
                accessibilityRole="button"
              >
                <Ionicons name="refresh" size={14} color={COLORS.solarAmber} />
              </Pressable>
            </View>
          )}

          {/* Live Weather Hero Card */}
          <View style={[styles.weatherHero, SHADOWS.card]}>
            <View style={styles.heroTop}>
              <View>
                <View style={styles.livePill}>
                  <View
                    style={[
                      styles.liveDot,
                      { backgroundColor: weather.isCached ? COLORS.solarAmber : COLORS.emeraldVibrant },
                    ]}
                  />
                  <Text style={styles.liveText}>
                    {weather.isCached ? 'CACHED TELEMETRY' : 'OPEN-METEO LIVE'}
                  </Text>
                </View>
                <Text style={styles.cityName}>{weather.cityName}</Text>
                <Text style={styles.climateTag}>
                  {weather.description} • Updated {weather.lastUpdated}
                </Text>
              </View>
              <View style={styles.weatherIconBox}>
                <Ionicons
                  name={weather.icon || 'sunny'}
                  size={38}
                  color={COLORS.solarAmberVibrant}
                />
              </View>
            </View>

            <View style={styles.tempMetricsRow}>
              <View>
                <Text style={styles.bigTemp}>{weather.temperature}°C</Text>
                <Text style={styles.tempSubtext}>
                  Feels like {weather.apparentTemperature}°C
                </Text>
              </View>

              <View style={styles.metricsCol}>
                <View style={styles.metricItem}>
                  <Ionicons name="water-outline" size={15} color={COLORS.waterBlue} />
                  <Text style={styles.metricLabel}>Humidity: </Text>
                  <Text style={styles.metricVal}>{weather.humidity}% RH</Text>
                </View>
                <View style={styles.metricItem}>
                  <Ionicons name="rainy-outline" size={15} color={COLORS.waterBlue} />
                  <Text style={styles.metricLabel}>Rain Prob: </Text>
                  <Text style={styles.metricVal}>{weather.forecast?.[0]?.rainProb ?? 0}%</Text>
                </View>
                <View style={styles.metricItem}>
                  <Ionicons name="speedometer-outline" size={15} color={COLORS.emerald} />
                  <Text style={styles.metricLabel}>Wind: </Text>
                  <Text style={styles.metricVal}>{weather.windSpeed} km/h</Text>
                </View>
              </View>
            </View>
          </View>

          {/* 5-Day Forecast Strip */}
          {weather.forecast && weather.forecast.length > 0 && (
            <>
              <SectionHeader
                title="5-Day Weather Outlook"
                subtitle="Projected temperature windows & rain risk"
              />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.forecastStrip}
              >
                {weather.forecast.map((f, i) => (
                  <View key={f.date || i} style={[styles.forecastCard, SHADOWS.sm]}>
                    <Text style={styles.forecastDay}>
                      {i === 0 ? 'Today' : f.date.split('-').slice(1).join('/')}
                    </Text>
                    <Ionicons
                      name={f.icon || 'sunny'}
                      size={22}
                      color={COLORS.solarAmberVibrant}
                      style={styles.forecastIcon}
                    />
                    <Text style={styles.forecastMax}>{f.maxTemp}°C</Text>
                    <Text style={styles.forecastMin}>{f.minTemp}°C</Text>
                    {f.rainProb > 0 && (
                      <View style={styles.rainBadge}>
                        <Ionicons name="water" size={10} color={COLORS.waterBlue} />
                        <Text style={styles.rainText}>{f.rainProb}%</Text>
                      </View>
                    )}
                  </View>
                ))}
              </ScrollView>
            </>
          )}

          {/* Weather-Based Contextual Appliance Recommendations */}
          <SectionHeader
            title="Appliance Efficiency Advisories"
            subtitle="Contextual operational rules derived from ambient climate"
          />

          {weatherRecommendations.map((rec) => (
            <View key={rec.id} style={[styles.advisoryCard, SHADOWS.card]}>
              <View style={styles.advisoryTopRow}>
                <View
                  style={[
                    styles.iconBox,
                    {
                      backgroundColor:
                        rec.type === 'danger'
                          ? COLORS.dangerBg
                          : rec.type === 'warning'
                          ? COLORS.solarAmberLight
                          : COLORS.emeraldLight,
                    },
                  ]}
                >
                  <Ionicons
                    name={rec.icon}
                    size={20}
                    color={
                      rec.type === 'danger'
                        ? COLORS.danger
                        : rec.type === 'warning'
                        ? COLORS.solarAmber
                        : COLORS.emerald
                    }
                  />
                </View>
                <View style={styles.advisoryMeta}>
                  <Text style={styles.advisoryTitle}>{rec.title}</Text>
                  <StatusBadge
                    label={rec.badge}
                    variant={
                      rec.type === 'danger'
                        ? 'danger'
                        : rec.type === 'warning'
                        ? 'neutral'
                        : 'success'
                    }
                    size="sm"
                  />
                </View>
              </View>
              <Text style={styles.advisoryBody}>{rec.body}</Text>
              <View style={styles.advisoryFooter}>
                <Ionicons name="sparkles-outline" size={13} color={COLORS.emerald} />
                <Text style={styles.advisorySavings}>{rec.potentialSavings}</Text>
              </View>
            </View>
          ))}

          {/* Scientific Disclaimer Card */}
          <View style={styles.disclaimerBox}>
            <Ionicons name="information-circle-outline" size={16} color={COLORS.textTertiary} />
            <Text style={styles.disclaimerText}>
              Ambient environmental intelligence models external thermal and moisture loads.
              It drives proactive operational advice and does not claim to directly measure internal hardware wattage.
            </Text>
          </View>
        </>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.md,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textPrimary,
    padding: 0,
  },
  cityRow: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: SPACING.md,
  },
  cityChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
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
  cachedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.solarAmberLight,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: 'rgba(217, 119, 6, 0.25)',
    marginBottom: SPACING.md,
    gap: 10,
  },
  cachedTextCol: {
    flex: 1,
  },
  cachedTitle: {
    fontSize: 12,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.solarAmber,
  },
  cachedSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  cachedRetryBtn: {
    padding: 6,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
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
  forecastStrip: {
    flexDirection: 'row',
    gap: 10,
    paddingBottom: SPACING.md,
  },
  forecastCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    width: 76,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  forecastDay: {
    fontSize: 11,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  forecastIcon: {
    marginVertical: 4,
  },
  forecastMax: {
    fontSize: 13,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
  },
  forecastMin: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  rainBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 2,
  },
  rainText: {
    fontSize: 9,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.waterBlue,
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
    marginBottom: 10,
  },
  advisoryFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderTopWidth: 1,
    borderTopColor: COLORS.canvas,
    paddingTop: 8,
  },
  advisorySavings: {
    fontSize: 11,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.emerald,
  },
  disclaimerBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.canvas,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.xxl,
    gap: 8,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 11,
    color: COLORS.textMuted,
    lineHeight: 16,
  },
});
