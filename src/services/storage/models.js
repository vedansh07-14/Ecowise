import { DEFAULT_SETTINGS } from './storageKeys';

/**
 * Validates and normalizes an Appliance object.
 * Returns { valid: boolean, errors: string[] }
 */
export function validateAppliance(data) {
  const errors = [];
  if (!data || typeof data !== 'object') {
    return { valid: false, errors: ['Appliance data must be an object'] };
  }

  if (!data.name || typeof data.name !== 'string' || data.name.trim().length === 0) {
    errors.push('Appliance name is required and must not be empty.');
  }

  const power = Number(data.powerRating ?? data.watts);
  if (isNaN(power) || power <= 0) {
    errors.push('Power rating must be a positive number in Watts.');
  }

  if (data.operatingHours !== undefined && data.operatingHours !== null) {
    const hours = Number(data.operatingHours);
    if (isNaN(hours) || hours < 0 || hours > 24) {
      errors.push('Operating hours must be between 0 and 24 hours per day.');
    }
  }

  if (data.waterConsumption !== undefined && data.waterConsumption !== null && data.waterConsumption !== '') {
    const water = Number(data.waterConsumption);
    if (isNaN(water) || water < 0) {
      errors.push('Water consumption must be a positive number in Liters.');
    }
  }

  if (data.starRating !== undefined && data.starRating !== null) {
    const stars = Number(data.starRating);
    if (isNaN(stars) || stars < 1 || stars > 5) {
      errors.push('BEE Star rating must be between 1 and 5 stars.');
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Factory for creating a standardized Appliance model.
 */
export function createApplianceModel(raw) {
  const now = new Date().toISOString();
  const id = raw.id || `app_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const powerRating = Number(raw.powerRating ?? raw.watts ?? 1000);
  const operatingHours = Number(raw.operatingHours ?? raw.dailyUsageHours ?? 4);
  const waterConsumption =
    raw.waterConsumption !== undefined && raw.waterConsumption !== null && raw.waterConsumption !== ''
      ? Number(raw.waterConsumption)
      : raw.waterLiters !== undefined && raw.waterLiters !== null
      ? Number(raw.waterLiters)
      : null;

  return {
    id,
    name: (raw.name || 'Unnamed Appliance').trim(),
    category: raw.category || 'air_conditioner',
    brand: (raw.brand || 'Generic').trim(),
    model: (raw.model || 'Standard').trim(),
    powerRating,
    operatingHours,
    waterConsumption,
    imageUri: raw.imageUri || null,
    createdAt: raw.createdAt || now,
    updatedAt: now,

    // UI & Telemetry convenience fields
    watts: powerRating,
    waterLiters: waterConsumption,
    starRating: Number(raw.starRating || 5),
    room: (raw.room || 'Living Room').trim(),
    mode: raw.mode || 'Eco-Saver',
    isActive: raw.isActive !== undefined ? Boolean(raw.isActive) : true,
    icon: raw.icon || 'cube-outline',
    voltage: raw.voltage || '230V / 50Hz',
    notes: raw.notes || '',

    // Smart Onboarding & OCR Source Tracking (Phase 10.5)
    powerRatingSource: raw.powerRatingSource || 'manual_entry',
    specSource: raw.specSource || {},
    annualEnergyConsumption:
      raw.annualEnergyConsumption !== undefined && raw.annualEnergyConsumption !== null
        ? Number(raw.annualEnergyConsumption)
        : null,
    coolingCapacity: raw.coolingCapacity || null,
    washType: raw.washType || null,
    tankCapacityLiters:
      raw.tankCapacityLiters !== undefined && raw.tankCapacityLiters !== null
        ? Number(raw.tankCapacityLiters)
        : null,
    recommendedTemp: raw.recommendedTemp || null,
    hasVentilation: raw.hasVentilation !== undefined ? Boolean(raw.hasVentilation) : true,
    isColdWash: raw.isColdWash !== undefined ? Boolean(raw.isColdWash) : false,
  };
}

/**
 * Factory for creating a standardized Settings model.
 */
export function createSettingsModel(raw = {}) {
  return {
    electricityTariff: Number(raw.electricityTariff ?? DEFAULT_SETTINGS.electricityTariff),
    waterTariff: Number(raw.waterTariff ?? DEFAULT_SETTINGS.waterTariff),
    preferredCity: raw.preferredCity || DEFAULT_SETTINGS.preferredCity,
    theme: raw.theme || DEFAULT_SETTINGS.theme,
    notificationsEnabled:
      raw.notificationsEnabled !== undefined
        ? Boolean(raw.notificationsEnabled)
        : DEFAULT_SETTINGS.notificationsEnabled,
    hasCompletedOnboarding:
      raw.hasCompletedOnboarding !== undefined
        ? Boolean(raw.hasCompletedOnboarding)
        : DEFAULT_SETTINGS.hasCompletedOnboarding,
    occupants: Number(raw.occupants ?? DEFAULT_SETTINGS.occupants),
    dwellingType: raw.dwellingType || DEFAULT_SETTINGS.dwellingType,
  };
}

/**
 * Factory for creating an Audit record model.
 */
export function createAuditModel(raw) {
  const now = new Date().toISOString();
  return {
    id: raw.id || `audit_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    applianceId: raw.applianceId || null,
    status: raw.status || 'completed',
    energyConsumption: Number(raw.energyConsumption ?? raw.energyMonthlyKwh ?? 0),
    waterConsumption: Number(raw.waterConsumption ?? raw.waterMonthlyLiters ?? 0),
    estimatedCost: Number(raw.estimatedCost ?? raw.totalCostMonthly ?? 0),
    recommendations: Array.isArray(raw.recommendations) ? raw.recommendations : [],
    score: Number(raw.score ?? 85),
    grade: raw.grade || 'A',
    createdAt: raw.createdAt || now,
    // Preserve rich metrics if present
    energyDailyKwh: raw.energyDailyKwh !== undefined ? Number(raw.energyDailyKwh) : undefined,
    energyMonthlyKwh: raw.energyMonthlyKwh !== undefined ? Number(raw.energyMonthlyKwh) : undefined,
    waterDailyLiters: raw.waterDailyLiters !== undefined ? Number(raw.waterDailyLiters) : undefined,
    waterMonthlyLiters: raw.waterMonthlyLiters !== undefined ? Number(raw.waterMonthlyLiters) : undefined,
    potentialSavings: raw.potentialSavings || undefined,
    weatherContext: raw.weatherContext || undefined,
  };
}

/**
 * Factory for creating a Reminder record model.
 */
export function createReminderModel(raw) {
  return {
    id: raw.id || `rem_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    applianceId: raw.applianceId || null,
    title: (raw.title || 'Appliance Maintenance Reminder').trim(),
    body: (raw.body || raw.message || '').trim(),
    type: raw.type || 'maintenance',
    severity: raw.severity || 'info',
    scheduledAt: raw.scheduledAt || new Date().toISOString(),
    notificationId: raw.notificationId || null,
    channelId: raw.channelId || null,
    enabled: raw.enabled !== undefined ? Boolean(raw.enabled) : true,
    metadata: raw.metadata || {},
    createdAt: raw.createdAt || new Date().toISOString(),
    updatedAt: raw.updatedAt || null,
    cancelledAt: raw.cancelledAt || null,
  };
}
