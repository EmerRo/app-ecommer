import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';

import { useTheme } from '@/hooks/useThemeColor';
import Colors from '@/constants/Colors';
import { useCartStore } from '@/stores/cart.store';
import { useAuthStore } from '@/stores/auth.store';
import { API_BASE_URL } from '@/services/api';
import Button from '@/components/ui/Button';

export default function CartScreen() {
  const theme = useTheme();
  const { items, total, isLoading, loadCart, updateQuantity, removeItem, clearCart } = useCartStore();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    loadCart(isAuthenticated);
  }, [isAuthenticated]);

  const getImageUri = (url?: string) => {
    if (!url) return undefined;
    return url.startsWith('http') ? url : `${API_BASE_URL.replace('/api', '')}/storage/${url}`;
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      Alert.alert('Iniciar sesion', 'Necesitas iniciar sesion para comprar', [
        { text: 'Cancelar' },
        { text: 'Iniciar sesion', onPress: () => router.push('/auth/login') },
      ]);
      return;
    }
    router.push('/checkout');
  };

  const handleRemove = (productoId: number, nombre: string) => {
    Alert.alert('Eliminar', `Quitar "${nombre}" del carrito?`, [
      { text: 'Cancelar' },
      { text: 'Eliminar', style: 'destructive', onPress: () => removeItem(productoId) },
    ]);
  };

  if (!items || items.length === 0) {
    return (
      <View style={[styles.empty, { backgroundColor: theme.background }]}>
        <FontAwesome name="shopping-cart" size={64} color={theme.textMuted} />
        <Text style={[styles.emptyTitle, { color: theme.text }]}>Tu carrito esta vacio</Text>
        <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
          Agrega productos desde la tienda
        </Text>
        <Button title="Ir a la tienda" onPress={() => router.push('/(tabs)/shop')} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.producto_id || item.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const imgUrl = item.imagen_url || item.imagen_principal;
          const stock = item.stock_disponible || item.stock || 99;
          const precio = Number(item.precio_con_descuento || item.precio || 0);
          return (
            <View style={[styles.cartItem, { backgroundColor: theme.surface }]}>
              {imgUrl ? (
                <Image source={{ uri: getImageUri(imgUrl) }} style={styles.itemImage} />
              ) : (
                <View style={[styles.itemImage, styles.itemPlaceholder]}>
                  <FontAwesome name="image" size={20} color={theme.textMuted} />
                </View>
              )}
              <View style={styles.itemInfo}>
                <Text style={[styles.itemName, { color: theme.text }]} numberOfLines={2}>
                  {item.nombre}
                </Text>
                {item.descuento_porcentaje && item.descuento_porcentaje > 0 ? (
                  <View style={styles.priceRow}>
                    <Text style={styles.itemPriceOld}>S/ {Number(item.precio || 0).toFixed(2)}</Text>
                    <Text style={styles.itemPrice}>S/ {precio.toFixed(2)}</Text>
                  </View>
                ) : (
                  <Text style={styles.itemPrice}>S/ {precio.toFixed(2)}</Text>
                )}

                {/* Cantidad */}
                <View style={styles.quantityRow}>
                  <TouchableOpacity
                    style={[styles.qtyBtn, { borderColor: theme.border }]}
                    onPress={() =>
                      item.cantidad > 1
                        ? updateQuantity(item.producto_id, item.cantidad - 1)
                        : handleRemove(item.producto_id, item.nombre)
                    }
                  >
                    <FontAwesome name="minus" size={12} color={theme.text} />
                  </TouchableOpacity>
                  <Text style={[styles.qtyText, { color: theme.text }]}>{item.cantidad}</Text>
                  <TouchableOpacity
                    style={[styles.qtyBtn, { borderColor: theme.border }]}
                    onPress={() => {
                      if (item.cantidad < stock) updateQuantity(item.producto_id, item.cantidad + 1);
                    }}
                  >
                    <FontAwesome name="plus" size={12} color={theme.text} />
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity
                style={styles.removeBtn}
                onPress={() => handleRemove(item.producto_id, item.nombre)}
              >
                <FontAwesome name="trash-o" size={18} color={Colors.danger} />
              </TouchableOpacity>
            </View>
          );
        }}
      />

      {/* Footer */}
      <View style={[styles.footer, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
        <View style={styles.totalRow}>
          <Text style={[styles.totalLabel, { color: theme.textSecondary }]}>Total</Text>
          <Text style={[styles.totalAmount, { color: theme.text }]}>S/ {total.toFixed(2)}</Text>
        </View>
        <Button title="Comprar ahora" onPress={handleCheckout} fullWidth size="lg" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 20 },
  emptyTitle: { fontSize: 20, fontWeight: '700' },
  emptySubtitle: { fontSize: 14, marginBottom: 8 },
  list: { padding: 16, gap: 12 },
  cartItem: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  itemImage: { width: 80, height: 80, borderRadius: 10 },
  itemPlaceholder: {
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemInfo: { flex: 1, marginLeft: 12 },
  itemName: { fontSize: 14, fontWeight: '600' },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  itemPriceOld: { fontSize: 13, color: '#999', textDecorationLine: 'line-through' },
  itemPrice: { fontSize: 16, fontWeight: '700', color: Colors.primary, marginTop: 4 },
  quantityRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 },
  qtyBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: { fontSize: 15, fontWeight: '700', minWidth: 20, textAlign: 'center' },
  removeBtn: { padding: 8, alignSelf: 'flex-start' },
  footer: {
    padding: 16,
    paddingBottom: 16,
    borderTopWidth: 1,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  totalLabel: { fontSize: 16 },
  totalAmount: { fontSize: 24, fontWeight: '800' },
});
