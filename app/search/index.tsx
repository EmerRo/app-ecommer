import React, { useState } from 'react';
import { View, FlatList, StyleSheet, ActivityIndicator, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { FontAwesome } from '@expo/vector-icons';

import { useTheme } from '@/hooks/useThemeColor';
import Colors from '@/constants/Colors';
import { productsService } from '@/services/products.service';
import ProductCard from '@/components/ui/ProductCard';
import SearchBar from '@/components/ui/SearchBar';

export default function SearchScreen() {
  const params = useLocalSearchParams<{ q?: string; categoria_id?: string; marca_id?: string; nombre?: string; orden?: string }>();
  const theme = useTheme();
  const [search, setSearch] = useState(params.q || '');

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['search', search, params.categoria_id, params.marca_id, params.orden],
    queryFn: () =>
      productsService.getProductosPublicos({
        buscar: search || undefined,
        categoria_id: params.categoria_id ? Number(params.categoria_id) : undefined,
        marca_id: params.marca_id ? Number(params.marca_id) : undefined,
        orden: params.orden,
      }),
  });

  const raw = data?.data || data;
  const products = Array.isArray(raw) ? raw : (raw?.productos || []);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <FontAwesome name="arrow-left" size={20} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
          {params.nombre || 'Buscar'}
        </Text>
      </View>

      <SearchBar
        value={search}
        onChangeText={setSearch}
        onSubmit={() => refetch()}
      />

      {isLoading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
      ) : products.length === 0 ? (
        <View style={styles.empty}>
          <FontAwesome name="search" size={48} color={theme.textMuted} />
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            Sin resultados para "{search}"
          </Text>
        </View>
      ) : (
        <FlatList
          data={products}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          keyExtractor={(item: any) => String(item.id)}
          renderItem={({ item }) => <ProductCard product={item} />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, gap: 12 },
  backBtn: { padding: 4 },
  title: { fontSize: 18, fontWeight: '700', flex: 1 },
  list: { paddingHorizontal: 16, paddingTop: 8 },
  row: { justifyContent: 'space-between' },
  loader: { flex: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyText: { fontSize: 15 },
});
