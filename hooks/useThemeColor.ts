import { useColorScheme } from 'react-native';
import Colors from '@/constants/Colors';

type ThemeColorKey = keyof typeof Colors.light & keyof typeof Colors.dark;

export function useThemeColor(colorName: ThemeColorKey) {
  return Colors['light'][colorName];
}

export function useTheme() {
  return Colors['light'];
}
