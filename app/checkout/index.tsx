import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/hooks/useThemeColor';
import Colors from '@/constants/Colors';
import { ordersService } from '@/services/orders.service';
import { profileService } from '@/services/profile.service';
import { useCartStore } from '@/stores/cart.store';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

export default function CheckoutScreen() {
  const theme = useTheme();
  const { items, total, clearCart } = useCartStore();
  const [selectedAddress, setSelectedAddress] = useState<number | null>(null);
  const [selectedShipping, setSelectedShipping] = useState<number | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<number | null>(null);
  const [cupon, setCupon] = useState('');
  const [cuponDiscount, setCuponDiscount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [notas, setNotas] = useState('');

  const addresses = useQuery({ queryKey: ['addresses'], queryFn: profileService.getMisDirecciones });
  const shipping = useQuery({ queryKey: ['shipping'], queryFn: ordersService.getFormasEnvio });
  const payments = useQuery({ queryKey: ['payments'], queryFn: ordersService.getTiposPago });

  const addressList = addresses.data || [];
  const shippingList = shipping.data?.data || shipping.data || [];
  const paymentList = payments.data?.data || payments.data || [];

  const handleApplyCoupon = async () => {
    if (!cupon.trim()) return;
    try {
      const result = await ordersService.validarCupon(cupon);
      if (result.valido) {
        setCuponDiscount(result.descuento || 0);
        Alert.alert('Cupon aplicado', `Descuento de S/ ${result.descuento?.toFixed(2)}`);
      } else {
        Alert.alert('Cupon invalido', result.mensaje || 'El cupon no es valido');
      }
    } catch {
      Alert.alert('Error', 'No se pudo validar el cupon');
    }
  };

  const handleOrder = async () => {
    if (!selectedAddress) return Alert.alert('Error', 'Selecciona una direccion de envio');
    if (!selectedShipping) return Alert.alert('Error', 'Selecciona una forma de envio');
    if (!selectedPayment) return Alert.alert('Error', 'Selecciona un metodo de pago');

    setLoading(true);
    try {
      await ordersService.crearPedido({
        direccion_id: selectedAddress,
        forma_envio_id: selectedShipping,
        tipo_pago_id: selectedPayment,
        notas,
        cupon_codigo: cupon || undefined,
      });
      await clearCart();
      Alert.alert('Pedido creado', 'Tu pedido ha sido registrado exitosamente', [
        { text: 'Ver pedidos', onPress: () => router.replace('/profile/orders') },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'No se pudo crear el pedido');
    } finally {
      setLoading(false);
    }
  };

  const finalTotal = total - cuponDiscount;

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} contentContainerStyle={styles.content}>
      {/* Direccion */}
      <View style={[styles.section, { backgroundColor: theme.surface }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          <FontAwesome name="map-marker" size={16} /> Direccion de envio
        </Text>
        {addresses.isLoading ? (
          <ActivityIndicator color={Colors.primary} />
        ) : addressList.length === 0 ? (
          <TouchableOpacity onPress={() => router.push('/profile/addresses')}>
            <Text style={styles.addLink}>+ Agregar direccion</Text>
          </TouchableOpacity>
        ) : (
          addressList.map((addr: any) => (
            <TouchableOpacity
              key={addr.id}
              style={[
                styles.optionCard,
                { borderColor: selectedAddress === addr.id ? Colors.primary : theme.border },
              ]}
              onPress={() => setSelectedAddress(addr.id)}
            >
              <FontAwesome
                name={selectedAddress === addr.id ? 'dot-circle-o' : 'circle-o'}
                size={18}
                color={selectedAddress === addr.id ? Colors.primary : theme.textMuted}
              />
              <View style={styles.optionInfo}>
                <Text style={[styles.optionTitle, { color: theme.text }]}>{addr.nombre}</Text>
                <Text style={[styles.optionSubtitle, { color: theme.textSecondary }]}>{addr.direccion}</Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>

      {/* Forma de envio */}
      <View style={[styles.section, { backgroundColor: theme.surface }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          <FontAwesome name="truck" size={16} /> Forma de envio
        </Text>
        {shippingList.map((method: any) => (
          <TouchableOpacity
            key={method.id}
            style={[
              styles.optionCard,
              { borderColor: selectedShipping === method.id ? Colors.primary : theme.border },
            ]}
            onPress={() => setSelectedShipping(method.id)}
          >
            <FontAwesome
              name={selectedShipping === method.id ? 'dot-circle-o' : 'circle-o'}
              size={18}
              color={selectedShipping === method.id ? Colors.primary : theme.textMuted}
            />
            <View style={styles.optionInfo}>
              <Text style={[styles.optionTitle, { color: theme.text }]}>{method.nombre}</Text>
              {method.descripcion && (
                <Text style={[styles.optionSubtitle, { color: theme.textSecondary }]}>{method.descripcion}</Text>
              )}
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Metodo de pago */}
      <View style={[styles.section, { backgroundColor: theme.surface }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          <FontAwesome name="credit-card" size={16} /> Metodo de pago
        </Text>
        {paymentList.map((payment: any) => (
          <TouchableOpacity
            key={payment.id}
            style={[
              styles.optionCard,
              { borderColor: selectedPayment === payment.id ? Colors.primary : theme.border },
            ]}
            onPress={() => setSelectedPayment(payment.id)}
          >
            <FontAwesome
              name={selectedPayment === payment.id ? 'dot-circle-o' : 'circle-o'}
              size={18}
              color={selectedPayment === payment.id ? Colors.primary : theme.textMuted}
            />
            <View style={styles.optionInfo}>
              <Text style={[styles.optionTitle, { color: theme.text }]}>{payment.nombre}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Cupon */}
      <View style={[styles.section, { backgroundColor: theme.surface }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          <FontAwesome name="ticket" size={16} /> Cupon de descuento
        </Text>
        <View style={styles.cuponRow}>
          <Input
            placeholder="Codigo del cupon"
            value={cupon}
            onChangeText={setCupon}
            style={styles.cuponInput}
          />
          <Button title="Aplicar" variant="outline" size="sm" onPress={handleApplyCoupon} />
        </View>
      </View>

      {/* Notas */}
      <View style={[styles.section, { backgroundColor: theme.surface }]}>
        <Input
          label="Notas (opcional)"
          placeholder="Instrucciones especiales..."
          value={notas}
          onChangeText={setNotas}
          multiline
          numberOfLines={3}
        />
      </View>

      {/* Resumen */}
      <View style={[styles.section, { backgroundColor: theme.surface }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Resumen</Text>
        <View style={styles.summaryRow}>
          <Text style={{ color: theme.textSecondary }}>Productos ({items.length})</Text>
          <Text style={{ color: theme.text, fontWeight: '600' }}>S/ {total.toFixed(2)}</Text>
        </View>
        {cuponDiscount > 0 && (
          <View style={styles.summaryRow}>
            <Text style={{ color: Colors.success }}>Descuento cupon</Text>
            <Text style={{ color: Colors.success, fontWeight: '600' }}>- S/ {cuponDiscount.toFixed(2)}</Text>
          </View>
        )}
        <View style={[styles.summaryRow, styles.totalRow]}>
          <Text style={[styles.totalLabel, { color: theme.text }]}>Total</Text>
          <Text style={styles.totalAmount}>S/ {finalTotal.toFixed(2)}</Text>
        </View>
      </View>

      <View style={styles.orderBtnContainer}>
        <Button
          title="Confirmar Pedido"
          onPress={handleOrder}
          loading={loading}
          fullWidth
          size="lg"
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 12, paddingBottom: 60 },
  section: { borderRadius: 14, padding: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  addLink: { color: Colors.primary, fontWeight: '600', fontSize: 14 },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1.5,
    borderRadius: 10,
    marginBottom: 8,
    gap: 12,
  },
  optionInfo: { flex: 1 },
  optionTitle: { fontSize: 14, fontWeight: '600' },
  optionSubtitle: { fontSize: 12, marginTop: 2 },
  cuponRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  cuponInput: { flex: 1 },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  totalRow: { borderTopWidth: 1, borderTopColor: '#EEE', marginTop: 8, paddingTop: 12 },
  totalLabel: { fontSize: 16, fontWeight: '700' },
  totalAmount: { fontSize: 20, fontWeight: '800', color: Colors.primary },
  orderBtnContainer: { marginTop: 4 },
});
