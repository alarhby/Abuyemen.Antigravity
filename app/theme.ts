// Suhail (سُهيل) — Stitch "Vibrant Oasis" Design System Tokens
export const oasisColors = {
  primary: '#006945',
  onPrimary: '#C9FFDF',
  primaryContainer: '#00FEAD',
  onPrimaryContainer: '#005C3C',

  secondary: '#0050D4',
  onSecondary: '#F1F2FF',
  secondaryContainer: '#C4D0FF',
  onSecondaryContainer: '#003EA9',

  tertiary: '#B90035',
  onTertiary: '#FFEFEF',
  tertiaryContainer: '#FF9198',
  onTertiaryContainer: '#68001A',

  error: '#BA0012',
  onError: '#FFEFED',
  warning: '#904D00',
  warningContainer: '#FFDCC3',
  success: '#006C4A',
  successContainer: '#85F8C4',
  onSuccessContainer: '#002114',

  indigo: '#4D44E3',
  indigoContainer: '#E2DFFF',
  onIndigoContainer: '#0F0069',

  cyan: '#006780',
  cyanContainer: '#B7EAFF',
  onCyanContainer: '#001F28',

  violet: '#732EE4',
  violetContainer: '#EADDFF',
  onVioletContainer: '#25005A',

  amber: '#A73A00',
  amberContainer: '#FFDBCE',
  onAmberContainer: '#370E00',

  background: '#F4F6FF',
  onBackground: '#203044',
  surface: '#F4F6FF',
  surfaceLowest: '#FFFFFF',
  surfaceLow: '#EAF1FF',
  surfaceContainer: '#DCE9FF',
  surfaceHigh: '#D2E4FF',
  onSurface: '#203044',
  onSurfaceVariant: '#4D5D73',
  outline: '#68788F',
  outlineVariant: '#C9DEFF',
  inverseSurface: '#000F21',
  inversePrimary: '#00FEAD',
};

export const theme = {
  colors: {
    primary: oasisColors.primary,
    secondary: oasisColors.secondary,
    accent: oasisColors.primaryContainer,
    background: oasisColors.background,
    text: oasisColors.onSurface,
    textMuted: oasisColors.onSurfaceVariant,
    success: oasisColors.success,
    error: oasisColors.error,
    warning: oasisColors.warning,
    white: oasisColors.surfaceLowest,
    border: oasisColors.outlineVariant,
  },
  spacing: {
    xs: 4,
    s: 8,
    m: 16,
    l: 24,
    xl: 32,
  },
  radius: {
    sm: 6,
    default: 10,
    md: 14,
    lg: 18,
    xl: 24,
    full: 9999,
  },
  typography: {
    fontFamily: 'System',
    fontSize: {
      small: 12,
      body: 14,
      subtitle: 15,
      title: 20,
      largeTitle: 28,
    },
    fontWeight: {
      regular: '400',
      bold: '700',
    },
  },
};
