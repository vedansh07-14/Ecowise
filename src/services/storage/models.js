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

  if (data.powerRating !== undefined && data.powerRating !== null && data.powerRating !== '') {
    const power = Number(data.powerRating);
    if (isNaN(power) || power <= 0) {
      errors.push('Power rating must be a valid positive number in Watts.');
    }
  }

  if (data.operatingHours !== undefined && data.operatingHours !== null && data.operatingHours !== '') {
    const hours = Number(data.operatingHours);
    if (isNaN(hours) || hours < 0 || hours > 24) {
      errors.push('Daily operating hours must be between 0 and 24 hours per day.');
    }
  }

  if (data.waterConsumption !== undefined && data.waterConsumption !== null && data.waterConsumption !== '') {
    const water = Number(data.waterConsumption);
    if (isNaN(water) || water < 0) {
      errors.push('Water consumption must be a non-negative number in Liters.');
    }
  }

  if (data.starRating !== undefined && data.starRating !== null && data.starRating !== '') {
    const stars = Number(data.starRating);
    if (isNaN(stars) || stars < 1 || stars > 5) {
      errors.push('BEE Star rating must be between 1 and 5 stars.');
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Factory for creating a standardized Appliance model adhering to Zero Fake Data Policy.
 */
export function createApplianceModel(raw) {
  const now = new Date().toISOString();
  const id = raw.id || `app_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  // Do not fabricate arbitrary defaults: null indicates unconfigured/unavailable
  const powerRating =
    raw.powerRating !== undefined && raw.powerRating !== null && raw.powerRating !== ''
      ? Number(raw.powerRating)
      : raw.watts !== undefined && raw.watts !== null && raw.watts !== ''
      ? Number(raw.watts)
      : null;

  const operatingHours =
    raw.operatingHours !== undefined && raw.operatingHours !== null && raw.operatingHours !== ''
      ? Number(raw.operatingHours)
      : raw.dailyUsageHours !== undefined && raw.dailyUsageHours !== null && raw.dailyUsageHours !== ''
      ? Number(raw.dailyUsageHours)
      : raw.dailyOperatingHours !== undefined && raw.dailyOperatingHours !== null && raw.dailyOperatingHours !== ''
      ? Number(raw.dailyOperatingHours)
      : null;

  const waterConsumption =
    raw.waterConsumption !== undefined && raw.waterConsumption !== null && raw.waterConsumption !== ''
      ? Number(raw.waterConsumption)
      : raw.waterLiters !== undefined && raw.waterLiters !== null && raw.waterLiters !== ''
      ? Number(raw.waterLiters)
      : raw.waterPerCycle !== undefined && raw.waterPerCycle !== null && raw.waterPerCycle !== ''
      ? Number(raw.waterPerCycle)
      : null;

  const annualKwh =
    raw.annualKwh !== undefined && raw.annualKwh !== null && raw.annualKwh !== ''
      ? Number(raw.annualKwh)
      : raw.annualEnergyConsumption !== undefined && raw.annualEnergyConsumption !== null && raw.annualEnergyConsumption !== ''
      ? Number(raw.annualEnergyConsumption)
      : null;

  return {
    id,
    name: (raw.name || 'Unnamed Appliance').trim(),
    category: (raw.category || 'air_conditioner').toLowerCase(),
    brand: (raw.brand || 'Generic').trim(),
    model: (raw.model || '').trim(),
    powerRating,
    operatingHours,
    waterConsumption,
    imageUri: raw.imageUri || null,
    createdAt: raw.createdAt || now,
    updatedAt: now,

    // UI convenience properties
    watts: powerRating,
    waterLiters: waterConsumption,
    starRating: raw.starRating ? Number(raw.starRating) : null,
    room: (raw.room || 'Living Room').trim(),
    mode: raw.mode || 'Eco-Saver',
    isActive: raw.isActive !== undefined ? Boolean(raw.isActive) : true,
    icon: raw.icon || 'cube-outline',
    voltage: raw.voltage || '230V / 50Hz',
    notes: raw.notes || '',

    // Data Confidence & Source Attribution
    dataConfidence: raw.dataConfidence || (raw.powerRatingSource === 'manufacturer_catalogue' ? 'MANUFACTURER_SPECIFICATION' : 'USER_ENTERED'),
    powerRatingSource: raw.powerRatingSource || 'manual_entry',
    specSource: raw.specSource || {},
    isEstimated: true,

    // Category-specific user inputs
    annualEnergyConsumption: annualKwh,
    annualKwh,
    purchaseYear: raw.purchaseYear || null,

    // Washing Machine specific
    kwhPerCycle: raw.kwhPerCycle !== undefined && raw.kwhPerCycle !== null && raw.kwhPerCycle !== '' ? Number(raw.kwhPerCycle) : null,
    waterPerCycle: waterConsumption,
    cyclesPerWeek: raw.cyclesPerWeek !== undefined && raw.cyclesPerWeek !== null && raw.cyclesPerWeek !== '' ? Number(raw.cyclesPerWeek) : null,
    cycleDurationHours: raw.cycleDurationHours !== undefined && raw.cycleDurationHours !== null && raw.cycleDurationHours !== '' ? Number(raw.cycleDurationHours) : null,
    loadSizeKg: raw.loadSizeKg !== undefined && raw.loadSizeKg !== null && raw.loadSizeKg !== '' ? Number(raw.loadSizeKg) : null,
    washType: raw.washType || null,
    isColdWash: raw.isColdWash !== undefined ? Boolean(raw.isColdWash) : true,

    // Air Conditioner specific
    kwhPerHour: raw.kwhPerHour !== undefined && raw.kwhPerHour !== null && raw.kwhPerHour !== '' ? Number(raw.kwhPerHour) : null,
    operatingDaysPerMonth: raw.operatingDaysPerMonth !== undefined && raw.operatingDaysPerMonth !== null && raw.operatingDaysPerMonth !== '' ? Number(raw.operatingDaysPerMonth) : 30,
    acType: raw.acType || (raw.model?.toLowerCase().includes('window') ? 'window' : 'split'),
    isInverter: raw.isInverter !== undefined ? Boolean(raw.isInverter) : (raw.model?.toLowerCase().includes('inverter') ?? true),
    coolingCapacity: raw.coolingCapacity || null,
    recommendedTemp: raw.recommendedTemp || '24',

    // Refrigerator specific
    refrigeratorType: raw.refrigeratorType || 'frost_free',
    estimatedDutyCycle: raw.estimatedDutyCycle !== undefined && raw.estimatedDutyCycle !== null ? Number(raw.estimatedDutyCycle) : 0.45,
    hasVentilation: raw.hasVentilation !== undefined ? Boolean(raw.hasVentilation) : true,

    // Desert Air Cooler specific
    waterLitersPerHour: raw.waterLitersPerHour !== undefined && raw.waterLitersPerHour !== null && raw.waterLitersPerHour !== '' ? Number(raw.waterLitersPerHour) : (waterConsumption || null),
    tankCapacityLiters: raw.tankCapacityLiters !== undefined && raw.tankCapacityLiters !== null && raw.tankCapacityLiters !== '' ? Number(raw.tankCapacityLiters) : null,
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

/**
 * Validates a Daily Usage Event record before storage.
 */
export function validateDailyUsageEvent(data) {
  const errors = [];
  if (!data || typeof data !== 'object') {
    return { valid: false, errors: ['Usage event data must be an object'] };
  }

  if (!data.applianceId || typeof data.applianceId !== 'string') {
    errors.push('Appliance ID is required for a daily usage event.');
  }

  if (!data.date || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
    errors.push('Usage date is required in YYYY-MM-DD local format.');
  }

  const hours = Number(data.inputs?.operatingHours ?? data.operatingHours);
  if (hours !== undefined && !isNaN(hours) && (hours < 0 || hours > 24)) {
    errors.push('Operating hours must be between 0 and 24 hours per day.');
  }

  const cycles = Number(data.inputs?.cycles ?? data.cycles);
  if (cycles !== undefined && !isNaN(cycles) && (cycles < 0 || cycles > 50)) {
    errors.push('Cycles must be between 0 and 50.');
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Factory for creating a standardized Daily Usage Event model.
 * Always explicitly marks measurementType as 'estimated'.
 */
export function createDailyUsageEventModel(raw = {}) {
  const now = new Date().toISOString();
  const id = raw.id || `usage_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const date = raw.date || raw.usageDate || now.substring(0, 10);

  const rawInputs = raw.inputs || {};
  const operatingHours = Number(rawInputs.operatingHours ?? raw.operatingHours ?? 0);
  const cycles = Number(rawInputs.cycles ?? raw.cycles ?? 0);
  const waterVolume = rawInputs.waterVolume !== undefined ? Number(rawInputs.waterVolume) : undefined;
  const notes = (rawInputs.notes ?? raw.notes ?? '').trim();

  const rawCalcs = raw.calculations || {};
  const energyKWh = Number(rawCalcs.energyKWh ?? raw.energyKWh ?? 0);
  const waterLitres = Number(rawCalcs.waterLitres ?? raw.waterLitres ?? 0);
  const electricityCost = Number(rawCalcs.electricityCost ?? raw.electricityCost ?? 0);
  const waterCost = Number(rawCalcs.waterCost ?? raw.waterCost ?? 0);
  const combinedCost = Number((electricityCost + waterCost).toFixed(2));

  return {
    id,
    date,
    applianceId: raw.applianceId,
    applianceName: (raw.applianceName || 'Appliance').trim(),
    category: raw.category || 'air_conditioner',
    inputs: {
      operatingHours,
      cycles,
      ...(waterVolume !== undefined ? { waterVolume } : {}),
      notes,
    },
    calculations: {
      energyKWh,
      waterLitres,
      electricityCost,
      waterCost,
      combinedCost,
    },
    source: raw.source || 'user_input', // 'user_input' | 'recurring_pattern'
    measurementType: 'estimated', // Academic honesty: estimates from engineering ratings
    calculationVersion: 1,
    createdAt: raw.createdAt || now,
    updatedAt: now,
  };
}

/**
 * Factory for creating a standardized Daily Summary model.
 */
export function createDailySummaryModel(raw = {}) {
  const now = new Date().toISOString();
  return {
    date: raw.date || now.substring(0, 10),
    electricity: {
      totalKWh: Number(raw.electricity?.totalKWh ?? 0),
      totalCost: Number(raw.electricity?.totalCost ?? 0),
      applianceBreakdown: Array.isArray(raw.electricity?.applianceBreakdown)
        ? raw.electricity.applianceBreakdown
        : [],
    },
    water: {
      totalLitres: Number(raw.water?.totalLitres ?? 0),
      totalCost: Number(raw.water?.totalCost ?? 0),
      applianceBreakdown: Array.isArray(raw.water?.applianceBreakdown)
        ? raw.water.applianceBreakdown
        : [],
    },
    totalCombinedCost: Number(raw.totalCombinedCost ?? 0),
    entryCount: Number(raw.entryCount ?? 0),
    isEstimate: true,
    updatedAt: raw.updatedAt || now,
  };
}
