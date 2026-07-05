import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as LocalAuthentication from 'expo-local-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { useTheme } from '@/hooks/useThemeColor';
import Colors from '@/constants/Colors';

const APP_LOCK_KEY = 'app_lock_enabled';

interface SettingsItemProps {
  icon: keyof typeof FontAwesome.glyphMap;
  label: string;
  subtitle?: string;
  onPress: () => void;
}

function SettingsItem({ icon, label, subtitle, onPress }: SettingsItemProps) {
  const theme = useTheme();
  return (
    <TouchableOpacity style={[styles.item, { borderBottomColor: theme.border }]} onPress={onPress}>
      <FontAwesome name={icon} size={18} color={Colors.primary} style={styles.itemIcon} />
      <View style={styles.itemContent}>
        <Text style={[styles.itemLabel, { color: theme.text }]}>{label}</Text>
        {subtitle && <Text style={[styles.itemSubtitle, { color: theme.textMuted }]}>{subtitle}</Text>}
      </View>
      <FontAwesome name="chevron-right" size={14} color={theme.textMuted} />
    </TouchableOpacity>
  );
}

export default function SettingsScreen() {
  const theme = useTheme();
  const [lockEnabled, setLockEnabled] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);

  useEffect(() => {
    (async () => {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      setBiometricAvailable(hasHardware && isEnrolled);
      const stored = await AsyncStorage.getItem(APP_LOCK_KEY);
      setLockEnabled(stored === 'true');
    })();
  }, []);

  const toggleLock = async (value: boolean) => {
    if (value) {
      // Verificar que pueda autenticarse antes de activar
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Confirma tu identidad para activar el bloqueo',
        cancelLabel: 'Cancelar',
        fallbackLabel: 'Usar PIN',
      });
      if (!result.success) {
        Alert.alert('Error', 'No se pudo verificar tu identidad');
        return;
      }
    }
    await AsyncStorage.setItem(APP_LOCK_KEY, value ? 'true' : 'false');
    setLockEnabled(value);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <FontAwesome name="arrow-left" size={20} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]}>Configuracion</Text>
        <View style={{ width: 20 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Seguridad */}
        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>SEGURIDAD</Text>
          <View style={[styles.item, { borderBottomColor: theme.border }]}>
            <FontAwesome name="lock" size={18} color={Colors.primary} style={styles.itemIcon} />
            <View style={styles.itemContent}>
              <Text style={[styles.itemLabel, { color: theme.text }]}>Bloqueo de app</Text>
              <Text style={[styles.itemSubtitle, { color: theme.textMuted }]}>
                {biometricAvailable
                  ? 'Usa huella, Face ID o PIN para abrir la app'
                  : 'Configura un bloqueo en tu telefono primero'}
              </Text>
            </View>
            <Switch
              value={lockEnabled}
              onValueChange={(value) => {
                if (!biometricAvailable) {
                  Alert.alert('No disponible', 'Primero configura un metodo de desbloqueo en tu telefono (huella, PIN, patron)');
                  return;
                }
                toggleLock(value);
              }}
              trackColor={{ false: theme.border, true: Colors.primary + '80' }}
              thumbColor={lockEnabled ? Colors.primary : '#f4f3f4'}
              disabled={!biometricAvailable}
            />
          </View>
        </View>

        {/* Legal */}
        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>LEGAL</Text>
          <SettingsItem
            icon="shield"
            label="Politica de Privacidad"
            subtitle="Como protegemos tus datos"
            onPress={() => Linking.openURL('https://www.magus-ecommerce.com')}
          />
          <SettingsItem
            icon="file-text"
            label="Terminos y Condiciones"
            subtitle="Condiciones de uso del servicio"
            onPress={() => Linking.openURL('https://www.magus-ecommerce.com')}
          />
          <SettingsItem
            icon="exchange"
            label="Politica de Devoluciones"
            subtitle="Cambios y devoluciones"
            onPress={() => Linking.openURL('https://www.magus-ecommerce.com')}
          />
        </View>

        {/* Soporte */}
        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>SOPORTE</Text>
          <SettingsItem
            icon="whatsapp"
            label="WhatsApp"
            subtitle="Escribenos para ayudarte"
            onPress={() => Linking.openURL('https://wa.me/51999999999')}
          />
          <SettingsItem
            icon="envelope"
            label="Correo de soporte"
            subtitle="soporte@magus-ecommerce.com"
            onPress={() => Linking.openURL('mailto:soporte@magus-ecommerce.com')}
          />
          <SettingsItem
            icon="book"
            label="Libro de Reclamaciones"
            subtitle="Registra tu reclamo"
            onPress={() => router.push('/profile/claimbook' as any)}
          />
        </View>

        {/* Acerca de */}
        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>ACERCA DE</Text>
          <SettingsItem
            icon="info-circle"
            label="Quienes Somos"
            subtitle="Conoce nuestra historia y mision"
            onPress={() => router.push('/profile/about' as any)}
          />
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Version</Text>
            <Text style={[styles.infoValue, { color: theme.text }]}>1.0.0</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: { fontSize: 18, fontWeight: '700' },
  content: { padding: 16, gap: 16 },
  section: { borderRadius: 14, padding: 16 },
  sectionTitle: { fontSize: 12, fontWeight: '700', letterSpacing: 1, marginBottom: 8 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    gap: 12,
  },
  itemIcon: { width: 24, textAlign: 'center' },
  itemContent: { flex: 1 },
  itemLabel: { fontSize: 15, fontWeight: '500' },
  itemSubtitle: { fontSize: 12, marginTop: 2 },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  infoLabel: { fontSize: 14 },
  infoValue: { fontSize: 14, fontWeight: '600' },
});
