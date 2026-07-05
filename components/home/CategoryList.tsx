import React from 'react';
import { View, Text, Image, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';
import Colors from '@/constants/Colors';
import { useTheme } from '@/hooks/useThemeColor';
import { Categoria } from '@/services/products.service';
import { API_BASE_URL } from '@/services/api';

const CATEGORY_COLORS = [
  '#6C5CE7', '#00CEC9', '#FD79A8', '#FDCB6E',
  '#00B894', '#E17055', '#0984E3', '#D63031',
];

interface CategoryListProps {
  categories: Categoria[];
}

export default function CategoryList({ categories }: CategoryListProps) {
  const theme = useTheme();

  const getImageUri = (url?: string) => {
    if (!url) return undefined;
    if (url.startsWith('http')) return url;
    return `${API_BASE_URL.replace('/api', '')}/storage/${url}`;
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.text }]}>Categorias</Text>
      <FlatList
        data={categories.slice(0, 8)}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item, index }) => {
          const imgUrl = getImageUri(item.imagen_url || (item as any).imagen);
          return (
            <TouchableOpacity
              style={styles.item}
              onPress={() => router.push(`/search?categoria_id=${item.id}&nombre=${item.nombre}`)}
            >
              {imgUrl ? (
                <Image source={{ uri: imgUrl }} style={styles.imageCircle} resizeMode="cover" />
              ) : (
                <View style={[styles.iconCircle, { backgroundColor: CATEGORY_COLORS[index % CATEGORY_COLORS.length] + '20' }]}>
                  <FontAwesome
                    name="th-large"
                    size={22}
                    color={CATEGORY_COLORS[index % CATEGORY_COLORS.length]}
                  />
                </View>
              )}
              <Text style={[styles.name, { color: theme.text }]} numberOfLines={2}>
                {item.nombre}
              </Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginVertical: 12 },
  title: { fontSize: 18, fontWeight: '700', marginBottom: 12, paddingHorizontal: 16 },
  list: { paddingHorizontal: 12 },
  item: { alignItems: 'center', width: 80, marginHorizontal: 4 },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  imageCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginBottom: 6,
    backgroundColor: '#F5F5F5',
  },
  name: { fontSize: 11, textAlign: 'center', fontWeight: '500' },
});
