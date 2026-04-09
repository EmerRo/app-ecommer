import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';

import { useTheme } from '@/hooks/useThemeColor';
import Colors from '@/constants/Colors';
import { useAuthStore } from '@/stores/auth.store';
import { API_BASE_URL } from '@/services/api';
import Button from '@/components/ui/Button';

interface MenuItemProps {
  icon: keyof typeof FontAwesome.glyphMap;
  label: string;
  onPress: () => void;
  color?: string;
  badge?: number;
}

function MenuItem({ icon, label, onPress, color, badge }: MenuItemProps) {
  const theme = useTheme();
  return (
    <TouchableOpacity style={[styles.menuItem, { borderBottomColor: theme.border }]} onPress={onPress}>
      <View style={[styles.menuIcon, { backgroundColor: (color || Colors.primary) + '15' }]}>
        <FontAwesome name={icon} size={18} color={color || Colors.primary} />
      </View>
      <Text style={[styles.menuLabel, { color: theme.text }]}>{label}</Text>
      <FontAwesome name="chevron-right" size={14} color={theme.textMuted} />
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const theme = useTheme();
  const { user, isAuthenticated, logout } = useAuthStore();

  const handleLogout = () => {
    Alert.alert('Cerrar sesion', 'Estas seguro que deseas cerrar sesion?', [
      { text: 'Cancelar' },
      { text: 'Cerrar sesion', style: 'destructive', onPress: logout },
    ]);
  };

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={[styles.loginContainer, { backgroundColor: theme.background }]}>
        <FontAwesome name="user-circle-o" size={80} color={theme.textMuted} />
        <Text style={[styles.loginTitle, { color: theme.text }]}>Mi Cuenta</Text>
        <Text style={[styles.loginSubtitle, { color: theme.textSecondary }]}>
          Inicia sesion para acceder a tu cuenta
        </Text>
        <Button title="Iniciar sesion" onPress={() => router.push('/auth/login')} fullWidth />
        <Button
          title="Crear cuenta"
          variant="outline"
          onPress={() => router.push('/auth/register')}
          fullWidth
        />
      </SafeAreaView>
    );
  }

  const avatarUri = user?.foto_url
    ? user.foto_url.startsWith('http')
      ? user.foto_url
      : `${API_BASE_URL.replace('/api', '')}/storage/${user.foto_url}`
    : undefined;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={[styles.profileHeader, { backgroundColor: theme.surface }]}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <FontAwesome name="user" size={32} color="#FFF" />
            </View>
          )}
          <View style={styles.profileInfo}>
            <Text style={[styles.userName, { color: theme.text }]}>{user?.name}</Text>
            <Text style={[styles.userEmail, { color: theme.textSecondary }]}>{user?.email}</Text>
          </View>
        </View>

        {/* Menu */}
        <View style={[styles.menuSection, { backgroundColor: theme.surface }]}>
          <MenuItem
            icon="shopping-bag"
            label="Mis Pedidos"
            onPress={() => router.push('/profile/orders/')}
          />
          <MenuItem
            icon="map-marker"
            label="Mis Direcciones"
            onPress={() => router.push('/profile/addresses/')}
          />
          <MenuItem
            icon="heart"
            label="Mis Favoritos"
            color={Colors.accent}
            onPress={() => router.push('/(tabs)/favorites')}
          />
          <MenuItem
            icon="ticket"
            label="Mis Cupones"
            color={Colors.warning}
            onPress={() => {}}
          />
          <MenuItem
            icon="file-text-o"
            label="Mis Comprobantes"
            color={Colors.secondary}
            onPress={() => {}}
          />
        </View>

        <View style={[styles.menuSection, { backgroundColor: theme.surface }]}>
          <MenuItem
            icon="cog"
            label="Configuracion"
            color={theme.textSecondary}
            onPress={() => {}}
          />
          <MenuItem
            icon="question-circle-o"
            label="Ayuda"
            color={theme.textSecondary}
            onPress={() => {}}
          />
        </View>

        <View style={styles.logoutSection}>
          <Button
            title="Cerrar sesion"
            variant="danger"
            onPress={handleLogout}
            fullWidth
            icon={<FontAwesome name="sign-out" size={16} color="#FFF" />}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loginContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30, gap: 12 },
  loginTitle: { fontSize: 24, fontWeight: '800', marginTop: 16 },
  loginSubtitle: { fontSize: 14, marginBottom: 12, textAlign: 'center' },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    marginBottom: 12,
  },
  avatar: { width: 64, height: 64, borderRadius: 32 },
  avatarPlaceholder: {
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: { marginLeft: 16, flex: 1 },
  userName: { fontSize: 18, fontWeight: '700' },
  userEmail: { fontSize: 13, marginTop: 2 },
  menuSection: { marginBottom: 12, paddingHorizontal: 16 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    gap: 12,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: '500' },
  logoutSection: { padding: 20, marginBottom: 30 },
});
