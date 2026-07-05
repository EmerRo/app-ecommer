import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';
import Colors from '@/constants/Colors';
import { useTheme } from '@/hooks/useThemeColor';
import { Producto } from '@/services/products.service';
import { API_BASE_URL } from '@/services/api';

const CARD_WIDTH = (Dimensions.get('window').width - 48) / 2;

interface ProductCardProps {
  product: Producto;
  onFavorite?: (id: number) => void;
  isFavorite?: boolean;
}

export default function ProductCard({ product, onFavorite, isFavorite }: ProductCardProps) {
  const theme = useTheme();

  const rawImage = product.imagen_url || (product as any).imagen_principal || (product as any).imagen;
  const imageUri = rawImage && !rawImage.includes('placeholder')
    ? rawImage.startsWith('http')
      ? rawImage
      : `${API_BASE_URL.replace('/api', '')}/storage/${rawImage}`
    : undefined;

  const precioVenta = Number((product as any).precio ?? product.precio_venta ?? 0) || 0;
  const precioAnterior = Number((product as any).precio_anterior ?? product.precio_anterior ?? 0) || 0;
  const precioOferta = Number((product as any).precio_oferta ?? 0) || 0;
  const descuentoPct = Number((product as any).discount_percentage ?? (product as any).descuento_porcentaje ?? 0) || 0;
  const finalPrice = precioOferta > 0 ? precioOferta : precioVenta;
  const discount = descuentoPct > 0
    ? descuentoPct
    : precioAnterior > finalPrice
    ? Math.round(((precioAnterior - finalPrice) / precioAnterior) * 100)
    : 0;

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: theme.surface }]}
      activeOpacity={0.85}
      onPress={() => router.push(`/product/${product.id}`)}
    >
      {/* Imagen */}
      <View style={styles.imageContainer}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={[styles.image, styles.placeholder]}>
            <FontAwesome name="image" size={28} color={theme.textMuted} />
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
            onPress={(e) => {
              e.stopPropagation?.();
              onFavorite(product.id);
            }}
          >
            <FontAwesome
              name={isFavorite ? 'heart' : 'heart-o'}
              size={16}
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
          <Text style={styles.price}>S/ {finalPrice.toFixed(2)}</Text>
          {discount > 0 && precioVenta > finalPrice && (
            <Text style={[styles.oldPrice, { color: theme.textMuted }]}>
              S/ {precioVenta.toFixed(2)}
            </Text>
          )}
        </View>

        {product.stock !== undefined && product.stock <= 5 && product.stock > 0 && (
          <Text style={styles.lowStock}>Quedan {product.stock} und.</Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    borderRadius: 14,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    marginBottom: 14,
  },
  imageContainer: { position: 'relative' },
  image: { width: '100%', height: CARD_WIDTH * 0.85 },
  placeholder: {
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: Colors.danger,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  discountText: { color: '#FFF', fontSize: 10, fontWeight: '700' },
  favoriteBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 16,
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { padding: 10 },
  brand: { fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  name: { fontSize: 12, fontWeight: '600', marginTop: 2, lineHeight: 16 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 },
  price: { fontSize: 15, fontWeight: '700', color: Colors.primary },
  oldPrice: { fontSize: 11, textDecorationLine: 'line-through' },
  lowStock: { fontSize: 10, color: Colors.warning, fontWeight: '600', marginTop: 3 },
});
