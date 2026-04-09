import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  FlatList,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { FontAwesome } from '@expo/vector-icons';

import { useTheme } from '@/hooks/useThemeColor';
import Colors from '@/constants/Colors';
import { productsService } from '@/services/products.service';
import { useCartStore } from '@/stores/cart.store';
import { useAuthStore } from '@/stores/auth.store';
import { API_BASE_URL } from '@/services/api';
import Button from '@/components/ui/Button';

const { width } = Dimensions.get('window');

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const addItem = useCartStore((s) => s.addItem);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: () => productsService.getProductoDetalle(Number(id)),
  });

  const getImageUri = (url?: string) => {
    if (!url) return undefined;
    return url.startsWith('http') ? url : `${API_BASE_URL.replace('/api', '')}/storage/${url}`;
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      Alert.alert('Iniciar sesion', 'Necesitas iniciar sesion para agregar al carrito', [
        { text: 'Cancelar' },
        { text: 'Iniciar sesion', onPress: () => router.push('/auth/login') },
      ]);
      return;
    }
    try {
      await addItem(Number(id), quantity);
      Alert.alert('Agregado', 'Producto agregado al carrito');
    } catch {
      Alert.alert('Error', 'No se pudo agregar al carrito');
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.loader, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const p = product?.data || product;
  if (!p) return null;

  const images = p.imagenes?.length ? p.imagenes : p.imagen_url ? [p.imagen_url] : [];
  const discount = p.precio_anterior
    ? Math.round(((p.precio_anterior - p.precio_venta) / p.precio_anterior) * 100)
    : 0;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={[styles.topBtn, { backgroundColor: theme.surface }]} onPress={() => router.back()}>
          <FontAwesome name="arrow-left" size={18} color={theme.text} />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.topBtn, { backgroundColor: theme.surface }]} onPress={() => router.push('/cart/index')}>
          <FontAwesome name="shopping-cart" size={18} color={theme.text} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Image Gallery */}
        {images.length > 0 && (
          <View>
            <FlatList
              data={images}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              keyExtractor={(_, i) => String(i)}
              onScroll={(e) => {
                const index = Math.round(e.nativeEvent.contentOffset.x / width);
                setActiveImageIndex(index);
              }}
              renderItem={({ item }) => (
                <Image source={{ uri: getImageUri(item) }} style={styles.productImage} resizeMode="cover" />
              )}
            />
            {images.length > 1 && (
              <View style={styles.imageDots}>
                {images.map((_: any, i: number) => (
                  <View key={i} style={[styles.dot, i === activeImageIndex && styles.dotActive]} />
                ))}
              </View>
            )}
          </View>
        )}

        <View style={[styles.infoSection, { backgroundColor: theme.surface }]}>
          {/* Marca y categoria */}
          {p.marca_nombre && (
            <Text style={[styles.brand, { color: Colors.primary }]}>{p.marca_nombre}</Text>
          )}

          <Text style={[styles.productName, { color: theme.text }]}>{p.nombre}</Text>

          {/* Precio */}
          <View style={styles.priceRow}>
            <Text style={styles.price}>S/ {p.precio_venta?.toFixed(2)}</Text>
            {p.precio_anterior && p.precio_anterior > p.precio_venta && (
              <>
                <Text style={[styles.oldPrice, { color: theme.textMuted }]}>
                  S/ {p.precio_anterior.toFixed(2)}
                </Text>
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>-{discount}%</Text>
                </View>
              </>
            )}
          </View>

          {/* Stock */}
          <View style={styles.stockRow}>
            <FontAwesome
              name={p.stock > 0 ? 'check-circle' : 'times-circle'}
              size={16}
              color={p.stock > 0 ? Colors.success : Colors.danger}
            />
            <Text style={{ color: p.stock > 0 ? Colors.success : Colors.danger, fontWeight: '600', fontSize: 13 }}>
              {p.stock > 0 ? `${p.stock} en stock` : 'Agotado'}
            </Text>
          </View>

          {/* Categoria */}
          {p.categoria_nombre && (
            <View style={styles.categoryChip}>
              <FontAwesome name="tag" size={12} color={Colors.primary} />
              <Text style={styles.categoryText}>{p.categoria_nombre}</Text>
            </View>
          )}

          {/* Cantidad */}
          {p.stock > 0 && (
            <View style={styles.quantitySection}>
              <Text style={[styles.quantityLabel, { color: theme.text }]}>Cantidad</Text>
              <View style={styles.quantityRow}>
                <TouchableOpacity
                  style={[styles.qtyBtn, { borderColor: theme.border }]}
                  onPress={() => quantity > 1 && setQuantity(quantity - 1)}
                >
                  <FontAwesome name="minus" size={14} color={theme.text} />
                </TouchableOpacity>
                <Text style={[styles.qtyText, { color: theme.text }]}>{quantity}</Text>
                <TouchableOpacity
                  style={[styles.qtyBtn, { borderColor: theme.border }]}
                  onPress={() => quantity < p.stock && setQuantity(quantity + 1)}
                >
                  <FontAwesome name="plus" size={14} color={theme.text} />
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Descripcion */}
          {p.descripcion && (
            <View style={styles.descriptionSection}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Descripcion</Text>
              <Text style={[styles.description, { color: theme.textSecondary }]}>
                {p.descripcion}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Footer */}
      {p.stock > 0 && (
        <View style={[styles.footer, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
          <View style={styles.footerPrice}>
            <Text style={[styles.footerLabel, { color: theme.textSecondary }]}>Total</Text>
            <Text style={styles.footerTotal}>S/ {(p.precio_venta * quantity).toFixed(2)}</Text>
          </View>
          <Button
            title="Agregar al carrito"
            onPress={handleAddToCart}
            icon={<FontAwesome name="shopping-cart" size={16} color="#FFF" />}
            style={styles.addBtn}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topBar: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  topBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  productImage: { width, height: width * 0.85 },
  imageDots: { flexDirection: 'row', justifyContent: 'center', marginTop: 10, gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#DDD' },
  dotActive: { backgroundColor: Colors.primary, width: 24 },
  infoSection: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
    padding: 20,
    minHeight: 300,
  },
  brand: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  productName: { fontSize: 22, fontWeight: '800', marginTop: 4, lineHeight: 28 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
  price: { fontSize: 26, fontWeight: '800', color: Colors.primary },
  oldPrice: { fontSize: 16, textDecorationLine: 'line-through' },
  discountBadge: {
    backgroundColor: Colors.danger,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  discountText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  stockRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primary + '10',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 10,
  },
  categoryText: { color: Colors.primary, fontSize: 12, fontWeight: '600' },
  quantitySection: { marginTop: 20 },
  quantityLabel: { fontSize: 15, fontWeight: '600', marginBottom: 8 },
  quantityRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  qtyBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: { fontSize: 18, fontWeight: '700', minWidth: 30, textAlign: 'center' },
  descriptionSection: { marginTop: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  description: { fontSize: 14, lineHeight: 22 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 30,
    borderTopWidth: 1,
    gap: 16,
  },
  footerPrice: { flex: 1 },
  footerLabel: { fontSize: 12 },
  footerTotal: { fontSize: 22, fontWeight: '800', color: Colors.primary },
  addBtn: { flex: 1 },
});
