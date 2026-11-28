/**
 * Local Calendar Date Utilities for EcoWise
 *
 * Avoids timezone drift and UTC conversion errors by strictly using
 * the user device's local calendar dates (YYYY-MM-DD format).
 */

/**
 * Returns today's calendar date in local time as "YYYY-MM-DD".
 */
export function getTodayLocalDateString() {
  return formatLocalDate(new Date());
}

/**
 * Formats a Date object into "YYYY-MM-DD" local calendar date.
 */
export function formatLocalDate(dateObj = new Date()) {
  const d = dateObj instanceof Date ? dateObj : new Date(dateObj);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses a "YYYY-MM-DD" string into a local Date object set to 00:00:00 local time.
 */
export function parseLocalDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') {
    return new Date();
  }
  const parts = dateStr.trim().split('-');
  if (parts.length !== 3) {
    return new Date();
  }
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  return new Date(year, month, day, 0, 0, 0, 0);
}

/**
 * Adds or subtracts days from a "YYYY-MM-DD" string, returning a new "YYYY-MM-DD".
 */
export function addDaysToLocalDate(dateStr, daysToAdd = 0) {
  const d = parseLocalDate(dateStr);
  d.setDate(d.getDate() + daysToAdd);
  return formatLocalDate(d);
}

/**
 * Returns an array of consecutive "YYYY-MM-DD" date strings of length `count`,
 * ending on `refDateStr` (inclusive).
 */
export function getPastDatesArray(count = 7, refDateStr = getTodayLocalDateString()) {
  const dates = [];
  for (let i = count - 1; i >= 0; i--) {
    dates.push(addDaysToLocalDate(refDateStr, -i));
  }
  return dates;
}

/**
 * Returns human-readable label for a date string:
 * e.g. "Today", "Yesterday", or "Sun, Nov 29"
 */
export function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  const today = getTodayLocalDateString();
  const yesterday = addDaysToLocalDate(today, -1);

  if (dateStr === today) return 'Today';
  if (dateStr === yesterday) return 'Yesterday';

  const d = parseLocalDate(dateStr);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Returns month key in format "YYYY-MM" (e.g. "2026-11").
 */
export function getMonthKey(dateStr = getTodayLocalDateString()) {
  if (!dateStr || typeof dateStr !== 'string') return '';
  const parts = dateStr.split('-');
  if (parts.length >= 2) {
    return `${parts[0]}-${parts[1]}`;
  }
  return '';
}

/**
 * Returns the previous month key (e.g. "2026-10" given "2026-11").
 */
export function getPreviousMonthKey(monthKey = getMonthKey()) {
  const parts = (monthKey || '').split('-');
  if (parts.length !== 2) return '';
  let year = parseInt(parts[0], 10);
  let month = parseInt(parts[1], 10);

  month -= 1;
  if (month < 1) {
    month = 12;
    year -= 1;
  }
  return `${year}-${String(month).padStart(2, '0')}`;
}

export default {
  getTodayLocalDateString,
  formatLocalDate,
  parseLocalDate,
  addDaysToLocalDate,
  getPastDatesArray,
  formatDisplayDate,
  getMonthKey,
  getPreviousMonthKey,
};
