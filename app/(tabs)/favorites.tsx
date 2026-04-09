import React from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';

import { useTheme } from '@/hooks/useThemeColor';
import Colors from '@/constants/Colors';
import { favoritesService } from '@/services/favorites.service';
import { useAuthStore } from '@/stores/auth.store';
import ProductCard from '@/components/ui/ProductCard';
import Button from '@/components/ui/Button';

export default function FavoritesScreen() {
  const theme = useTheme();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['favorites'],
    queryFn: favoritesService.getFavoritos,
    enabled: isAuthenticated,
  });

  const removeMutation = useMutation({
    mutationFn: favoritesService.removeFavorito,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['favorites'] }),
  });

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={[styles.empty, { backgroundColor: theme.background }]}>
        <FontAwesome name="heart-o" size={64} color={theme.textMuted} />
        <Text style={[styles.emptyTitle, { color: theme.text }]}>Mis Favoritos</Text>
        <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
          Inicia sesion para ver tus favoritos
        </Text>
        <Button title="Iniciar sesion" onPress={() => router.push('/auth/login')} />
      </SafeAreaView>
    );
  }

  const favorites = data?.data || data || [];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { backgroundColor: theme.surface }]}>
        <Text style={[styles.title, { color: theme.text }]}>Mis Favoritos</Text>
        <Text style={[styles.count, { color: theme.textSecondary }]}>
          {favorites.length} productos
        </Text>
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
      ) : favorites.length === 0 ? (
        <View style={styles.empty}>
          <FontAwesome name="heart-o" size={48} color={theme.textMuted} />
          <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
            Aun no tienes favoritos
          </Text>
        </View>
      ) : (
        <FlatList
          data={favorites}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          keyExtractor={(item: any) => String(item.id)}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              isFavorite
              onFavorite={(id) => removeMutation.mutate(id)}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingVertical: 12 },
  title: { fontSize: 22, fontWeight: '800' },
  count: { fontSize: 13, marginTop: 2 },
  list: { paddingHorizontal: 16, paddingTop: 12 },
  row: { justifyContent: 'space-between' },
  loader: { flex: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 20 },
  emptyTitle: { fontSize: 20, fontWeight: '700' },
  emptySubtitle: { fontSize: 14 },
});
