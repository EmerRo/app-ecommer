import FontAwesome from '@expo/vector-icons/FontAwesome';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as LocalAuthentication from 'expo-local-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, StatusBar, TouchableOpacity, AppState } from 'react-native';
import 'react-native-reanimated';

import { useAuthStore } from '@/stores/auth.store';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 2, staleTime: 1000 * 60 * 5 },
  },
});

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

function CustomSplash() {
  return (
    <View style={splashStyles.container}>
      <View style={splashStyles.logoContainer}>
        <Text style={splashStyles.logoE}>E</Text>
        <Text style={splashStyles.logoText}>COMMERCE</Text>
      </View>
      <Text style={splashStyles.logoMagus}>MAGUS</Text>
      <ActivityIndicator size="small" color="#FF8C00" style={{ marginTop: 30 }} />
      <Text style={splashStyles.loadingText}>Cargando...</Text>
    </View>
  );
}

const splashStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  logoE: {
    fontSize: 48,
    fontWeight: '900',
    color: '#FF8C00',
  },
  logoText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FF8C00',
    letterSpacing: 2,
  },
  logoMagus: {
    fontSize: 52,
    fontWeight: '900',
    color: '#333333',
    letterSpacing: 6,
    marginTop: -4,
  },
  loadingText: {
    fontSize: 13,
    color: '#999',
    marginTop: 8,
  },
});

function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const authenticate = async () => {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Desbloquea Ecommerce Magus',
      cancelLabel: 'Cancelar',
      fallbackLabel: 'Usar PIN',
    });
    if (result.success) onUnlock();
  };

  return (
    <View style={lockStyles.container}>
      <FontAwesome name="lock" size={48} color="#FF8C00" />
      <Text style={lockStyles.title}>App bloqueada</Text>
      <Text style={lockStyles.subtitle}>Verifica tu identidad para continuar</Text>
      <TouchableOpacity style={lockStyles.button} onPress={authenticate}>
        <FontAwesome name="unlock-alt" size={18} color="#FFF" />
        <Text style={lockStyles.buttonText}>Desbloquear</Text>
      </TouchableOpacity>
    </View>
  );
}

const lockStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  title: { fontSize: 22, fontWeight: '800', color: '#333' },
  subtitle: { fontSize: 14, color: '#999', marginBottom: 20 },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FF8C00',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 30,
  },
  buttonText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    ...FontAwesome.font,
  });

  const loadUser = useAuthStore((s) => s.loadUser);
  const [appReady, setAppReady] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      loadUser().finally(async () => {
        SplashScreen.hideAsync();
        // Check if lock is enabled
        const lockEnabled = await AsyncStorage.getItem('app_lock_enabled');
        if (lockEnabled === 'true') {
          setIsLocked(true);
          // Auto-prompt biometric
          const result = await LocalAuthentication.authenticateAsync({
            promptMessage: 'Desbloquea Ecommerce Magus',
            cancelLabel: 'Cancelar',
            fallbackLabel: 'Usar PIN',
          });
          if (result.success) setIsLocked(false);
        }
        setAppReady(true);
      });
    }
  }, [loaded]);

  // Re-lock when app comes back from background
  useEffect(() => {
    const sub = AppState.addEventListener('change', async (nextState) => {
      if (appState.current.match(/inactive|background/) && nextState === 'active') {
        const lockEnabled = await AsyncStorage.getItem('app_lock_enabled');
        if (lockEnabled === 'true') {
          setIsLocked(true);
          const result = await LocalAuthentication.authenticateAsync({
            promptMessage: 'Desbloquea Ecommerce Magus',
            cancelLabel: 'Cancelar',
            fallbackLabel: 'Usar PIN',
          });
          if (result.success) setIsLocked(false);
        }
      }
      appState.current = nextState;
    });
    return () => sub.remove();
  }, []);

  if (!loaded || !appReady) return <CustomSplash />;
  if (isLocked) return <LockScreen onUnlock={() => setIsLocked(false)} />;

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={DefaultTheme}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="auth" options={{ headerShown: false }} />
          <Stack.Screen name="product" options={{ headerShown: false }} />
          <Stack.Screen name="search" options={{ headerShown: false }} />
          <Stack.Screen name="checkout" options={{ headerShown: false }} />
          <Stack.Screen name="profile" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
        </Stack>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
