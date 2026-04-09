import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';

import { useTheme } from '@/hooks/useThemeColor';
import Colors from '@/constants/Colors';
import { profileService } from '@/services/profile.service';
import Button from '@/components/ui/Button';

export default function AddressesScreen() {
  const theme = useTheme();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['addresses'],
    queryFn: profileService.getMisDirecciones,
  });

  const deleteMutation = useMutation({
    mutationFn: profileService.eliminarDireccion,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['addresses'] }),
  });

  const setDefaultMutation = useMutation({
    mutationFn: profileService.establecerPredeterminada,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['addresses'] }),
  });

  const addresses = data || [];

  const handleDelete = (id: number) => {
    Alert.alert('Eliminar', 'Eliminar esta direccion?', [
      { text: 'Cancelar' },
      { text: 'Eliminar', style: 'destructive', onPress: () => deleteMutation.mutate(id) },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <FontAwesome name="arrow-left" size={20} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]}>Mis Direcciones</Text>
        <View style={{ width: 20 }} />
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
      ) : (
        <FlatList
          data={addresses}
          keyExtractor={(item: any) => String(item.id)}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <FontAwesome name="map-marker" size={48} color={theme.textMuted} />
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                No tienes direcciones guardadas
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={[styles.card, { backgroundColor: theme.surface, borderColor: item.es_predeterminada ? Colors.primary : theme.border }]}>
              <View style={styles.cardHeader}>
                <View style={styles.cardTitle}>
                  <FontAwesome name="map-marker" size={16} color={Colors.primary} />
                  <Text style={[styles.addressName, { color: theme.text }]}>{item.nombre}</Text>
                </View>
                {item.es_predeterminada && (
                  <View style={styles.defaultBadge}>
                    <Text style={styles.defaultText}>Principal</Text>
                  </View>
                )}
              </View>
              <Text style={[styles.addressDetail, { color: theme.textSecondary }]}>{item.direccion}</Text>
              {item.referencia && (
                <Text style={[styles.addressRef, { color: theme.textMuted }]}>Ref: {item.referencia}</Text>
              )}
              <View style={styles.cardActions}>
                {!item.es_predeterminada && (
                  <TouchableOpacity onPress={() => setDefaultMutation.mutate(item.id)}>
                    <Text style={styles.actionText}>Usar como principal</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity onPress={() => handleDelete(item.id)}>
                  <FontAwesome name="trash-o" size={16} color={Colors.danger} />
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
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
  list: { padding: 16, gap: 12 },
  loader: { flex: 1 },
  empty: { alignItems: 'center', justifyContent: 'center', paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 15 },
  card: {
    borderRadius: 14,
    padding: 16,
    borderWidth: 1.5,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  addressName: { fontSize: 15, fontWeight: '700' },
  defaultBadge: {
    backgroundColor: Colors.primary + '20',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  defaultText: { color: Colors.primary, fontSize: 11, fontWeight: '600' },
  addressDetail: { fontSize: 13, marginTop: 8 },
  addressRef: { fontSize: 12, marginTop: 4 },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 0.5,
    borderTopColor: '#EEE',
  },
  actionText: { color: Colors.primary, fontSize: 13, fontWeight: '600' },
});
