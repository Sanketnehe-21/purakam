import { useColorScheme } from 'react-native';
import useThemeStore from './stores/themeStore';

export const LIGHT_COLORS = {
  background: '#fcfcfd',
  surface: '#f4f4f6',
  card: '#ffffff',
  border: '#e5e7eb',
  textPrimary: '#111827',
  textSecondary: '#6b7280',
  textMuted: '#9ca3af',
  primary: '#111827',
  accent: '#f59e0b',
  accentDark: '#d97706',
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
};

export const DARK_COLORS = {
  background: '#121214',
  surface: '#1e1e24',
  card: '#18181b',
  border: '#2d2d34',
  textPrimary: '#f3f4f6',
  textSecondary: '#9ca3af',
  textMuted: '#6b7280',
  primary: '#f3f4f6',
  accent: '#fbbf24',
  accentDark: '#fbbf24',
  success: '#34d399',
  warning: '#fbbf24',
  error: '#f87171',
};

// Fallback static COLORS for backward compatibility during bootstrap
export const COLORS = LIGHT_COLORS;

export const SIZES = {
  base: 16,
  radius: 16,
  padding: 20,
};

export const SHADOW = {
  shadowColor: '#000',
  shadowOpacity: 0.08,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 6 },
  elevation: 4,
};

export function useTheme() {
  const themeMode = useThemeStore((s) => s.themeMode);
  const systemScheme = useColorScheme();

  const isDark =
    themeMode === 'system'
      ? systemScheme === 'dark'
      : themeMode === 'dark';

  const colors = isDark ? DARK_COLORS : LIGHT_COLORS;

  return {
    colors,
    isDark,
    themeMode,
    setThemeMode: useThemeStore.getState().setThemeMode,
  };
}
