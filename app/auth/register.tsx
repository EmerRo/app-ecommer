import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';

import { useTheme } from '@/hooks/useThemeColor';
import Colors from '@/constants/Colors';
import { useAuthStore } from '@/stores/auth.store';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import api from '@/services/api';

export default function RegisterScreen() {
  const theme = useTheme();
  const register = useAuthStore((s) => s.register);
  const [form, setForm] = useState({
    nombres: '',
    apellidos: '',
    email: '',
    password: '',
    password_confirmation: '',
    telefono: '',
    tipo_documento_id: 1, // DNI por defecto
    numero_documento: '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const docTypes = useQuery({
    queryKey: ['doc-types'],
    queryFn: async () => {
      const res = await api.get('/document-types');
      return res.data;
    },
  });

  const updateField = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!form.nombres.trim()) newErrors.nombres = 'Los nombres son requeridos';
    if (!form.apellidos.trim()) newErrors.apellidos = 'Los apellidos son requeridos';
    if (!form.email.trim()) newErrors.email = 'El email es requerido';
    if (!form.numero_documento.trim()) newErrors.numero_documento = 'El documento es requerido';
    if (!form.password) newErrors.password = 'La contrasena es requerida';
    if (form.password.length < 8) newErrors.password = 'Minimo 8 caracteres';
    if (form.password !== form.password_confirmation) {
      newErrors.password_confirmation = 'Las contrasenas no coinciden';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await register(form);
      Alert.alert(
        'Cuenta creada',
        'Te hemos enviado un correo de verificacion. Revisa tu bandeja de entrada.',
        [{ text: 'OK', onPress: () => router.replace('/auth/login') }]
      );
    } catch (error: any) {
      const data = error.response?.data;
      if (data?.errors) {
        const serverErrors: Record<string, string> = {};
        Object.entries(data.errors).forEach(([key, msgs]: [string, any]) => {
          serverErrors[key] = Array.isArray(msgs) ? msgs[0] : msgs;
        });
        setErrors(serverErrors);
      } else {
        Alert.alert('Error', data?.message || 'Error al registrar');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <FontAwesome name="arrow-left" size={20} color={theme.text} />
          </TouchableOpacity>

          <View style={styles.logoSection}>
            <Image
              source={require('@/assets/images/logo.png')}
              style={styles.registerLogo}
              resizeMode="contain"
            />
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Crea tu cuenta para empezar a comprar
            </Text>
          </View>

          <View style={styles.form}>
            <Input
              label="Nombres"
              icon="user"
              placeholder="Tus nombres"
              value={form.nombres}
              onChangeText={(v) => updateField('nombres', v)}
              error={errors.nombres}
            />
            <Input
              label="Apellidos"
              icon="user"
              placeholder="Tus apellidos"
              value={form.apellidos}
              onChangeText={(v) => updateField('apellidos', v)}
              error={errors.apellidos}
            />
            <Input
              label="Numero de documento"
              icon="id-card"
              placeholder="DNI / CE"
              keyboardType="numeric"
              value={form.numero_documento}
              onChangeText={(v) => updateField('numero_documento', v)}
              error={errors.numero_documento}
            />
            <Input
              label="Email"
              icon="envelope"
              placeholder="tu@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={form.email}
              onChangeText={(v) => updateField('email', v)}
              error={errors.email}
            />
            <Input
              label="Telefono (opcional)"
              icon="phone"
              placeholder="999 999 999"
              keyboardType="phone-pad"
              value={form.telefono}
              onChangeText={(v) => updateField('telefono', v)}
              error={errors.telefono}
            />
            <Input
              label="Contrasena"
              icon="lock"
              placeholder="Minimo 8 caracteres"
              isPassword
              value={form.password}
              onChangeText={(v) => updateField('password', v)}
              error={errors.password}
            />
            <Input
              label="Confirmar contrasena"
              icon="lock"
              placeholder="Repite tu contrasena"
              isPassword
              value={form.password_confirmation}
              onChangeText={(v) => updateField('password_confirmation', v)}
              error={errors.password_confirmation}
            />

            <Button
              title="Crear cuenta"
              onPress={handleRegister}
              loading={loading}
              fullWidth
              size="lg"
            />
          </View>

          <View style={styles.loginRow}>
            <Text style={[styles.loginText, { color: theme.textSecondary }]}>
              Ya tienes cuenta?{' '}
            </Text>
            <TouchableOpacity onPress={() => router.push('/auth/login')}>
              <Text style={styles.loginLink}>Inicia sesion</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  content: { padding: 24, flexGrow: 1 },
  backBtn: { marginBottom: 20 },
  logoSection: { alignItems: 'center', marginBottom: 28 },
  registerLogo: { width: 160, height: 50, marginBottom: 12 },
  subtitle: { fontSize: 14 },
  form: { marginBottom: 20 },
  loginRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 16, marginBottom: 30 },
  loginText: { fontSize: 14 },
  loginLink: { fontSize: 14, color: Colors.primary, fontWeight: '700' },
});
