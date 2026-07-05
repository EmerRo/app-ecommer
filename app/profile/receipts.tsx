import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';

import { useTheme } from '@/hooks/useThemeColor';
import Colors from '@/constants/Colors';
import api from '@/services/api';

export default function ReceiptsScreen() {
  const theme = useTheme();

  const { data, isLoading } = useQuery({
    queryKey: ['my-receipts'],
    queryFn: async () => {
      const res = await api.get('/cliente/mis-comprobantes');
      return res.data;
    },
  });

  const receipts = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <FontAwesome name="arrow-left" size={20} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]}>Mis Comprobantes</Text>
        <View style={{ width: 20 }} />
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
      ) : receipts.length === 0 ? (
        <View style={styles.empty}>
          <FontAwesome name="file-text-o" size={48} color={theme.textMuted} />
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            No tienes comprobantes
          </Text>
        </View>
      ) : (
        <FlatList
          data={receipts}
          keyExtractor={(item: any) => String(item.id)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity style={[styles.receiptCard, { backgroundColor: theme.surface }]}>
              <View style={[styles.receiptIcon, { backgroundColor: Colors.secondary + '15' }]}>
                <FontAwesome name="file-text-o" size={20} color={Colors.secondary} />
              </View>
              <View style={styles.receiptInfo}>
                <Text style={[styles.receiptNumber, { color: theme.text }]}>
                  {item.numero_completo || item.serie_numero || `#${item.id}`}
                </Text>
                <Text style={[styles.receiptDate, { color: theme.textSecondary }]}>
                  {item.fecha ? new Date(item.fecha).toLocaleDateString('es-PE') : ''}
                </Text>
                <Text style={[styles.receiptAmount, { color: Colors.primary }]}>
                  S/ {Number(item.total || 0).toFixed(2)}
                </Text>
              </View>
              <FontAwesome name="chevron-right" size={14} color={theme.textMuted} />
            </TouchableOpacity>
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
  receiptCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    padding: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    gap: 12,
  },
  receiptIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  receiptInfo: { flex: 1 },
  receiptNumber: { fontSize: 14, fontWeight: '700' },
  receiptDate: { fontSize: 12, marginTop: 2 },
  receiptAmount: { fontSize: 15, fontWeight: '700', marginTop: 4 },
});
