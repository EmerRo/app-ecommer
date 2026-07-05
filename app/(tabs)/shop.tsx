import React, { useState, useEffect } from 'react';
import {
  View,
  FlatList,
  ScrollView,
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
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>();
  const [page, setPage] = useState(1);

  // Debounce: busca 500ms despues de que el usuario deja de escribir
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  const params: ProductosParams = {
    page,
    per_page: 20,
    categoria_id: selectedCategory,
    buscar: debouncedSearch || undefined,
  };

  const products = useQuery({
    queryKey: ['products', params],
    queryFn: () => productsService.getProductosPublicos(params),
  });

  const categories = useQuery({
    queryKey: ['categories'],
    queryFn: productsService.getCategorias,
  });

  const rawProducts = products.data;
  const productList = Array.isArray(rawProducts)
    ? rawProducts
    : Array.isArray(rawProducts?.productos)
    ? rawProducts.productos
    : Array.isArray(rawProducts?.data)
    ? rawProducts.data
    : [];

  const categoryList = Array.isArray(categories.data)
    ? categories.data
    : Array.isArray(categories.data?.data)
    ? categories.data.data
    : [];

  const ListHeader = () => (
    <View>
      {/* Filtro categorias */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterList}>
        {[{ id: 0, nombre: 'Todos' }, ...categoryList].map((item: any) => {
          const isSelected = selectedCategory === (item.id === 0 ? undefined : item.id);
          return (
            <TouchableOpacity
              key={`cat-${item.id}`}
              style={[
                styles.filterChip,
                {
                  backgroundColor: isSelected ? Colors.primary : theme.surface,
                  borderColor: isSelected ? Colors.primary : theme.border,
                },
              ]}
              onPress={() => { setSelectedCategory(item.id === 0 ? undefined : item.id); setPage(1); }}
            >
              <Text
                numberOfLines={1}
                style={[styles.filterText, { color: isSelected ? '#FFF' : theme.text }]}
              >
                {item.nombre}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header fijo */}
      <View style={[styles.header, { backgroundColor: theme.surface }]}>
        <Text style={[styles.title, { color: theme.text }]}>Explorar</Text>
      </View>

      <SearchBar
        value={search}
        onChangeText={(text) => { setSearch(text); setPage(1); }}
        onSubmit={() => products.refetch()}
      />

      {/* Productos con header integrado */}
      {products.isLoading ? (
        <View style={styles.loaderContainer}>
          <ListHeader />
          <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
        </View>
      ) : productList.length === 0 ? (
        <View style={{ flex: 1 }}>
          <ListHeader />
          <View style={styles.empty}>
            <FontAwesome name="search" size={48} color={theme.textMuted} />
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No se encontraron productos
            </Text>
          </View>
        </View>
      ) : (
        <FlatList
          data={productList}
          numColumns={2}
          ListHeaderComponent={ListHeader}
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
            const pagination = rawProducts?.pagination;
            if (pagination && pagination.current_page < pagination.last_page) {
              setPage((p) => p + 1);
            }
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
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterText: { fontSize: 12, fontWeight: '600' },
  productList: { paddingHorizontal: 16 },
  row: { justifyContent: 'space-between' },
  loaderContainer: { flex: 1 },
  loader: { flex: 1, justifyContent: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyText: { fontSize: 15 },
});
