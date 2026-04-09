import { useColorScheme } from 'react-native';
import Colors from '@/constants/Colors';

type ThemeColorKey = keyof typeof Colors.light & keyof typeof Colors.dark;

export function useThemeColor(colorName: ThemeColorKey) {
  const scheme = useColorScheme() ?? 'light';
  return Colors[scheme][colorName];
}

export function useTheme() {
  const scheme = useColorScheme() ?? 'light';
  return Colors[scheme];
}
