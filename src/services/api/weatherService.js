/**
 * Open-Meteo Weather API Integration Service
 *
 * Direct integration with Open-Meteo Geocoding and Forecast APIs:
 * - Geocoding: https://geocoding-api.open-meteo.com/v1/search
 * - Forecast: https://api.open-meteo.com/v1/forecast
 *
 * Features:
 * - Timeout handling with AbortController
 * - Response validation & normalization
 * - AsyncStorage persistent caching
 * - Offline fallback with clear isCached distinction
 * - Weather-derived appliance efficiency recommendations
 */

import auditStorage from '../storage/auditStorage';
import { CITIES } from '../../data/mockData';

const FORECAST_BASE_URL = 'https://api.open-meteo.com/v1/forecast';
const GEOCODING_BASE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const DEFAULT_TIMEOUT_MS = 10000;

/**
 * Maps WMO Weather Interpretation Codes (WW) to human descriptions and Ionicons
 */
export function mapWMOCode(code) {
  const c = Number(code);
  if (c === 0) {
    return { description: 'Clear Sky', icon: 'sunny', condition: 'Clear' };
  }
  if (c === 1 || c === 2 || c === 3) {
    return { description: 'Mainly Clear / Partly Cloudy', icon: 'partly-sunny', condition: 'Partly Cloudy' };
  }
  if (c === 45 || c === 48) {
    return { description: 'Foggy / Hazy', icon: 'cloud', condition: 'Hazy' };
  }
  if (c >= 51 && c <= 55) {
    return { description: 'Light Drizzle', icon: 'rainy-outline', condition: 'Drizzle' };
  }
  if (c >= 61 && c <= 65) {
    return { description: 'Rain Showers', icon: 'rainy', condition: 'Rain' };
  }
  if (c >= 71 && c <= 77) {
    return { description: 'Snow Flurries', icon: 'snow', condition: 'Snow' };
  }
  if (c >= 80 && c <= 82) {
    return { description: 'Heavy Rain Showers', icon: 'rainy', condition: 'Heavy Rain' };
  }
  if (c >= 95 && c <= 99) {
    return { description: 'Thunderstorm with Rain', icon: 'thunderstorm', condition: 'Thunderstorm' };
  }
  return { description: 'Fair', icon: 'partly-sunny', condition: 'Fair' };
}

/**
 * Validates the raw Forecast API response structure.
 * Throws an Error if required telemetry fields are missing or malformed.
 */
export function validateWeatherResponse(data) {
  if (!data || typeof data !== 'object') {
    throw new Error('[WeatherService] Invalid response: Payload is not an object.');
  }

  if (!data.current || typeof data.current !== 'object') {
    throw new Error('[WeatherService] Malformed response: Missing "current" telemetry object.');
  }

  const { temperature_2m, relative_humidity_2m, wind_speed_10m, weather_code } = data.current;

  if (typeof temperature_2m !== 'number' || isNaN(temperature_2m)) {
    throw new Error('[WeatherService] Malformed response: "temperature_2m" must be a valid number.');
  }

  if (typeof relative_humidity_2m !== 'number' || isNaN(relative_humidity_2m)) {
    throw new Error('[WeatherService] Malformed response: "relative_humidity_2m" must be a valid number.');
  }

  if (typeof wind_speed_10m !== 'number' || isNaN(wind_speed_10m)) {
    throw new Error('[WeatherService] Malformed response: "wind_speed_10m" must be a valid number.');
  }

  if (weather_code === undefined || weather_code === null || isNaN(Number(weather_code))) {
    throw new Error('[WeatherService] Malformed response: "weather_code" must be a valid WMO code.');
  }

  return true;
}

/**
 * Searches for cities using the Open-Meteo Geocoding API.
 * Falls back to local preset cities matching the query if network fails.
 */
export async function searchCities(query, timeoutMs = 8000) {
  if (!query || typeof query !== 'string' || query.trim().length === 0) {
    return CITIES;
  }

  const cleanQuery = query.trim();
  const url = `${GEOCODING_BASE_URL}?name=${encodeURIComponent(cleanQuery)}&count=5&language=en&format=json`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`Geocoding HTTP ${res.status}`);
    }

    const data = await res.json();
    if (data && Array.isArray(data.results) && data.results.length > 0) {
      return data.results.map((item) => ({
        name: item.name,
        country: item.country || '',
        admin1: item.admin1 || '',
        lat: item.latitude,
        lon: item.longitude,
        climate: `${item.admin1 ? item.admin1 + ', ' : ''}${item.country || ''}`,
      }));
    }

    // If API returned 0 results, filter fallback preset cities
    return CITIES.filter((c) =>
      c.name.toLowerCase().includes(cleanQuery.toLowerCase())
    );
  } catch (error) {
    clearTimeout(timer);
    // Offline or network error: return matching preset cities
    const fallbackMatches = CITIES.filter((c) =>
      c.name.toLowerCase().includes(cleanQuery.toLowerCase())
    );
    return fallbackMatches.length > 0 ? fallbackMatches : CITIES;
  }
}

/**
 * Fetches real weather data from Open-Meteo for given coordinates.
 * Includes timeout handling, response validation, and AsyncStorage caching with offline fallback.
 *
 * @param {number} latitude
 * @param {number} longitude
 * @param {string} cityName
 * @param {object} [options] - { timeoutMs: number, forceRefresh: boolean }
 * @returns {Promise<object>} Standardized weather data object
 */
export async function fetchWeather(latitude, longitude, cityName = 'Local City', options = {}) {
  const timeoutMs = options.timeoutMs || DEFAULT_TIMEOUT_MS;

  if (typeof latitude !== 'number' || typeof longitude !== 'number') {
    throw new Error(`[WeatherService] Invalid coordinates: (${latitude}, ${longitude})`);
  }

  const url = `${FORECAST_BASE_URL}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`Open-Meteo Forecast HTTP ${res.status}`);
    }

    const rawData = await res.json();
    validateWeatherResponse(rawData);

    const wmo = mapWMOCode(rawData.current.weather_code);
    const now = new Date();

    // Parse 5-day forecast
    const dailyForecast = [];
    if (rawData.daily && Array.isArray(rawData.daily.time)) {
      const times = rawData.daily.time.slice(0, 5);
      times.forEach((dayStr, idx) => {
        const dayWMO = mapWMOCode(rawData.daily.weather_code?.[idx] || 0);
        dailyForecast.push({
          date: dayStr,
          maxTemp: Math.round(rawData.daily.temperature_2m_max?.[idx] ?? 30),
          minTemp: Math.round(rawData.daily.temperature_2m_min?.[idx] ?? 20),
          rainProb: Math.round(rawData.daily.precipitation_probability_max?.[idx] ?? 0),
          description: dayWMO.condition,
          icon: dayWMO.icon,
        });
      });
    }

    const cleanData = {
      cityName,
      city: cityName,
      latitude,
      longitude,
      temperature: Math.round(rawData.current.temperature_2m),
      apparentTemperature: Math.round(rawData.current.apparent_temperature ?? rawData.current.temperature_2m),
      humidity: Math.round(rawData.current.relative_humidity_2m),
      windSpeed: Math.round(rawData.current.wind_speed_10m),
      precipitation: Number(rawData.current.precipitation ?? 0),
      weatherCode: rawData.current.weather_code,
      description: wmo.description,
      condition: wmo.condition,
      icon: wmo.icon,
      forecast: dailyForecast,
      lastUpdated: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      fetchedAt: now.toISOString(),
      isCached: false,
      current: {
        temperature: Math.round(rawData.current.temperature_2m),
        humidity: Math.round(rawData.current.relative_humidity_2m),
        condition: wmo.condition,
        icon: wmo.icon,
      },
    };

    // Save successful live response to local cache
    await auditStorage.setCachedWeather(cleanData);

    return cleanData;
  } catch (err) {
    clearTimeout(timer);

    // Network, timeout, or HTTP failure: try to recover last successful cached response
    const cached = await auditStorage.getCachedWeather();
    if (cached && typeof cached === 'object' && cached.temperature !== undefined) {
      const cachedDate = cached.cachedAt ? new Date(cached.cachedAt) : null;
      return {
        ...cached,
        isCached: true,
        cachedAt: cachedDate ? cachedDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Earlier',
        fallbackReason: err.name === 'AbortError' ? 'Request timed out' : err.message,
      };
    }

    // No cache available to fall back to: re-throw error for UI error state
    throw new Error(
      err.name === 'AbortError'
        ? 'Weather request timed out after 10 seconds. Check your internet connection.'
        : `Failed to fetch live weather telemetry: ${err.message}`
    );
  }
}

/**
 * Generates contextual appliance operational recommendations based on real weather telemetry.
 *
 * IMPORTANT: Weather data does not directly measure individual appliance performance;
 * it provides ambient external climate intelligence to guide resource conservation decisions.
 *
 * @param {object} weather - Standardized weather data object
 * @returns {Array<object>} Recommended operational rules
 */
export function generateWeatherRecommendations(weather) {
  if (!weather || typeof weather !== 'object') {
    return [];
  }

  const { temperature = 28, humidity = 55, condition = 'Clear', forecast = [] } = weather;
  const recommendations = [];

  // 1. Desert Air Cooler vs Ambient Relative Humidity Advisory
  if (humidity >= 65) {
    recommendations.push({
      id: 'weather_rec_cooler_high_rh',
      category: 'Desert Air Cooler',
      type: 'warning',
      icon: 'water',
      title: 'Desert Cooler Advisory: High Humidity Warning',
      badge: 'Ineffective Evaporative Cooling',
      body: `Outdoor relative humidity is currently ${humidity}% RH (above the 65% efficiency ceiling). At high humidity, water evaporation slows drastically, causing clammy indoor conditions without cooling. We recommend turning off water pump or switching to an inverter AC in dehumidification mode.`,
      potentialSavings: 'Saves 35 Liters water/day',
    });
  } else if (humidity < 40 && temperature >= 28) {
    recommendations.push({
      id: 'weather_rec_cooler_optimal',
      category: 'Desert Air Cooler',
      type: 'success',
      icon: 'water-outline',
      title: 'Desert Cooler Advisory: Ideal Thermodynamic Conditions',
      badge: 'Peak Evaporative Cooling',
      body: `Outdoor air is warm (${temperature}°C) and dry (${humidity}% RH). This is the optimal operating regime for evaporative coolers, yielding significant temperature drops while consuming up to 85% less power than a compressor AC.`,
      potentialSavings: 'Conserves ~4.5 kWh/day vs AC',
    });
  }

  // 2. Air Conditioner Ambient Thermal Load Advisory
  if (temperature >= 38) {
    recommendations.push({
      id: 'weather_rec_ac_extreme_heat',
      category: 'Air Conditioner',
      type: 'danger',
      icon: 'snow',
      title: 'Air Conditioner Advisory: Extreme Heatwave Load',
      badge: 'Heavy Compressor Strain',
      body: `Severe outdoor temperature of ${temperature}°C creates high condenser pressure. Maintain the thermostat at the certified 24°C BEE baseline. Closing window curtains and pre-cooling rooms before peak afternoon heat prevents sustained compressor overwork.`,
      potentialSavings: 'Prevents 25% compressor overload',
    });
  } else if (temperature >= 32) {
    recommendations.push({
      id: 'weather_rec_ac_moderate',
      category: 'Air Conditioner',
      type: 'info',
      icon: 'snow-outline',
      title: 'Air Conditioner Advisory: BEE 24°C Baseline',
      badge: 'Standard Eco Cooling',
      body: `Outdoor temperature is ${temperature}°C. Operating your AC at 24°C instead of 18°C or 20°C saves approximately 6% electricity per degree Celsius while maintaining comfort with an inverter compressor.`,
      potentialSavings: 'Save ~₹420 / month',
    });
  }

  // 3. Natural Ventilation Opportunity (Mild/Pleasant Climate)
  if (temperature >= 20 && temperature <= 26 && humidity <= 60) {
    recommendations.push({
      id: 'weather_rec_natural_vent',
      category: 'Natural Ventilation',
      type: 'success',
      icon: 'leaf-outline',
      title: 'Pleasant Climate: Free Cross-Ventilation',
      badge: 'Zero Power Cooling',
      body: `Ambient temperature (${temperature}°C) and humidity (${humidity}%) are within the natural thermal comfort zone. Open windows for cross-breeze and turn off air conditioners and coolers to eliminate active compressor load completely.`,
      potentialSavings: '100% cooling power saved',
    });
  }

  // 4. Laundry / Washing Machine Weather Advisory
  const hasRainForecast = forecast.some((d) => d.rainProb >= 50) || condition.toLowerCase().includes('rain');
  if (hasRainForecast) {
    recommendations.push({
      id: 'weather_rec_laundry_rain',
      category: 'Washing Machine',
      type: 'warning',
      icon: 'shirt-outline',
      title: 'Laundry Advisory: Rain Predicted',
      badge: 'High Outdoor Moisture',
      body: `High probability of precipitation detected. Outdoor line-drying will be unavailable. Use high-speed spin extraction on your washing machine (1000+ RPM) to remove excess moisture and cut indoor drying time by half.`,
      potentialSavings: 'Reduces indoor humidity load',
    });
  }

  return recommendations;
}

export default {
  searchCities,
  fetchWeather,
  mapWMOCode,
  validateWeatherResponse,
  generateWeatherRecommendations,
};
