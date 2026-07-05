import React from 'react';
import { View, Text, Image, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/hooks/useThemeColor';
import { API_BASE_URL } from '@/services/api';
import { Marca } from '@/services/products.service';

interface BrandListProps {
  brands: Marca[];
}

export default function BrandList({ brands }: BrandListProps) {
  const theme = useTheme();

  const getImageUri = (url?: string) => {
    if (!url) return undefined;
    if (url.startsWith('http')) return url;
    return `${API_BASE_URL.replace('/api', '')}/storage/${url}`;
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.text }]}>Marcas</Text>
      <FlatList
        data={brands.slice(0, 12)}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.brandCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
            onPress={() => router.push(`/search?marca_id=${item.id}&nombre=${item.nombre}` as any)}
          >
            {item.logo_url || (item as any).imagen_url || (item as any).imagen ? (
              <Image
                source={{ uri: getImageUri(item.logo_url || (item as any).imagen_url || (item as any).imagen) }}
                style={styles.brandImage}
                resizeMode="contain"
              />
            ) : (
              <View style={[styles.brandImage, styles.brandPlaceholder]}>
                <Text style={[styles.brandInitial, { color: theme.textMuted }]}>
                  {item.nombre?.charAt(0)?.toUpperCase()}
                </Text>
              </View>
            )}
            <Text style={[styles.brandName, { color: theme.textSecondary }]} numberOfLines={1}>
              {item.nombre}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginVertical: 8 },
  title: { fontSize: 18, fontWeight: '700', marginBottom: 12, paddingHorizontal: 16 },
  list: { paddingHorizontal: 12, gap: 10 },
  brandCard: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 90,
    height: 90,
    borderRadius: 14,
    borderWidth: 1,
    padding: 8,
  },
  brandImage: { width: 50, height: 40 },
  brandPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  brandInitial: { fontSize: 20, fontWeight: '700' },
  brandName: { fontSize: 10, marginTop: 4, textAlign: 'center', fontWeight: '500' },
});
