import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';

import { useTheme } from '@/hooks/useThemeColor';
import Colors from '@/constants/Colors';
import api from '@/services/api';

export default function CouponsScreen() {
  const theme = useTheme();

  const { data, isLoading } = useQuery({
    queryKey: ['my-coupons'],
    queryFn: async () => {
      const res = await api.get('/cupones/disponibles');
      return res.data;
    },
  });

  const coupons = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <FontAwesome name="arrow-left" size={20} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]}>Mis Cupones</Text>
        <View style={{ width: 20 }} />
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
      ) : coupons.length === 0 ? (
        <View style={styles.empty}>
          <FontAwesome name="ticket" size={48} color={theme.textMuted} />
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            No tienes cupones disponibles
          </Text>
        </View>
      ) : (
        <FlatList
          data={coupons}
          keyExtractor={(item: any) => String(item.id)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={[styles.couponCard, { backgroundColor: theme.surface }]}>
              <View style={[styles.couponLeft, { backgroundColor: Colors.primary }]}>
                <FontAwesome name="ticket" size={24} color="#FFF" />
                <Text style={styles.couponDiscount}>
                  {item.tipo === 'porcentaje' ? `${item.valor}%` : `S/${item.valor}`}
                </Text>
              </View>
              <View style={styles.couponRight}>
                <Text style={[styles.couponCode, { color: theme.text }]}>{item.codigo}</Text>
                <Text style={[styles.couponDesc, { color: theme.textSecondary }]}>
                  {item.descripcion || 'Descuento en tu compra'}
                </Text>
                {item.fecha_fin && (
                  <Text style={[styles.couponExpiry, { color: theme.textMuted }]}>
                    Vence: {new Date(item.fecha_fin).toLocaleDateString('es-PE')}
                  </Text>
                )}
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
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyText: { fontSize: 15 },
  couponCard: {
    flexDirection: 'row',
    borderRadius: 14,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  couponLeft: {
    width: 80,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    gap: 4,
  },
  couponDiscount: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  couponRight: { flex: 1, padding: 14 },
  couponCode: { fontSize: 16, fontWeight: '700', letterSpacing: 1 },
  couponDesc: { fontSize: 13, marginTop: 4 },
  couponExpiry: { fontSize: 11, marginTop: 6 },
});
