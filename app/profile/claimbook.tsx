import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';

import { useTheme } from '@/hooks/useThemeColor';
import Colors from '@/constants/Colors';
import api from '@/services/api';
import { useAuthStore } from '@/stores/auth.store';

function generateClaimNumber() {
  const year = new Date().getFullYear();
  const num = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `${num}-${year}`;
}

const COMPANY = {
  name: 'MAGUS ECOMMERCE E.I.R.L.',
  ruc: '20601907063',
  store: 'Tienda Virtual - E-commerce',
};

export default function ClaimbookScreen() {
  const theme = useTheme();
  const user = useAuthStore((s) => s.user);
  const claimNumber = useState(generateClaimNumber)[0];
  const currentDate = new Date().toLocaleDateString('es-PE');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [esMenor, setEsMenor] = useState(false);

  // Form fields
  const [nombre, setNombre] = useState(user?.name || '');
  const [dni, setDni] = useState('');
  const [direccion, setDireccion] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState(user?.email || '');

  // Apoderado
  const [apoNombre, setApoNombre] = useState('');
  const [apoDni, setApoDni] = useState('');
  const [apoDireccion, setApoDireccion] = useState('');
  const [apoTelefono, setApoTelefono] = useState('');
  const [apoEmail, setApoEmail] = useState('');

  // Bien contratado
  const [tipoBien, setTipoBien] = useState<'producto' | 'servicio'>('producto');
  const [monto, setMonto] = useState('');
  const [descripcionBien, setDescripcionBien] = useState('');

  // Detalle reclamo
  const [tipoSolicitud, setTipoSolicitud] = useState<'reclamo' | 'queja'>('reclamo');
  const [detalleReclamo, setDetalleReclamo] = useState('');
  const [pedidoConsumidor, setPedidoConsumidor] = useState('');

  const validate = () => {
    if (!nombre.trim()) return 'Ingrese su nombre';
    if (!dni.trim() || dni.length !== 8) return 'DNI debe tener 8 digitos';
    if (!direccion.trim()) return 'Ingrese su direccion';
    if (!telefono.trim() || telefono.length !== 9) return 'Telefono debe tener 9 digitos';
    if (!email.trim()) return 'Ingrese su email';
    if (esMenor) {
      if (!apoNombre.trim()) return 'Ingrese el nombre del apoderado';
      if (!apoDni.trim() || apoDni.length !== 8) return 'DNI del apoderado debe tener 8 digitos';
    }
    if (!monto.trim() || Number(monto) <= 0) return 'Ingrese un monto valido';
    if (!descripcionBien.trim()) return 'Describa el producto o servicio';
    if (!detalleReclamo.trim()) return 'Detalle su reclamo';
    if (!pedidoConsumidor.trim()) return 'Indique que solicita como solucion';
    if (!acceptTerms) return 'Debe aceptar los terminos y condiciones';
    return null;
  };

  const handleSubmit = async () => {
    const error = validate();
    if (error) {
      Alert.alert('Formulario incompleto', error);
      return;
    }

    setIsSubmitting(true);
    try {
      const data: any = {
        consumidor_nombre: nombre,
        consumidor_dni: dni,
        consumidor_direccion: direccion,
        consumidor_telefono: telefono,
        consumidor_email: email,
        es_menor_edad: esMenor,
        tipo_bien: tipoBien,
        monto_reclamado: Number(monto),
        descripcion_bien: descripcionBien,
        tipo_solicitud: tipoSolicitud,
        detalle_reclamo: detalleReclamo,
        pedido_consumidor: pedidoConsumidor,
      };

      if (esMenor) {
        data.apoderado_nombre = apoNombre;
        data.apoderado_dni = apoDni;
        data.apoderado_direccion = apoDireccion;
        data.apoderado_telefono = apoTelefono;
        data.apoderado_email = apoEmail;
      }

      const response = await api.post('/reclamos/crear', data);

      const numReclamo = response.data?.reclamo?.numero_reclamo || claimNumber;
      Alert.alert(
        'Reclamo registrado',
        `Su reclamo N° ${numReclamo} ha sido registrado correctamente.\n\nRecibira una respuesta en un plazo no mayor a 30 dias calendario.\n\nGuarde este numero para consultas futuras.`,
        [{ text: 'Entendido', onPress: () => router.back() }]
      );
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Error al enviar el reclamo. Intente nuevamente.';
      Alert.alert('Error', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputStyle = [styles.input, { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border }];
  const labelStyle = [styles.label, { color: theme.text }];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <FontAwesome name="arrow-left" size={20} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Libro de Reclamaciones</Text>
        <View style={{ width: 20 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Company Header */}
        <View style={styles.companyCard}>
          <Text style={styles.companyName}>{COMPANY.name}</Text>
          <Text style={styles.companyInfo}>RUC N°: {COMPANY.ruc}</Text>
          <Text style={styles.companyInfo}>{COMPANY.store}</Text>
          <View style={styles.claimRow}>
            <View style={styles.claimBox}>
              <FontAwesome name="book" size={16} color={Colors.primary} />
              <Text style={styles.claimBoxTitle}>HOJA DE RECLAMACION</Text>
              <Text style={styles.claimBoxValue}>N°: {claimNumber}</Text>
            </View>
            <View style={styles.claimBox}>
              <FontAwesome name="calendar" size={16} color={Colors.primary} />
              <Text style={styles.claimBoxTitle}>FECHA</Text>
              <Text style={styles.claimBoxValue}>{currentDate}</Text>
            </View>
          </View>
        </View>

        {/* 1. Datos del consumidor */}
        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <View style={styles.sectionHeader}>
            <View style={styles.badge}><Text style={styles.badgeText}>1</Text></View>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>DATOS DEL CONSUMIDOR</Text>
          </View>

          <Text style={labelStyle}>Nombre completo *</Text>
          <TextInput style={inputStyle} value={nombre} onChangeText={setNombre} placeholder="Nombre completo" placeholderTextColor={theme.textMuted} />

          <Text style={labelStyle}>DNI / CE *</Text>
          <TextInput style={inputStyle} value={dni} onChangeText={setDni} placeholder="12345678" keyboardType="numeric" maxLength={8} placeholderTextColor={theme.textMuted} />

          <Text style={labelStyle}>Domicilio *</Text>
          <TextInput style={inputStyle} value={direccion} onChangeText={setDireccion} placeholder="Direccion completa" placeholderTextColor={theme.textMuted} />

          <View style={styles.row}>
            <View style={styles.halfField}>
              <Text style={labelStyle}>Telefono *</Text>
              <TextInput style={inputStyle} value={telefono} onChangeText={setTelefono} placeholder="987654321" keyboardType="phone-pad" maxLength={9} placeholderTextColor={theme.textMuted} />
            </View>
            <View style={styles.halfField}>
              <Text style={labelStyle}>Email *</Text>
              <TextInput style={inputStyle} value={email} onChangeText={setEmail} placeholder="correo@ejemplo.com" keyboardType="email-address" autoCapitalize="none" placeholderTextColor={theme.textMuted} />
            </View>
          </View>

          {/* Menor de edad */}
          <View style={styles.switchRow}>
            <Text style={[styles.switchLabel, { color: theme.text }]}>Menor de edad</Text>
            <Switch
              value={esMenor}
              onValueChange={setEsMenor}
              trackColor={{ false: theme.border, true: Colors.primary + '80' }}
              thumbColor={esMenor ? Colors.primary : '#f4f3f4'}
            />
          </View>

          {esMenor && (
            <View style={[styles.apoderadoBox, { borderColor: Colors.warning + '50', backgroundColor: Colors.warning + '08' }]}>
              <Text style={[styles.apoderadoTitle, { color: Colors.warning }]}>DATOS DEL APODERADO</Text>
              <Text style={labelStyle}>Nombre *</Text>
              <TextInput style={inputStyle} value={apoNombre} onChangeText={setApoNombre} placeholder="Nombre del apoderado" placeholderTextColor={theme.textMuted} />
              <Text style={labelStyle}>DNI *</Text>
              <TextInput style={inputStyle} value={apoDni} onChangeText={setApoDni} placeholder="12345678" keyboardType="numeric" maxLength={8} placeholderTextColor={theme.textMuted} />
              <Text style={labelStyle}>Domicilio</Text>
              <TextInput style={inputStyle} value={apoDireccion} onChangeText={setApoDireccion} placeholder="Direccion" placeholderTextColor={theme.textMuted} />
              <View style={styles.row}>
                <View style={styles.halfField}>
                  <Text style={labelStyle}>Telefono</Text>
                  <TextInput style={inputStyle} value={apoTelefono} onChangeText={setApoTelefono} placeholder="987654321" keyboardType="phone-pad" maxLength={9} placeholderTextColor={theme.textMuted} />
                </View>
                <View style={styles.halfField}>
                  <Text style={labelStyle}>Email</Text>
                  <TextInput style={inputStyle} value={apoEmail} onChangeText={setApoEmail} placeholder="correo@ejemplo.com" keyboardType="email-address" autoCapitalize="none" placeholderTextColor={theme.textMuted} />
                </View>
              </View>
            </View>
          )}
        </View>

        {/* 2. Bien contratado */}
        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <View style={styles.sectionHeader}>
            <View style={styles.badge}><Text style={styles.badgeText}>2</Text></View>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>BIEN CONTRATADO</Text>
          </View>

          <Text style={labelStyle}>Tipo *</Text>
          <View style={styles.radioRow}>
            <TouchableOpacity style={[styles.radioBtn, tipoBien === 'producto' && styles.radioBtnActive]} onPress={() => setTipoBien('producto')}>
              <FontAwesome name={tipoBien === 'producto' ? 'dot-circle-o' : 'circle-o'} size={18} color={tipoBien === 'producto' ? Colors.primary : theme.textMuted} />
              <Text style={[styles.radioText, { color: theme.text }]}>Producto</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.radioBtn, tipoBien === 'servicio' && styles.radioBtnActive]} onPress={() => setTipoBien('servicio')}>
              <FontAwesome name={tipoBien === 'servicio' ? 'dot-circle-o' : 'circle-o'} size={18} color={tipoBien === 'servicio' ? Colors.primary : theme.textMuted} />
              <Text style={[styles.radioText, { color: theme.text }]}>Servicio</Text>
            </TouchableOpacity>
          </View>

          <Text style={labelStyle}>Monto reclamado (S/) *</Text>
          <TextInput style={inputStyle} value={monto} onChangeText={setMonto} placeholder="0.00" keyboardType="decimal-pad" placeholderTextColor={theme.textMuted} />

          <Text style={labelStyle}>Descripcion del bien *</Text>
          <TextInput style={[...inputStyle, styles.textArea]} value={descripcionBien} onChangeText={setDescripcionBien} placeholder="Describa el producto o servicio" multiline numberOfLines={3} textAlignVertical="top" placeholderTextColor={theme.textMuted} />
        </View>

        {/* 3. Detalle del reclamo */}
        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <View style={styles.sectionHeader}>
            <View style={styles.badge}><Text style={styles.badgeText}>3</Text></View>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>DETALLE DE LA RECLAMACION</Text>
          </View>

          <Text style={labelStyle}>Tipo de solicitud *</Text>
          <View style={styles.radioRow}>
            <TouchableOpacity style={[styles.radioBtn, tipoSolicitud === 'reclamo' && styles.radioBtnActive]} onPress={() => setTipoSolicitud('reclamo')}>
              <FontAwesome name={tipoSolicitud === 'reclamo' ? 'dot-circle-o' : 'circle-o'} size={18} color={tipoSolicitud === 'reclamo' ? Colors.primary : theme.textMuted} />
              <Text style={[styles.radioText, { color: theme.text }]}>Reclamo</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.radioBtn, tipoSolicitud === 'queja' && styles.radioBtnActive]} onPress={() => setTipoSolicitud('queja')}>
              <FontAwesome name={tipoSolicitud === 'queja' ? 'dot-circle-o' : 'circle-o'} size={18} color={tipoSolicitud === 'queja' ? Colors.primary : theme.textMuted} />
              <Text style={[styles.radioText, { color: theme.text }]}>Queja</Text>
            </TouchableOpacity>
          </View>

          <Text style={labelStyle}>Detalle *</Text>
          <TextInput style={[...inputStyle, styles.textArea]} value={detalleReclamo} onChangeText={setDetalleReclamo} placeholder="Describa detalladamente su reclamo o queja" multiline numberOfLines={4} textAlignVertical="top" placeholderTextColor={theme.textMuted} />

          <Text style={labelStyle}>Pedido del consumidor *</Text>
          <TextInput style={[...inputStyle, styles.textArea]} value={pedidoConsumidor} onChangeText={setPedidoConsumidor} placeholder="Que solicita como solucion?" multiline numberOfLines={3} textAlignVertical="top" placeholderTextColor={theme.textMuted} />
        </View>

        {/* Info legal */}
        <View style={[styles.legalBox, { backgroundColor: Colors.primary + '10' }]}>
          <FontAwesome name="info-circle" size={16} color={Colors.primary} />
          <View style={styles.legalContent}>
            <Text style={[styles.legalText, { color: Colors.primary }]}>
              <Text style={{ fontWeight: '700' }}>RECLAMO:</Text> Disconformidad relacionada a los productos o servicios.
            </Text>
            <Text style={[styles.legalText, { color: Colors.primary }]}>
              <Text style={{ fontWeight: '700' }}>QUEJA:</Text> Disconformidad no relacionada a los productos o servicios, o malestar respecto a la atencion al publico.
            </Text>
            <Text style={[styles.legalNote, { color: theme.textMuted }]}>
              * El proveedor debera dar respuesta en un plazo no mayor a 30 dias calendario.
            </Text>
          </View>
        </View>

        {/* Terminos */}
        <TouchableOpacity style={styles.termsRow} onPress={() => setAcceptTerms(!acceptTerms)}>
          <FontAwesome
            name={acceptTerms ? 'check-square' : 'square-o'}
            size={22}
            color={acceptTerms ? Colors.primary : theme.textMuted}
          />
          <Text style={[styles.termsText, { color: theme.textSecondary }]}>
            Acepto que la informacion proporcionada es veraz y autorizo el tratamiento de mis datos personales para el procesamiento de este reclamo.
          </Text>
        </TouchableOpacity>

        {/* Submit */}
        <TouchableOpacity
          style={[styles.submitBtn, (!acceptTerms || isSubmitting) && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={!acceptTerms || isSubmitting}
          activeOpacity={0.8}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <FontAwesome name="paper-plane" size={16} color="#FFF" />
              <Text style={styles.submitText}>Enviar Reclamo</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={{ height: 40 }} />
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
  headerTitle: { fontSize: 18, fontWeight: '700' },
  content: { padding: 16, gap: 16 },

  // Company
  companyCard: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
  },
  companyName: { color: '#FFF', fontSize: 16, fontWeight: '800', textAlign: 'center' },
  companyInfo: { color: '#FFF', fontSize: 12, opacity: 0.85, marginTop: 2 },
  claimRow: { flexDirection: 'row', gap: 10, marginTop: 14, width: '100%' },
  claimBox: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    gap: 4,
  },
  claimBoxTitle: { fontSize: 10, fontWeight: '700', color: Colors.primary, textAlign: 'center' },
  claimBoxValue: { fontSize: 12, fontWeight: '600', color: '#333' },

  // Section
  section: {
    borderRadius: 14,
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  badge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: '#FFF', fontSize: 14, fontWeight: '800' },
  sectionTitle: { fontSize: 14, fontWeight: '700', flex: 1 },

  // Inputs
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 10 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  textArea: {
    minHeight: 80,
    paddingTop: 12,
  },
  row: { flexDirection: 'row', gap: 10 },
  halfField: { flex: 1 },

  // Radio
  radioRow: { flexDirection: 'row', gap: 20, marginTop: 4, marginBottom: 4 },
  radioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  radioBtnActive: {
    backgroundColor: Colors.primary + '10',
  },
  radioText: { fontSize: 14, fontWeight: '500' },

  // Switch
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingVertical: 8,
  },
  switchLabel: { fontSize: 14, fontWeight: '500' },

  // Apoderado
  apoderadoBox: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    marginTop: 10,
  },
  apoderadoTitle: { fontSize: 13, fontWeight: '700', marginBottom: 4 },

  // Legal
  legalBox: {
    flexDirection: 'row',
    borderRadius: 10,
    padding: 14,
    gap: 10,
    alignItems: 'flex-start',
  },
  legalContent: { flex: 1, gap: 6 },
  legalText: { fontSize: 12, lineHeight: 18 },
  legalNote: { fontSize: 11, marginTop: 4 },

  // Terms
  termsRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  termsText: { flex: 1, fontSize: 12, lineHeight: 18 },

  // Submit
  submitBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  submitBtnDisabled: { opacity: 0.5 },
  submitText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});
