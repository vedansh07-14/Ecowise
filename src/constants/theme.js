import { Dimensions, Platform } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const COLORS = {
  // Rich Nordic / Smart-Home Deep Forest
  forestBlack: '#061A0E',
  forestDeep: '#0B2917',
  forestPrimary: '#0E3A20',
  forestMid: '#165B33',
  forestSubtle: '#247D49',

  // Radiant Emerald & Eco Accents
  emerald: '#059669',
  emeraldVibrant: '#10B981',
  emeraldGlow: '#34D399',
  emeraldLight: '#ECFDF5',
  emeraldTint: 'rgba(16, 185, 129, 0.12)',

  // Solar Energy Accents
  solarAmber: '#D97706',
  solarAmberVibrant: '#F59E0B',
  solarAmberLight: '#FFFBEB',
  solarAmberTint: 'rgba(245, 158, 11, 0.12)',

  // Glacial Water Accents
  waterBlue: '#0284C7',
  waterBlueVibrant: '#0EA5E9',
  waterBlueLight: '#F0F9FF',
  waterBlueTint: 'rgba(14, 165, 233, 0.12)',

  // Eco Score Jewel
  ecoScore: '#10B981',

  // Canvas & Elevation Surfaces (Warm Apple-Grade Architectural Neutrals)
  canvas: '#F4F7F4',
  cardBg: '#FFFFFF',
  cardBgActive: '#FFFFFF',
  cardBgSubtle: '#F8FAF8',
  surfaceHover: '#EBF2EB',
  surfaceGlass: 'rgba(255, 255, 255, 0.88)',

  // Borders & Dividers
  borderSubtle: '#E2EBE2',
  borderLight: '#D0DDD0',
  borderStrong: '#A9C4A9',
  borderFocus: '#0E3A20',

  // High-Contrast Editorial Typography
  textPrimary: '#0B1911',
  textSecondary: '#2C3E33',
  textTertiary: '#5C7164',
  textMuted: '#859A8D',
  textInverse: '#FFFFFF',
  textInverseSubtle: '#C8DDD0',

  // Semantic Status
  success: '#10B981',
  successBg: '#ECFDF5',
  warning: '#F59E0B',
  warningBg: '#FFFBEB',
  danger: '#EF4444',
  dangerBg: '#FEF2F2',
  info: '#0284C7',
  infoBg: '#F0F9FF',

  // Modals & Overlays
  backdrop: 'rgba(6, 26, 14, 0.65)',
};

export const TYPOGRAPHY = {
  fontFamilies: {
    regular: Platform.select({ ios: 'System', android: 'sans-serif' }),
    medium: Platform.select({ ios: 'System', android: 'sans-serif-medium' }),
    semiBold: Platform.select({ ios: 'System', android: 'sans-serif-medium' }),
    bold: Platform.select({ ios: 'System', android: 'sans-serif' }),
  },
  sizes: {
    micro: 10,
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    xxl: 26,
    display: 34,
  },
  weights: {
    regular: '400',
    medium: '500',
    semiBold: '600',
    bold: '700',
    heavy: '800',
  },
  letterSpacings: {
    tight: -0.6,
    normal: 0,
    wide: 0.4,
    caps: 1.2,
  },
};

export const SPACING = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  section: 40,
};

export const BORDER_RADIUS = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 26,
  full: 9999,
};

export const SHADOWS = {
  none: {},
  // Ultra-subtle ambient shadow used by premium iOS/macOS apps
  soft: Platform.select({
    ios: {
      shadowColor: '#0B2917',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 8,
    },
    android: {
      elevation: 1.5,
    },
    default: {},
  }),
  card: Platform.select({
    ios: {
      shadowColor: '#061A0E',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 14,
    },
    android: {
      elevation: 3,
    },
    default: {},
  }),
  float: Platform.select({
    ios: {
      shadowColor: '#061A0E',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.1,
      shadowRadius: 22,
    },
    android: {
      elevation: 6,
    },
    default: {},
  }),
  button: Platform.select({
    ios: {
      shadowColor: '#0B2917',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.18,
      shadowRadius: 8,
    },
    android: {
      elevation: 3,
    },
    default: {},
  }),
};

export const LAYOUT = {
  window: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
  screenPadding: 20,
  cardPadding: 18,
};
