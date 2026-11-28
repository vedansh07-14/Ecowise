/**
 * Phase 6 Unit Tests: Real Weather API Integration (Open-Meteo)
 */

import weatherService, {
  mapWMOCode,
  validateWeatherResponse,
  fetchWeather,
  searchCities,
  generateWeatherRecommendations,
} from '../services/api/weatherService';
import auditStorage from '../services/storage/auditStorage';
import AsyncStorage from '@react-native-async-storage/async-storage';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Sample valid Open-Meteo API mock payload
const MOCK_OPEN_METEO_PAYLOAD = {
  latitude: 28.6139,
  longitude: 77.209,
  timezone: 'Asia/Kolkata',
  current: {
    time: '2026-11-29T12:00',
    temperature_2m: 32.4,
    relative_humidity_2m: 42,
    apparent_temperature: 34.1,
    precipitation: 0.0,
    weather_code: 0,
    wind_speed_10m: 14.8,
  },
  daily: {
    time: ['2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03'],
    weather_code: [0, 1, 61, 2, 0],
    temperature_2m_max: [33.2, 34.0, 29.5, 31.0, 32.5],
    temperature_2m_min: [20.1, 21.0, 19.4, 18.9, 19.2],
    precipitation_probability_max: [0, 10, 65, 15, 5],
  },
};

describe('Phase 6: Open-Meteo Weather API Integration', () => {
  const originalFetch = global.fetch;

  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  // 1. Successful API Request
  it('1. Fetches and parses live weather telemetry successfully from Open-Meteo', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => MOCK_OPEN_METEO_PAYLOAD,
    });

    const result = await fetchWeather(28.6139, 77.209, 'Delhi NCR');

    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(result).toBeDefined();
    expect(result.cityName).toBe('Delhi NCR');
    expect(result.temperature).toBe(32); // Math.round(32.4)
    expect(result.apparentTemperature).toBe(34);
    expect(result.humidity).toBe(42);
    expect(result.windSpeed).toBe(15); // Math.round(14.8)
    expect(result.description).toBe('Clear Sky');
    expect(result.isCached).toBe(false);
    expect(result.forecast).toHaveLength(5);
    expect(result.forecast[2].rainProb).toBe(65);

    // Verify it was saved to AsyncStorage cache
    const cached = await auditStorage.getCachedWeather();
    expect(cached).not.toBeNull();
    expect(cached.temperature).toBe(32);
  });

  // 2. City Geocoding Search & Invalid City Handling
  it('2. Searches cities via geocoding API and safely handles invalid city queries', async () => {
    // Geocoding success response
    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        results: [
          {
            name: 'Jaipur',
            country: 'India',
            admin1: 'Rajasthan',
            latitude: 26.9124,
            longitude: 75.7873,
          },
        ],
      }),
    });

    const searchResults = await searchCities('Jaipur');
    expect(searchResults).toHaveLength(1);
    expect(searchResults[0].name).toBe('Jaipur');
    expect(searchResults[0].lat).toBe(26.9124);

    // Invalid city search returning empty results
    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ results: [] }),
    });

    const emptyResults = await searchCities('NonExistentCityXYZ1234');
    expect(Array.isArray(emptyResults)).toBe(true);
  });

  // 3. Network Failure with No Cache
  it('3. Throws informative error when network fails and no cached data exists', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('Network request failed'));

    await expect(fetchWeather(28.61, 77.2, 'Delhi')).rejects.toThrow(
      'Failed to fetch live weather telemetry: Network request failed'
    );
  });

  // 4. Timeout Handling
  it('4. Handles AbortController timeout and reports timeout error when no cache exists', async () => {
    const abortErr = new Error('The user aborted a request.');
    abortErr.name = 'AbortError';
    global.fetch = jest.fn().mockRejectedValue(abortErr);

    await expect(fetchWeather(28.61, 77.2, 'Delhi')).rejects.toThrow('timed out after 10 seconds');
  });

  // 5. Cached Fallback & Distinction
  it('5. Recovers from network failure using cached telemetry and flags isCached = true', async () => {
    // Prime the cache with prior successful data
    await auditStorage.setCachedWeather({
      cityName: 'Delhi NCR (Cached)',
      temperature: 29,
      apparentTemperature: 31,
      humidity: 50,
      windSpeed: 10,
      description: 'Clear Sky',
      isCached: false,
    });

    // Simulate network error
    global.fetch = jest.fn().mockRejectedValue(new Error('Failed to connect to host'));

    const fallbackResult = await fetchWeather(28.61, 77.2, 'Delhi NCR');

    expect(fallbackResult).toBeDefined();
    expect(fallbackResult.temperature).toBe(29);
    // CRITICAL: Must not present cached data as newly fetched live data
    expect(fallbackResult.isCached).toBe(true);
    expect(fallbackResult.fallbackReason).toContain('Failed to connect to host');
  });

  // 6. Retry Mechanism
  it('6. Successfully recovers on retry after an initial transient failure', async () => {
    global.fetch = jest
      .fn()
      .mockRejectedValueOnce(new Error('Transient 503 Server Error'))
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => MOCK_OPEN_METEO_PAYLOAD,
      });

    // Attempt 1 fails
    await expect(fetchWeather(28.61, 77.2, 'Delhi')).rejects.toThrow('Transient 503');

    // Attempt 2 (Retry) succeeds
    const retryResult = await fetchWeather(28.61, 77.2, 'Delhi');
    expect(retryResult.temperature).toBe(32);
    expect(retryResult.isCached).toBe(false);
  });

  // 7. Malformed Response Validation
  it('7. Rejects malformed or incomplete Open-Meteo payloads', () => {
    // Null payload
    expect(() => validateWeatherResponse(null)).toThrow('Payload is not an object');

    // Missing current object
    expect(() => validateWeatherResponse({})).toThrow('Missing "current" telemetry object');

    // Missing temperature
    expect(() =>
      validateWeatherResponse({
        current: {
          relative_humidity_2m: 50,
          wind_speed_10m: 10,
          weather_code: 0,
        },
      })
    ).toThrow('"temperature_2m" must be a valid number');

    // Valid payload passes
    expect(validateWeatherResponse(MOCK_OPEN_METEO_PAYLOAD)).toBe(true);
  });

  // 8. WMO Code Mapping
  it('8. Accurately maps WMO weather codes to conditions and icons', () => {
    expect(mapWMOCode(0).condition).toBe('Clear');
    expect(mapWMOCode(2).condition).toBe('Partly Cloudy');
    expect(mapWMOCode(45).condition).toBe('Hazy');
    expect(mapWMOCode(51).condition).toBe('Drizzle');
    expect(mapWMOCode(63).condition).toBe('Rain');
    expect(mapWMOCode(95).condition).toBe('Thunderstorm');
  });

  // 9. Contextual Weather Recommendations
  describe('9. Contextual Appliance Recommendations from Weather Telemetry', () => {
    it('generates high-heat AC advisory when ambient temperature >= 38°C', () => {
      const recs = generateWeatherRecommendations({
        temperature: 41,
        humidity: 30,
        condition: 'Clear',
        forecast: [],
      });

      const acRec = recs.find((r) => r.category === 'Air Conditioner');
      expect(acRec).toBeDefined();
      expect(acRec.type).toBe('danger');
      expect(acRec.title).toContain('Extreme Heatwave');
    });

    it('generates high humidity warning for desert coolers when humidity >= 65%', () => {
      const recs = generateWeatherRecommendations({
        temperature: 31,
        humidity: 78,
        condition: 'Humid',
        forecast: [],
      });

      const coolerRec = recs.find((r) => r.category === 'Desert Air Cooler');
      expect(coolerRec).toBeDefined();
      expect(coolerRec.type).toBe('warning');
      expect(coolerRec.title).toContain('High Humidity Warning');
    });

    it('generates peak evaporative cooling advisory when air is warm and dry', () => {
      const recs = generateWeatherRecommendations({
        temperature: 34,
        humidity: 28,
        condition: 'Dry',
        forecast: [],
      });

      const coolerRec = recs.find((r) => r.category === 'Desert Air Cooler');
      expect(coolerRec).toBeDefined();
      expect(coolerRec.type).toBe('success');
      expect(coolerRec.title).toContain('Ideal Thermodynamic Conditions');
    });

    it('generates natural cross-ventilation recommendation during pleasant climate', () => {
      const recs = generateWeatherRecommendations({
        temperature: 23,
        humidity: 48,
        condition: 'Clear',
        forecast: [],
      });

      const ventRec = recs.find((r) => r.category === 'Natural Ventilation');
      expect(ventRec).toBeDefined();
      expect(ventRec.type).toBe('success');
      expect(ventRec.title).toContain('Free Cross-Ventilation');
    });

    it('generates laundry moisture advisory when rain is forecast', () => {
      const recs = generateWeatherRecommendations({
        temperature: 27,
        humidity: 60,
        condition: 'Rain Showers',
        forecast: [{ rainProb: 75 }],
      });

      const laundryRec = recs.find((r) => r.category === 'Washing Machine');
      expect(laundryRec).toBeDefined();
      expect(laundryRec.type).toBe('warning');
      expect(laundryRec.title).toContain('Rain Predicted');
    });
  });
});
