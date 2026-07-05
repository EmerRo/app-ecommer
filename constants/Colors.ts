// Colores basados en el frontend web (magus-ecommerce)
const primary = '#1C7DA0';    // main-600: azul petroleo/teal
const primaryDark = '#186D8C'; // main-700
const secondary = '#2448C5';   // main-two-600: azul fuerte
const accent = '#FF9A21';      // danger-20: naranja (botones destacados)
const warning = '#FF9F29';     // warning-600: naranja
const danger = '#DC2626';      // danger-600: rojo
const success = '#2ABC79';     // success-600: verde

export default {
  primary,
  primaryDark,
  secondary,
  accent,
  warning,
  danger,
  success,
  light: {
    text: '#121535',
    textSecondary: '#666666',
    textMuted: '#999999',
    background: '#F5F6FA',
    surface: '#FFFFFF',
    border: '#E5E7EB',
    tint: primary,
    tabIconDefault: '#999999',
    tabIconSelected: primary,
  },
  dark: {
    text: '#F8F9FA',
    textSecondary: '#B2BEC3',
    textMuted: '#636E72',
    background: '#1A1A2E',
    surface: '#16213E',
    border: '#2D3436',
    tint: secondary,
    tabIconDefault: '#636E72',
    tabIconSelected: secondary,
  },
};
