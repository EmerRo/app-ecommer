import React, { useState } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Text,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { FontAwesome } from '@expo/vector-icons';

import { useTheme } from '@/hooks/useThemeColor';
import Colors from '@/constants/Colors';
import { productsService, ProductosParams } from '@/services/products.service';
import ProductCard from '@/components/ui/ProductCard';
import SearchBar from '@/components/ui/SearchBar';

export default function ShopScreen() {
  const theme = useTheme();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>();
  const [page, setPage] = useState(1);

  const params: ProductosParams = {
    page,
    per_page: 20,
    categoria_id: selectedCategory,
    buscar: search || undefined,
  };

  const products = useQuery({
    queryKey: ['products', params],
    queryFn: () => productsService.getProductosPublicos(params),
  });

  const categories = useQuery({
    queryKey: ['categories'],
    queryFn: productsService.getCategorias,
  });

  const productList = products.data?.data || products.data || [];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.surface }]}>
        <Text style={[styles.title, { color: theme.text }]}>Tienda</Text>
      </View>

      <SearchBar
        value={search}
        onChangeText={(text) => { setSearch(text); setPage(1); }}
        onSubmit={() => products.refetch()}
      />

      {/* Filtro categorias */}
      <FlatList
        data={[{ id: undefined, nombre: 'Todos' }, ...(categories.data || [])]}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterList}
        keyExtractor={(item: any) => String(item.id ?? 'all')}
        renderItem={({ item }: { item: any }) => (
          <TouchableOpacity
            style={[
              styles.filterChip,
              {
                backgroundColor: selectedCategory === item.id
                  ? Colors.primary
                  : theme.surface,
                borderColor: selectedCategory === item.id ? Colors.primary : theme.border,
              },
            ]}
            onPress={() => { setSelectedCategory(item.id); setPage(1); }}
          >
            <Text
              style={[
                styles.filterText,
                { color: selectedCategory === item.id ? '#FFF' : theme.text },
              ]}
            >
              {item.nombre}
            </Text>
          </TouchableOpacity>
        )}
      />

      {/* Productos */}
      {products.isLoading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
      ) : productList.length === 0 ? (
        <View style={styles.empty}>
          <FontAwesome name="search" size={48} color={theme.textMuted} />
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            No se encontraron productos
          </Text>
        </View>
      ) : (
        <FlatList
          data={productList}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.productList}
          keyExtractor={(item: any) => String(item.id)}
          renderItem={({ item }) => <ProductCard product={item} />}
          refreshControl={
            <RefreshControl
              refreshing={products.isRefetching}
              onRefresh={() => products.refetch()}
              tintColor={Colors.primary}
            />
          }
          onEndReached={() => {
            if (products.data?.last_page > page) setPage((p) => p + 1);
          }}
          onEndReachedThreshold={0.3}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingVertical: 12 },
  title: { fontSize: 22, fontWeight: '800' },
  filterList: { paddingHorizontal: 12, paddingVertical: 8, gap: 8 },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterText: { fontSize: 13, fontWeight: '600' },
  productList: { paddingHorizontal: 16, paddingTop: 8 },
  row: { justifyContent: 'space-between' },
  loader: { flex: 1, justifyContent: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyText: { fontSize: 15 },
});
