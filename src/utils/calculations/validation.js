/**
 * Validation utilities for energy and water calculation engine.
 * Ensures no silent conversions of negative, NaN, or invalid values occur.
 */

export const PERIODS = {
  DAY: 'day',
  WEEK: 'week',
  MONTH: 'month',
  YEAR: 'year',
};

export const PERIOD_DAYS = {
  day: 1,
  daily: 1,
  week: 7,
  weekly: 7,
  month: 30,
  monthly: 30,
  year: 365,
  yearly: 365,
  annual: 365,
};

/**
 * Validates that an input is a valid finite non-negative number.
 * Throws a descriptive Error if the input is negative, NaN, non-numeric, or null/undefined.
 *
 * @param {any} value - The input value to check
 * @param {string} paramName - Parameter name for error messages
 * @param {object} options - { allowZero: boolean, max: number }
 * @returns {number} The parsed clean floating point number
 */
export function validateNumericInput(value, paramName = 'Input', options = {}) {
  const { allowZero = true, max = null } = options;

  if (value === null || value === undefined || (typeof value === 'string' && value.trim() === '')) {
    throw new Error(`[CalculationEngine] ${paramName} is required and cannot be empty.`);
  }

  const num = Number(value);

  if (isNaN(num) || !isFinite(num)) {
    throw new Error(`[CalculationEngine] ${paramName} must be a valid numeric number. Received: ${JSON.stringify(value)}`);
  }

  if (num < 0) {
    throw new Error(`[CalculationEngine] ${paramName} cannot be negative. Received: ${num}`);
  }

  if (!allowZero && num === 0) {
    throw new Error(`[CalculationEngine] ${paramName} must be strictly greater than zero.`);
  }

  if (max !== null && num > max) {
    throw new Error(`[CalculationEngine] ${paramName} exceeds realistic maximum boundary of ${max}. Received: ${num}`);
  }

  return num;
}

/**
 * Returns the day multiplier for standard projection periods.
 * Throws if the period identifier is unknown.
 *
 * @param {string} period - 'day' | 'week' | 'month' | 'year' (or 'daily', 'weekly', 'monthly', 'yearly')
 * @returns {number} Number of days in the period
 */
export function getPeriodDays(period = 'day') {
  if (!period || typeof period !== 'string') {
    return 1;
  }
  const normalized = period.trim().toLowerCase();
  const days = PERIOD_DAYS[normalized];
  if (days === undefined) {
    throw new Error(
      `[CalculationEngine] Invalid calculation period "${period}". Valid options are: day, week, month, year.`
    );
  }
  return days;
}

/**
 * Safely parses input without throwing, returning { valid: boolean, value: number, error: string|null }.
 */
export function safeValidateNumericInput(value, paramName = 'Input', options = {}) {
  try {
    const validNum = validateNumericInput(value, paramName, options);
    return { valid: true, value: validNum, error: null };
  } catch (err) {
    return { valid: false, value: 0, error: err.message };
  }
}
