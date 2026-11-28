/**
 * Notification Types and Android Notification Channel Definitions
 */

export const NOTIFICATION_TYPES = {
  MAINTENANCE: 'maintenance',
  WASHING_MACHINE: 'washing_machine',
  ENERGY_REVIEW: 'energy_review',
  WATER_CONSERVATION: 'water_conservation',
  SUSTAINABILITY_TIP: 'sustainability_tip',
};

export const NOTIFICATION_CHANNELS = {
  REMINDERS: {
    id: 'ecowise-reminders',
    name: 'EcoWise Reminders',
    description: 'Appliance maintenance and scheduled usage reminders',
    importance: 4, // HIGH
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#10B981', // Emerald accent
  },
  CONSERVATION: {
    id: 'ecowise-conservation',
    name: 'EcoWise Conservation Tips',
    description: 'Energy efficiency audits and water conservation alerts',
    importance: 3, // DEFAULT
    vibrationPattern: [0, 200],
    lightColor: '#059669',
  },
};

export const DEFAULT_REMINDER_TEMPLATES = [
  {
    type: NOTIFICATION_TYPES.MAINTENANCE,
    title: 'AC Filter Cleaning Hygiene',
    body: 'Clean your AC mesh filters today. Dusty filters increase compressor draw by up to 15%.',
    category: 'air_conditioner',
    intervalDays: 30,
    severity: 'warning',
  },
  {
    type: NOTIFICATION_TYPES.MAINTENANCE,
    title: 'Refrigerator Rear Coil Dusting',
    body: 'Dust the rear condenser coils of your refrigerator to restore optimal heat rejection.',
    category: 'refrigerator',
    intervalDays: 90,
    severity: 'info',
  },
  {
    type: NOTIFICATION_TYPES.MAINTENANCE,
    title: 'Desert Cooler Honeycomb Pad Descaling',
    body: 'Descale honeycomb cooling pads and rinse water basin to prevent pump strain.',
    category: 'desert_cooler',
    intervalDays: 21,
    severity: 'warning',
  },
  {
    type: NOTIFICATION_TYPES.WASHING_MACHINE,
    title: 'Off-Peak Eco Laundry Window',
    body: 'Run your laundry cycle now during grid off-peak hours with 30°C Cold Eco-Wash mode.',
    category: 'washing_machine',
    intervalDays: 7,
    severity: 'info',
  },
  {
    type: NOTIFICATION_TYPES.ENERGY_REVIEW,
    title: 'Monthly Energy & Water Audit Due',
    body: 'Your fleet audit report is ready. Review monthly kilowatt-hour consumption and tariff costs.',
    category: null,
    intervalDays: 30,
    severity: 'info',
  },
  {
    type: NOTIFICATION_TYPES.WATER_CONSERVATION,
    title: 'RO Reject Water Harvesting',
    body: 'Collect RO purifier reject water for household cleaning or plant hydration.',
    category: 'water_purifier',
    intervalDays: 7,
    severity: 'success',
  },
  {
    type: NOTIFICATION_TYPES.SUSTAINABILITY_TIP,
    title: 'BEE 24°C Comfort Setpoint',
    body: 'Set air conditioner temperature to 24°C to save up to 24% electricity over 18°C.',
    category: 'air_conditioner',
    intervalDays: 14,
    severity: 'info',
  },
];
