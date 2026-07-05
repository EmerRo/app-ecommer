import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';

import { useTheme } from '@/hooks/useThemeColor';
import Colors from '@/constants/Colors';
import { useAuthStore } from '@/stores/auth.store';
import { authService } from '@/services/auth.service';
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
  const { user, isAuthenticated, logout, setUser } = useAuthStore();
  const [uploading, setUploading] = useState(false);

  const handleLogout = () => {
    Alert.alert('Cerrar sesion', 'Estas seguro que deseas cerrar sesion?', [
      { text: 'Cancelar' },
      { text: 'Cerrar sesion', style: 'destructive', onPress: logout },
    ]);
  };

  const handleChangePhoto = () => {
    const options = [
      { text: 'Camara', onPress: () => pickImage('camera') },
      { text: 'Galeria', onPress: () => pickImage('gallery') },
    ];
    if (user?.foto || user?.foto_url || user?.avatar || user?.profile_photo) {
      options.push({ text: 'Eliminar foto', onPress: handleDeletePhoto } as any);
    }
    options.push({ text: 'Cancelar' } as any);
    Alert.alert('Foto de perfil', 'Elige una opcion', options);
  };

  const pickImage = async (source: 'camera' | 'gallery') => {
    const permResult = source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permResult.granted) {
      Alert.alert('Permiso requerido', `Necesitas dar permiso para acceder a la ${source === 'camera' ? 'camara' : 'galeria'}`);
      return;
    }

    const result = source === 'camera'
      ? await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.7 })
      : await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.7 });

    if (result.canceled) return;

    setUploading(true);
    try {
      const response = await authService.uploadPhoto(result.assets[0].uri);
      const updatedUser = await authService.getUser();
      setUser(updatedUser);
      Alert.alert('Listo', 'Foto actualizada correctamente');
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message || 'No se pudo subir la foto');
    } finally {
      setUploading(false);
    }
  };

  const handleDeletePhoto = async () => {
    setUploading(true);
    try {
      await authService.deletePhoto();
      const updatedUser = await authService.getUser();
      setUser(updatedUser);
    } catch {
      Alert.alert('Error', 'No se pudo eliminar la foto');
    } finally {
      setUploading(false);
    }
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

  const avatarUri = (() => {
    const raw = user?.foto || user?.foto_url || user?.avatar || user?.profile_photo;
    if (!raw) return undefined;
    if (raw.startsWith('http')) return raw;
    // Build full URL - handle paths that may already include /storage/
    const base = API_BASE_URL.replace('/api', '');
    const path = raw.startsWith('/') ? raw : `/storage/${raw}`;
    // Fix duplicate /storage/clientes//storage/clientes/ pattern
    const fullUrl = `${base}${path}`.replace(/\/storage\/clientes\/+\/storage\/clientes\//g, '/storage/clientes/');
    return fullUrl;
  })();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={[styles.profileHeader, { backgroundColor: theme.surface }]}>
          <TouchableOpacity onPress={handleChangePhoto} activeOpacity={0.7} style={styles.avatarContainer}>
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <FontAwesome name="user" size={32} color="#FFF" />
              </View>
            )}
            {uploading ? (
              <View style={styles.avatarOverlay}>
                <ActivityIndicator color="#FFF" size="small" />
              </View>
            ) : (
              <View style={styles.cameraIcon}>
                <FontAwesome name="camera" size={12} color="#FFF" />
              </View>
            )}
          </TouchableOpacity>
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
            onPress={() => router.push('/profile/orders')}
          />
          <MenuItem
            icon="map-marker"
            label="Mis Direcciones"
            onPress={() => router.push('/profile/addresses')}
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
            onPress={() => router.push('/profile/coupons' as any)}
          />
          <MenuItem
            icon="file-text-o"
            label="Mis Comprobantes"
            color={Colors.secondary}
            onPress={() => router.push('/profile/receipts' as any)}
          />
        </View>

        <View style={[styles.menuSection, { backgroundColor: theme.surface }]}>
          <MenuItem
            icon="cog"
            label="Configuracion y Ayuda"
            color={theme.textSecondary}
            onPress={() => router.push('/profile/settings' as any)}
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
  avatarContainer: { position: 'relative' },
  avatar: { width: 64, height: 64, borderRadius: 32 },
  avatarPlaceholder: {
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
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
