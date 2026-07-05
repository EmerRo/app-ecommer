import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Modal,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Picker } from '@react-native-picker/picker';

import { useTheme } from '@/hooks/useThemeColor';
import Colors from '@/constants/Colors';
import {
  addressService,
  Direccion,
  Departamento,
  Provincia,
  Distrito,
} from '@/services/address.service';

export default function AddressesScreen() {
  const theme = useTheme();
  const [direcciones, setDirecciones] = useState<Direccion[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Form
  const [nombre, setNombre] = useState('');
  const [direccionCompleta, setDireccionCompleta] = useState('');
  const [telefono, setTelefono] = useState('');
  const [predeterminada, setPredeterminada] = useState(false);
  const [saving, setSaving] = useState(false);

  // Ubigeo
  const [departamentos, setDepartamentos] = useState<Departamento[]>([]);
  const [provincias, setProvincias] = useState<Provincia[]>([]);
  const [distritos, setDistritos] = useState<Distrito[]>([]);
  const [depId, setDepId] = useState('');
  const [provId, setProvId] = useState('');
  const [distId, setDistId] = useState('');
  const [idUbigeo, setIdUbigeo] = useState('');
  const [loadingProv, setLoadingProv] = useState(false);
  const [loadingDist, setLoadingDist] = useState(false);

  const loadDirecciones = useCallback(async () => {
    try {
      setLoading(true);
      const data = await addressService.getDirecciones();
      setDirecciones(data);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDirecciones();
    addressService.getDepartamentos().then(setDepartamentos).catch(() => {});
  }, []);

  const onDepChange = async (value: string) => {
    setDepId(value);
    setProvId('');
    setDistId('');
    setIdUbigeo('');
    setProvincias([]);
    setDistritos([]);
    if (value) {
      setLoadingProv(true);
      try {
        const data = await addressService.getProvincias(value);
        setProvincias(data);
      } catch {}
      setLoadingProv(false);
    }
  };

  const onProvChange = async (value: string) => {
    setProvId(value);
    setDistId('');
    setIdUbigeo('');
    setDistritos([]);
    if (depId && value) {
      setLoadingDist(true);
      try {
        const data = await addressService.getDistritos(depId, value);
        setDistritos(data);
      } catch {}
      setLoadingDist(false);
    }
  };

  const onDistChange = (value: string) => {
    setDistId(value);
    const dist = distritos.find((d) => d.id === value);
    setIdUbigeo(dist?.id_ubigeo || '');
  };

  const resetForm = () => {
    setNombre('');
    setDireccionCompleta('');
    setTelefono('');
    setPredeterminada(false);
    setDepId('');
    setProvId('');
    setDistId('');
    setIdUbigeo('');
    setProvincias([]);
    setDistritos([]);
    setEditingId(null);
  };

  const openCreate = () => {
    resetForm();
    setModalVisible(true);
  };

  const openEdit = async (dir: Direccion) => {
    setEditingId(dir.id);
    setNombre(dir.nombre_destinatario);
    setDireccionCompleta(dir.direccion_completa);
    setTelefono(dir.telefono || '');
    setPredeterminada(dir.predeterminada);
    setIdUbigeo(dir.id_ubigeo || '');

    // Load ubigeo chain if available
    if (dir.ubigeo) {
      const dep = departamentos.find((d) => d.nombre === dir.ubigeo?.departamento_nombre || d.nombre === dir.ubigeo?.departamento);
      if (dep) {
        setDepId(dep.id);
        try {
          const provs = await addressService.getProvincias(dep.id);
          setProvincias(provs);
          const prov = provs.find((p) => p.nombre === dir.ubigeo?.provincia_nombre || p.nombre === dir.ubigeo?.provincia);
          if (prov) {
            setProvId(prov.id);
            const dists = await addressService.getDistritos(dep.id, prov.id);
            setDistritos(dists);
            const dist = dists.find((d) => d.nombre === dir.ubigeo?.distrito_nombre || d.nombre === dir.ubigeo?.distrito);
            if (dist) {
              setDistId(dist.id);
              setIdUbigeo(dist.id_ubigeo);
            }
          }
        } catch {}
      }
    }

    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!nombre.trim()) return Alert.alert('Error', 'Ingresa el nombre del destinatario');
    if (!direccionCompleta.trim()) return Alert.alert('Error', 'Ingresa la direccion completa');
    if (!idUbigeo) return Alert.alert('Error', 'Selecciona departamento, provincia y distrito');

    setSaving(true);
    try {
      const data = {
        nombre_destinatario: nombre,
        direccion_completa: direccionCompleta,
        telefono,
        id_ubigeo: String(idUbigeo),
        predeterminada,
      };

      if (editingId) {
        await addressService.actualizarDireccion(editingId, data);
      } else {
        await addressService.crearDireccion(data);
      }

      setModalVisible(false);
      resetForm();
      loadDirecciones();
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message || 'No se pudo guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (dir: Direccion) => {
    Alert.alert('Eliminar', `Eliminar la direccion de ${dir.nombre_destinatario}?`, [
      { text: 'Cancelar' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await addressService.eliminarDireccion(dir.id);
            loadDirecciones();
          } catch {
            Alert.alert('Error', 'No se pudo eliminar');
          }
        },
      },
    ]);
  };

  const handleSetDefault = async (dir: Direccion) => {
    try {
      await addressService.establecerPredeterminada(dir.id);
      loadDirecciones();
    } catch {}
  };

  const inputStyle = [styles.input, { backgroundColor: theme.background, color: theme.text, borderColor: theme.border }];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <FontAwesome name="arrow-left" size={20} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Mis Direcciones</Text>
        <TouchableOpacity onPress={openCreate}>
          <FontAwesome name="plus" size={20} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={Colors.primary} size="large" />
      ) : direcciones.length === 0 ? (
        <View style={styles.empty}>
          <FontAwesome name="map-marker" size={48} color={theme.textMuted} />
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No tienes direcciones guardadas</Text>
          <TouchableOpacity style={styles.addBtn} onPress={openCreate}>
            <FontAwesome name="plus" size={14} color="#FFF" />
            <Text style={styles.addBtnText}>Agregar direccion</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {direcciones.map((dir) => (
            <View key={dir.id} style={[styles.card, { backgroundColor: theme.surface, borderColor: dir.predeterminada ? Colors.primary : theme.border }]}>
              {dir.predeterminada && (
                <View style={styles.defaultBadge}>
                  <FontAwesome name="star" size={10} color="#FFF" />
                  <Text style={styles.defaultBadgeText}>Principal</Text>
                </View>
              )}
              <Text style={[styles.cardName, { color: theme.text }]}>{dir.nombre_destinatario}</Text>
              <Text style={[styles.cardAddress, { color: theme.textSecondary }]}>{dir.direccion_completa}</Text>
              {dir.ubigeo && (
                <Text style={[styles.cardUbigeo, { color: theme.textMuted }]}>
                  {dir.ubigeo.distrito_nombre || dir.ubigeo.distrito}, {dir.ubigeo.provincia_nombre || dir.ubigeo.provincia}, {dir.ubigeo.departamento_nombre || dir.ubigeo.departamento}
                </Text>
              )}
              {dir.telefono && (
                <Text style={[styles.cardPhone, { color: theme.textMuted }]}>
                  <FontAwesome name="phone" size={12} color={theme.textMuted} /> {dir.telefono}
                </Text>
              )}
              <View style={styles.cardActions}>
                {!dir.predeterminada && (
                  <TouchableOpacity style={[styles.actionBtn, { borderColor: Colors.primary }]} onPress={() => handleSetDefault(dir)}>
                    <FontAwesome name="star-o" size={14} color={Colors.primary} />
                    <Text style={[styles.actionBtnText, { color: Colors.primary }]}>Principal</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity style={[styles.actionBtn, { borderColor: theme.border }]} onPress={() => openEdit(dir)}>
                  <FontAwesome name="pencil" size={14} color={theme.text} />
                  <Text style={[styles.actionBtnText, { color: theme.text }]}>Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionBtn, { borderColor: Colors.danger }]} onPress={() => handleDelete(dir)}>
                  <FontAwesome name="trash-o" size={14} color={Colors.danger} />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      {/* Modal crear/editar */}
      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: theme.background }]}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => { setModalVisible(false); resetForm(); }}>
              <FontAwesome name="times" size={22} color={theme.text} />
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              {editingId ? 'Editar Direccion' : 'Nueva Direccion'}
            </Text>
            <View style={{ width: 22 }} />
          </View>

          <ScrollView contentContainerStyle={styles.modalContent}>
            <Text style={[styles.label, { color: theme.text }]}>Nombre del destinatario *</Text>
            <TextInput style={inputStyle} value={nombre} onChangeText={setNombre} placeholder="A nombre de quien?" placeholderTextColor={theme.textMuted} />

            <Text style={[styles.label, { color: theme.text }]}>Departamento *</Text>
            <View style={[styles.pickerWrap, { borderColor: theme.border, backgroundColor: theme.background }]}>
              <Picker selectedValue={depId} onValueChange={onDepChange} style={{ color: theme.text }}>
                <Picker.Item label="Seleccionar departamento" value="" />
                {departamentos.map((d) => (
                  <Picker.Item key={d.id} label={d.nombre} value={d.id} />
                ))}
              </Picker>
            </View>

            <Text style={[styles.label, { color: theme.text }]}>Provincia *</Text>
            <View style={[styles.pickerWrap, { borderColor: theme.border, backgroundColor: theme.background }]}>
              {loadingProv ? (
                <ActivityIndicator style={{ padding: 16 }} color={Colors.primary} />
              ) : (
                <Picker selectedValue={provId} onValueChange={onProvChange} enabled={provincias.length > 0} style={{ color: theme.text }}>
                  <Picker.Item label={provincias.length > 0 ? 'Seleccionar provincia' : 'Selecciona departamento primero'} value="" />
                  {provincias.map((p) => (
                    <Picker.Item key={p.id} label={p.nombre} value={p.id} />
                  ))}
                </Picker>
              )}
            </View>

            <Text style={[styles.label, { color: theme.text }]}>Distrito *</Text>
            <View style={[styles.pickerWrap, { borderColor: theme.border, backgroundColor: theme.background }]}>
              {loadingDist ? (
                <ActivityIndicator style={{ padding: 16 }} color={Colors.primary} />
              ) : (
                <Picker selectedValue={distId} onValueChange={onDistChange} enabled={distritos.length > 0} style={{ color: theme.text }}>
                  <Picker.Item label={distritos.length > 0 ? 'Seleccionar distrito' : 'Selecciona provincia primero'} value="" />
                  {distritos.map((d) => (
                    <Picker.Item key={d.id} label={d.nombre} value={d.id} />
                  ))}
                </Picker>
              )}
            </View>

            <Text style={[styles.label, { color: theme.text }]}>Direccion completa *</Text>
            <TextInput
              style={[...inputStyle, { minHeight: 80, textAlignVertical: 'top' }]}
              value={direccionCompleta}
              onChangeText={setDireccionCompleta}
              placeholder="Av/Jr/Calle, numero, manzana, lote, referencias..."
              placeholderTextColor={theme.textMuted}
              multiline
              numberOfLines={3}
            />

            <Text style={[styles.label, { color: theme.text }]}>Telefono (opcional)</Text>
            <TextInput style={inputStyle} value={telefono} onChangeText={setTelefono} placeholder="999 999 999" keyboardType="phone-pad" maxLength={9} placeholderTextColor={theme.textMuted} />

            <View style={styles.switchRow}>
              <Text style={[styles.switchLabel, { color: theme.text }]}>Direccion principal</Text>
              <Switch
                value={predeterminada}
                onValueChange={setPredeterminada}
                trackColor={{ false: theme.border, true: Colors.primary + '80' }}
                thumbColor={predeterminada ? Colors.primary : '#f4f3f4'}
              />
            </View>

            <TouchableOpacity
              style={[styles.saveBtn, saving && { opacity: 0.5 }]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <>
                  <FontAwesome name="check" size={16} color="#FFF" />
                  <Text style={styles.saveBtnText}>{editingId ? 'Actualizar' : 'Guardar'}</Text>
                </>
              )}
            </TouchableOpacity>

            <View style={{ height: 40 }} />
          </ScrollView>
        </SafeAreaView>
      </Modal>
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
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 30 },
  emptyText: { fontSize: 15, textAlign: 'center' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 8,
  },
  addBtnText: { color: '#FFF', fontWeight: '600', fontSize: 14 },
  list: { padding: 16, gap: 12 },

  // Card
  card: {
    borderRadius: 14,
    padding: 16,
    borderWidth: 1.5,
  },
  defaultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  defaultBadgeText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  cardName: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  cardAddress: { fontSize: 14, marginBottom: 4 },
  cardUbigeo: { fontSize: 12, marginBottom: 4 },
  cardPhone: { fontSize: 12, marginBottom: 8 },
  cardActions: { flexDirection: 'row', gap: 8, marginTop: 4 },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  actionBtnText: { fontSize: 12, fontWeight: '500' },

  // Modal
  modalContainer: { flex: 1 },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  modalTitle: { fontSize: 18, fontWeight: '700' },
  modalContent: { padding: 16, gap: 4 },
  label: { fontSize: 13, fontWeight: '600', marginTop: 10, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  pickerWrap: {
    borderWidth: 1,
    borderRadius: 10,
    overflow: 'hidden',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingVertical: 8,
  },
  switchLabel: { fontSize: 14, fontWeight: '500' },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 20,
  },
  saveBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});
