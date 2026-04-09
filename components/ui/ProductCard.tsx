import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';
import Colors from '@/constants/Colors';
import { useTheme } from '@/hooks/useThemeColor';
import { Producto } from '@/services/products.service';
import { useCartStore } from '@/stores/cart.store';
import { API_BASE_URL } from '@/services/api';

const CARD_WIDTH = (Dimensions.get('window').width - 48) / 2;

interface ProductCardProps {
  product: Producto;
  onFavorite?: (id: number) => void;
  isFavorite?: boolean;
}

export default function ProductCard({ product, onFavorite, isFavorite }: ProductCardProps) {
  const theme = useTheme();
  const addItem = useCartStore((s) => s.addItem);

  const imageUri = product.imagen_url
    ? product.imagen_url.startsWith('http')
      ? product.imagen_url
      : `${API_BASE_URL.replace('/api', '')}/storage/${product.imagen_url}`
    : undefined;

  const discount = product.precio_anterior
    ? Math.round(((product.precio_anterior - product.precio_venta) / product.precio_anterior) * 100)
    : 0;

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: theme.surface }]}
      activeOpacity={0.9}
      onPress={() => router.push(`/product/${product.id}`)}
    >
      {/* Imagen */}
      <View style={styles.imageContainer}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={[styles.image, styles.placeholder]}>
            <FontAwesome name="image" size={32} color={theme.textMuted} />
          </View>
        )}

        {/* Badge descuento */}
        {discount > 0 && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>-{discount}%</Text>
          </View>
        )}

        {/* Boton favorito */}
        {onFavorite && (
          <TouchableOpacity
            style={styles.favoriteBtn}
            onPress={() => onFavorite(product.id)}
          >
            <FontAwesome
              name={isFavorite ? 'heart' : 'heart-o'}
              size={18}
              color={isFavorite ? Colors.accent : theme.textMuted}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Info */}
      <View style={styles.info}>
        {product.marca_nombre && (
          <Text style={[styles.brand, { color: theme.textMuted }]} numberOfLines={1}>
            {product.marca_nombre}
          </Text>
        )}
        <Text style={[styles.name, { color: theme.text }]} numberOfLines={2}>
          {product.nombre}
        </Text>

        <View style={styles.priceRow}>
          <Text style={styles.price}>S/ {product.precio_venta.toFixed(2)}</Text>
          {product.precio_anterior && product.precio_anterior > product.precio_venta && (
            <Text style={[styles.oldPrice, { color: theme.textMuted }]}>
              S/ {product.precio_anterior.toFixed(2)}
            </Text>
          )}
        </View>

        {/* Stock */}
        {product.stock <= 5 && product.stock > 0 && (
          <Text style={styles.lowStock}>Quedan {product.stock} und.</Text>
        )}

        {/* Boton agregar */}
        <TouchableOpacity
          style={[styles.addBtn, product.stock === 0 && styles.addBtnDisabled]}
          onPress={() => product.stock > 0 && addItem(product.id)}
          disabled={product.stock === 0}
        >
          <FontAwesome name="shopping-cart" size={14} color="#FFF" />
          <Text style={styles.addBtnText}>
            {product.stock === 0 ? 'Agotado' : 'Agregar'}
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    marginBottom: 16,
  },
  imageContainer: { position: 'relative' },
  image: { width: '100%', height: CARD_WIDTH * 0.9, borderTopLeftRadius: 16, borderTopRightRadius: 16 },
  placeholder: {
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: Colors.danger,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  discountText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  favoriteBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 20,
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { padding: 10 },
  brand: { fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 },
  name: { fontSize: 13, fontWeight: '600', marginTop: 2, lineHeight: 18 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  price: { fontSize: 16, fontWeight: '700', color: Colors.primary },
  oldPrice: { fontSize: 12, textDecorationLine: 'line-through' },
  lowStock: { fontSize: 11, color: Colors.warning, fontWeight: '600', marginTop: 4 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    borderRadius: 10,
    paddingVertical: 8,
    gap: 6,
    marginTop: 8,
  },
  addBtnDisabled: { backgroundColor: '#CCC' },
  addBtnText: { color: '#FFF', fontSize: 13, fontWeight: '600' },
});
