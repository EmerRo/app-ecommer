import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';

import { useTheme } from '@/hooks/useThemeColor';
import Colors from '@/constants/Colors';
import { ordersService } from '@/services/orders.service';

const STATUS_COLORS: Record<string, string> = {
  pendiente: Colors.warning,
  procesando: Colors.primary,
  enviado: '#0984E3',
  entregado: Colors.success,
  cancelado: Colors.danger,
};

export default function OrdersScreen() {
  const theme = useTheme();
  const { data, isLoading } = useQuery({
    queryKey: ['my-orders'],
    queryFn: ordersService.getMisPedidos,
  });

  const orders = data?.data || data || [];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <FontAwesome name="arrow-left" size={20} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]}>Mis Pedidos</Text>
        <View style={{ width: 20 }} />
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
      ) : orders.length === 0 ? (
        <View style={styles.empty}>
          <FontAwesome name="shopping-bag" size={48} color={theme.textMuted} />
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            Aun no tienes pedidos
          </Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item: any) => String(item.id)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const statusColor = STATUS_COLORS[item.estado?.toLowerCase()] || theme.textMuted;
            return (
              <TouchableOpacity
                style={[styles.orderCard, { backgroundColor: theme.surface }]}
                onPress={() => router.push(`/profile/orders/${item.id}` as any)}
              >
                <View style={styles.orderHeader}>
                  <Text style={[styles.orderCode, { color: theme.text }]}>#{item.codigo}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
                    <Text style={[styles.statusText, { color: statusColor }]}>{item.estado}</Text>
                  </View>
                </View>
                <Text style={[styles.orderDate, { color: theme.textSecondary }]}>
                  {new Date(item.fecha).toLocaleDateString('es-PE')}
                </Text>
                <View style={styles.orderFooter}>
                  <Text style={[styles.orderItems, { color: theme.textMuted }]}>
                    {item.items?.length || 0} productos
                  </Text>
                  <Text style={styles.orderTotal}>S/ {Number(item.total).toFixed(2)}</Text>
                </View>
              </TouchableOpacity>
            );
          }}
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
  orderCard: {
    borderRadius: 14,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderCode: { fontSize: 16, fontWeight: '700' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  orderDate: { fontSize: 12, marginTop: 4 },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 0.5,
    borderTopColor: '#EEE',
  },
  orderItems: { fontSize: 13 },
  orderTotal: { fontSize: 18, fontWeight: '700', color: Colors.primary },
});
