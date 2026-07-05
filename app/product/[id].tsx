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
  Linking,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { FontAwesome } from '@expo/vector-icons';

import { useTheme } from '@/hooks/useThemeColor';
import Colors from '@/constants/Colors';
import { productsService } from '@/services/products.service';
import { homeService } from '@/services/home.service';
import { useCartStore } from '@/stores/cart.store';
import { useAuthStore } from '@/stores/auth.store';
import { API_BASE_URL } from '@/services/api';
import Button from '@/components/ui/Button';
import ProductCard from '@/components/ui/ProductCard';

const { width } = Dimensions.get('window');

/** Strip HTML tags and decode common entities */
function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const addItem = useCartStore((s) => s.addItem);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'descripcion' | 'opiniones'>('descripcion');

  const { data: productData, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: () => productsService.getProductoDetalle(Number(id)),
  });

  const { data: empresaData } = useQuery({
    queryKey: ['empresa-info'],
    queryFn: () => homeService.getEmpresaInfo(),
  });

  const getImageUri = (url?: string) => {
    if (!url) return undefined;
    if (url.startsWith('http')) return url;
    return `${API_BASE_URL.replace('/api', '')}/storage/${url}`;
  };

  const handleAddToCart = async () => {
    try {
      await addItem(Number(id), quantity, getProductInfo());
      Alert.alert('Agregado', 'Producto agregado al carrito', [
        { text: 'Seguir comprando' },
        { text: 'Ir al carrito', onPress: () => router.push('/(tabs)/cart' as any) },
      ]);
    } catch {
      Alert.alert('Error', 'No se pudo agregar al carrito');
    }
  };

  const handleBuyNow = async () => {
    try {
      await addItem(Number(id), quantity, getProductInfo());
      router.push('/(tabs)/cart' as any);
    } catch {
      Alert.alert('Error', 'No se pudo procesar');
    }
  };

  const handleWhatsApp = () => {
    const message = `Hola! Me interesa este producto:\n\n*${p.nombre}*\nCodigo: ${p.codigo_producto || 'N/A'}\nPrecio: S/ ${precioActual.toFixed(2)}\nCantidad: ${quantity}\n\nQuisiera mas informacion.`;
    const empresaTelefono = empresaInfo?.telefono || empresaInfo?.whatsapp || '51999999999';
    Linking.openURL(`https://wa.me/${empresaTelefono.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`);
  };

  if (isLoading) {
    return (
      <View style={[styles.loader, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={[styles.loaderText, { color: theme.textMuted }]}>Cargando detalles del producto...</Text>
      </View>
    );
  }

  // Extraer datos del response
  const rawData = productData?.data || productData;
  const p = rawData?.producto || rawData;
  const detalles = rawData?.detalles || null;
  const productosRelacionados = rawData?.productos_relacionados || [];

  if (!p) return null;

  // Empresa info
  const empresaInfo = empresaData?.data || empresaData;
  const nombreEmpresa = empresaInfo?.nombre || empresaInfo?.razon_social || 'MAGUS';

  // Imagenes: combinar imagen principal + imagenes de detalles
  const allImages: string[] = [];
  if (detalles?.imagenes?.length) {
    const imgs = typeof detalles.imagenes === 'string' ? JSON.parse(detalles.imagenes) : detalles.imagenes;
    if (Array.isArray(imgs)) {
      imgs.forEach((img: string) => {
        const uri = img.startsWith('http') ? img : `${API_BASE_URL.replace('/api', '')}/storage/productos/detalles/${img}`;
        allImages.push(uri);
      });
    }
  }
  if (allImages.length === 0) {
    if (p.imagenes?.length) {
      p.imagenes.forEach((img: string) => allImages.push(getImageUri(img) || ''));
    } else if (p.imagen_url) {
      allImages.push(getImageUri(p.imagen_url) || '');
    } else if (p.imagen) {
      allImages.push(`${API_BASE_URL.replace('/api', '')}/storage/productos/${p.imagen}`);
    } else if (p.imagen_principal) {
      allImages.push(getImageUri(p.imagen_principal) || '');
    }
  }

  // Precios
  const precioVenta = Number(p.precio_venta ?? p.precio ?? 0) || 0;
  const precioOferta = Number(p.precio_oferta ?? 0) || 0;
  const descuentoPorcentaje = Number(p.descuento_porcentaje ?? 0) || 0;
  const tieneOferta = descuentoPorcentaje > 0 && precioOferta > 0;
  const precioActual = tieneOferta ? precioOferta : precioVenta;
  const precioOriginal = tieneOferta ? precioVenta : 0;

  // Especificaciones y caracteristicas
  const especificaciones = detalles?.especificaciones
    ? (typeof detalles.especificaciones === 'string' ? JSON.parse(detalles.especificaciones) : detalles.especificaciones)
    : [];
  const caracteristicas = detalles?.caracteristicas_tecnicas
    ? (typeof detalles.caracteristicas_tecnicas === 'string' ? JSON.parse(detalles.caracteristicas_tecnicas) : detalles.caracteristicas_tecnicas)
    : [];

  // Stock bar
  const stockPercentage = Math.min((p.stock / (p.stock + 50)) * 100, 100);

  const getProductInfo = () => ({
    nombre: p.nombre || 'Producto',
    precio: precioActual,
    imagen_url: allImages.length > 0 ? allImages[0] : undefined,
    stock: p.stock || 99,
  });

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Top Bar flotante */}
      <SafeAreaView style={styles.topBarSafe}>
        <View style={styles.topBar}>
          <TouchableOpacity style={[styles.topBtn, { backgroundColor: theme.surface }]} onPress={() => router.back()}>
            <FontAwesome name="arrow-left" size={18} color={theme.text} />
          </TouchableOpacity>
          <View style={styles.topBarRight}>
            <TouchableOpacity style={[styles.topBtn, { backgroundColor: theme.surface }]} onPress={handleWhatsApp}>
              <FontAwesome name="whatsapp" size={18} color="#25D366" />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.topBtn, { backgroundColor: theme.surface }]} onPress={() => router.push('/(tabs)/cart' as any)}>
              <FontAwesome name="shopping-cart" size={18} color={theme.text} />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>

      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        {/* ========== IMAGE GALLERY ========== */}
        {allImages.length > 0 ? (
          <View>
            <FlatList
              data={allImages}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              keyExtractor={(_, i) => String(i)}
              onScroll={(e) => {
                const index = Math.round(e.nativeEvent.contentOffset.x / width);
                setActiveImageIndex(index);
              }}
              scrollEventThrottle={200}
              renderItem={({ item }) => (
                <Image source={{ uri: item }} style={styles.productImage} resizeMode="contain" />
              )}
            />
            {allImages.length > 1 && (
              <View style={styles.imageDots}>
                {allImages.map((_: any, i: number) => (
                  <View key={i} style={[styles.dot, i === activeImageIndex && styles.dotActive]} />
                ))}
              </View>
            )}
            {allImages.length > 1 && (
              <View style={styles.imageCounter}>
                <Text style={styles.imageCounterText}>{activeImageIndex + 1} / {allImages.length}</Text>
              </View>
            )}
          </View>
        ) : (
          <View style={[styles.productImage, styles.imagePlaceholder]}>
            <FontAwesome name="image" size={48} color={theme.textMuted} />
            <Text style={{ color: theme.textMuted, marginTop: 8 }}>Sin imagen disponible</Text>
          </View>
        )}

        {/* ========== CONTENT SHEET ========== */}
        <View style={[styles.contentSheet, { backgroundColor: theme.surface }]}>

          {/* Nombre del producto */}
          <Text style={[styles.productName, { color: theme.text }]}>{p.nombre}</Text>

          {/* Rating + SKU */}
          <View style={styles.metaRow}>
            <View style={styles.ratingRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <FontAwesome key={star} name="star" size={12} color={Colors.warning} />
              ))}
              <Text style={[styles.ratingText, { color: theme.textSecondary }]}>4.8</Text>
              <Text style={[styles.reviewCount, { color: theme.textMuted }]}>({p.reviews_count || 0})</Text>
            </View>
            {p.codigo_producto && (
              <Text style={[styles.skuText, { color: theme.textMuted }]}>
                SKU: <Text style={{ color: theme.text }}>{p.codigo_producto}</Text>
              </Text>
            )}
          </View>

          {/* Separador */}
          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          {/* ========== PRECIO + WHATSAPP ========== */}
          <View style={styles.priceWhatsAppRow}>
            <View style={styles.priceBlock}>
              <View style={styles.priceMainRow}>
                <Text style={[styles.price, tieneOferta && styles.priceOffer]}>
                  S/ {precioActual.toFixed(2)}
                </Text>
                {tieneOferta && (
                  <View style={styles.discountBadge}>
                    <Text style={styles.discountText}>-{descuentoPorcentaje}%</Text>
                  </View>
                )}
              </View>
              {tieneOferta && (
                <Text style={[styles.oldPrice, { color: theme.textMuted }]}>
                  Antes: S/ {precioOriginal.toFixed(2)}
                </Text>
              )}
            </View>
            <TouchableOpacity style={styles.whatsappOrderBtn} onPress={handleWhatsApp}>
              <FontAwesome name="whatsapp" size={16} color={Colors.danger} />
              <Text style={styles.whatsappOrderText}>Ordenar por WhatsApp</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          {/* ========== STOCK ========== */}
          <View style={styles.stockSection}>
            <View style={styles.stockHeader}>
              <View style={styles.stockIconCircle}>
                <FontAwesome name="bolt" size={14} color={Colors.primary} />
              </View>
              <Text style={[styles.stockTitle, { color: theme.text }]}>
                {p.stock <= 10 ? 'Pocas unidades disponibles' : 'Producto disponible'}
              </Text>
            </View>
            <View style={[styles.stockBar, { backgroundColor: theme.border }]}>
              <View style={[styles.stockBarFill, { width: `${stockPercentage}%` }]} />
            </View>
            <Text style={[styles.stockCount, { color: theme.textSecondary }]}>
              Disponible: {p.stock}
            </Text>
          </View>

          {/* ========== CANTIDAD + AGREGAR AL CARRITO ========== */}
          {p.stock > 0 && (
            <View style={styles.quantityCartSection}>
              <Text style={[styles.sectionLabel, { color: theme.text }]}>Cantidad:</Text>
              <View style={styles.quantityCartRow}>
                <View style={[styles.quantityPill, { borderColor: theme.border }]}>
                  <TouchableOpacity
                    style={styles.qtyBtn}
                    onPress={() => quantity > 1 && setQuantity(quantity - 1)}
                  >
                    <FontAwesome name="minus" size={12} color={theme.text} />
                  </TouchableOpacity>
                  <Text style={[styles.qtyText, { color: theme.text }]}>{quantity}</Text>
                  <TouchableOpacity
                    style={styles.qtyBtn}
                    onPress={() => quantity < p.stock && setQuantity(quantity + 1)}
                  >
                    <FontAwesome name="plus" size={12} color={theme.text} />
                  </TouchableOpacity>
                </View>
                <TouchableOpacity style={styles.addCartInlineBtn} onPress={handleAddToCart}>
                  <FontAwesome name="shopping-cart" size={14} color={Colors.danger} />
                  <Text style={styles.addCartInlineText}>Agregar al Carrito</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          {/* ========== CUPON ========== */}
          <View style={[styles.couponRow, { borderColor: Colors.secondary }]}>
            <View style={styles.couponLeft}>
              <View style={[styles.couponIcon, { borderColor: theme.text }]}>
                <FontAwesome name="plus" size={8} color={theme.text} />
              </View>
              <Text style={[styles.couponLabel, { color: theme.text }]}>Cupon de descuento disponible</Text>
            </View>
            <TouchableOpacity onPress={() => router.push('/(tabs)/cart' as any)}>
              <Text style={[styles.couponLink, { color: Colors.secondary }]}>Ver Detalles</Text>
            </TouchableOpacity>
          </View>

          {/* Info adicional */}
          <View style={styles.infoList}>
            <Text style={[styles.infoItem, { color: theme.text }]}>
              <FontAwesome name="check" size={12} color={Colors.success} />  Envio gratis en compras mayores a S/ 100
            </Text>
            <Text style={[styles.infoItem, { color: theme.text }]}>
              <FontAwesome name="check" size={12} color={Colors.success} />  Garantia de satisfaccion
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          {/* ========== SIDEBAR INFO (Envio, Vendedor, Stock, Servicios) ========== */}

          {/* Envio */}
          <View style={[styles.sidebarCard, { backgroundColor: theme.background }]}>
            <View style={styles.sidebarItem}>
              <FontAwesome name="truck" size={16} color={Colors.warning} />
              <View style={styles.sidebarItemContent}>
                <Text style={styles.sidebarHighlight}>Envio gratis</Text>
                <Text style={[styles.sidebarSub, { color: theme.textMuted }]}>a todo el pais</Text>
              </View>
            </View>
            <Text style={[styles.sidebarNote, { color: theme.textMuted }]}>
              Conoce los tiempos y las formas de envio.
            </Text>
          </View>

          {/* Vendido por */}
          <View style={[styles.sidebarCard, { backgroundColor: theme.background }]}>
            <View style={styles.sidebarItem}>
              <FontAwesome name="building" size={14} color={Colors.primary} />
              <View style={styles.sidebarItemContent}>
                <Text style={[styles.sidebarText, { color: theme.text }]}>
                  Vendido por <Text style={styles.sidebarHighlight}>{nombreEmpresa}</Text>
                </Text>
                <Text style={[styles.sidebarSub, { color: theme.textMuted }]}>+100 ventas</Text>
              </View>
            </View>
          </View>

          {/* Stock disponible + logo */}
          <View style={[styles.sidebarCard, { backgroundColor: theme.background }]}>
            <View style={styles.sidebarStockRow}>
              <Text style={[styles.sidebarStockLabel, { color: theme.text }]}>Stock disponible</Text>
            </View>
            <Text style={[styles.sidebarSub, { color: theme.textMuted }]}>
              Almacenado y enviado por {nombreEmpresa}
            </Text>
            <View style={{ marginTop: 12 }}>
              <Text style={[styles.sidebarText, { color: theme.text }]}>
                Cantidad: <Text style={{ fontWeight: '600' }}>{quantity} unidad</Text>
                <Text style={{ color: theme.textMuted }}> ({p.stock} disponibles)</Text>
              </Text>
            </View>
          </View>

          {/* Botones Comprar / Agregar */}
          {p.stock > 0 && (
            <View style={styles.actionButtons}>
              <Button
                title="Comprar ahora"
                onPress={handleBuyNow}
                style={styles.buyNowBtn}
              />
              <Button
                title="Agregar al carrito"
                variant="outline"
                onPress={handleAddToCart}
                style={styles.addCartBtn}
              />
            </View>
          )}

          {/* ========== SERVICIOS ========== */}
          <View style={[styles.sidebarCard, { backgroundColor: theme.background }]}>
            <View style={styles.serviceItem}>
              <FontAwesome name="undo" size={14} color={Colors.warning} />
              <View style={styles.serviceContent}>
                <Text style={styles.serviceTitle}>Devolucion gratis</Text>
                <Text style={[styles.serviceSub, { color: theme.textMuted }]}>
                  Tienes 30 dias desde que lo recibes
                </Text>
              </View>
            </View>
            <View style={styles.serviceItem}>
              <FontAwesome name="trophy" size={14} color={Colors.warning} />
              <View style={styles.serviceContent}>
                <Text style={styles.serviceTitle}>Vendedor confiable</Text>
                <Text style={[styles.serviceSub, { color: theme.textMuted }]}>
                  100% calificaciones positivas
                </Text>
              </View>
            </View>
            <View style={styles.serviceItem}>
              <FontAwesome name="shield" size={14} color={Colors.warning} />
              <View style={styles.serviceContent}>
                <Text style={styles.serviceTitle}>Compra protegida</Text>
              </View>
            </View>
            <View style={styles.serviceItem}>
              <FontAwesome name="clock-o" size={14} color={theme.textSecondary} />
              <View style={styles.serviceContent}>
                <Text style={[styles.serviceTitle, { color: theme.text }]}>
                  {detalles?.garantia || '6 meses de garantia de fabrica.'}
                </Text>
              </View>
            </View>
          </View>

          {/* ========== FORMAS DE PAGO ========== */}
          <View style={[styles.sidebarCard, { backgroundColor: theme.background }]}>
            <Text style={[styles.paymentTitle, { color: theme.text }]}>Formas de pago</Text>
            <Text style={[styles.paymentSubtitle, { color: theme.text }]}>Tarjetas de credito</Text>
            <View style={styles.paymentLogos}>
              <View style={[styles.paymentLogo, { borderColor: theme.border }]}>
                <Text style={styles.paymentLogoText}>VISA</Text>
              </View>
              <View style={[styles.paymentLogo, { borderColor: theme.border }]}>
                <Text style={styles.paymentLogoText}>AMEX</Text>
              </View>
              <View style={[styles.paymentLogo, { borderColor: theme.border }]}>
                <Text style={styles.paymentLogoText}>MC</Text>
              </View>
            </View>
            <Text style={[styles.paymentSubtitle, { color: theme.text, marginTop: 12 }]}>Tarjetas de debito</Text>
            <View style={styles.paymentLogos}>
              <View style={[styles.paymentLogo, { borderColor: theme.border }]}>
                <Text style={styles.paymentLogoText}>VISA</Text>
              </View>
              <View style={[styles.paymentLogo, { borderColor: theme.border }]}>
                <Text style={styles.paymentLogoText}>Maestro</Text>
              </View>
              <View style={[styles.paymentLogo, { borderColor: theme.border }]}>
                <Text style={styles.paymentLogoText}>MC</Text>
              </View>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          {/* ========== TABS: Descripcion / Opiniones ========== */}
          <View style={styles.tabsRow}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'descripcion' && styles.tabActive]}
              onPress={() => setActiveTab('descripcion')}
            >
              <Text style={[styles.tabText, activeTab === 'descripcion' && styles.tabTextActive]}>
                Descripcion
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'opiniones' && styles.tabActive]}
              onPress={() => setActiveTab('opiniones')}
            >
              <Text style={[styles.tabText, activeTab === 'opiniones' && styles.tabTextActive]}>
                Opiniones
              </Text>
            </TouchableOpacity>
          </View>

          {activeTab === 'descripcion' && (
            <View style={styles.tabContent}>
              {/* Descripcion detallada */}
              {(detalles?.descripcion_detallada || p.descripcion) && (
                <View style={styles.descSection}>
                  <Text style={[styles.descTitle, { color: theme.text }]}>Descripcion del producto</Text>
                  <Text style={[styles.descText, { color: theme.textSecondary }]}>
                    {stripHtml(detalles?.descripcion_detallada || p.descripcion || '')}
                  </Text>
                </View>
              )}

              {/* Especificaciones */}
              {Array.isArray(especificaciones) && especificaciones.length > 0 && (
                <View style={styles.descSection}>
                  <Text style={[styles.descTitle, { color: theme.text }]}>Especificaciones del producto</Text>
                  {especificaciones.map((spec: any, i: number) => (
                    <View key={i} style={styles.specItem}>
                      <View style={styles.specCheck}>
                        <FontAwesome name="check" size={10} color={Colors.primary} />
                      </View>
                      <Text style={[styles.specText, { color: theme.text }]}>
                        {spec.nombre}: <Text style={{ color: theme.textMuted }}>{spec.valor}</Text>
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Caracteristicas tecnicas */}
              {Array.isArray(caracteristicas) && caracteristicas.length > 0 && (
                <View style={styles.descSection}>
                  <Text style={[styles.descTitle, { color: theme.text }]}>Caracteristicas tecnicas</Text>
                  {caracteristicas.map((car: any, i: number) => (
                    <View key={i} style={styles.specItem}>
                      <View style={styles.specCheck}>
                        <FontAwesome name="check" size={10} color={Colors.primary} />
                      </View>
                      <Text style={[styles.specText, { color: theme.text }]}>
                        {car.caracteristica}: <Text style={{ color: theme.textMuted }}>{car.detalle}</Text>
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Instrucciones de uso */}
              {detalles?.instrucciones_uso && (
                <View style={styles.descSection}>
                  <Text style={[styles.descTitle, { color: theme.text }]}>Instrucciones de uso</Text>
                  <Text style={[styles.descText, { color: theme.textSecondary }]}>
                    {detalles.instrucciones_uso}
                  </Text>
                </View>
              )}
            </View>
          )}

          {activeTab === 'opiniones' && (
            <View style={styles.tabContent}>
              <Text style={[styles.descTitle, { color: theme.text }]}>Resenas del producto</Text>
              {/* Resena ejemplo */}
              <View style={[styles.reviewCard, { backgroundColor: theme.background }]}>
                <View style={styles.reviewHeader}>
                  <View style={[styles.reviewAvatar, { backgroundColor: Colors.primary }]}>
                    <FontAwesome name="user" size={16} color="#FFF" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.reviewName, { color: theme.text }]}>Usuario Verificado</Text>
                    <View style={styles.reviewStars}>
                      {[1, 2, 3, 4, 5].map((s) => (
                        <FontAwesome key={s} name="star" size={10} color={Colors.warning} />
                      ))}
                    </View>
                  </View>
                  <Text style={[styles.reviewDate, { color: theme.textMuted }]}>Hace 3 dias</Text>
                </View>
                <Text style={[styles.reviewTitle, { color: theme.text }]}>Excelente Producto</Text>
                <Text style={[styles.reviewBody, { color: theme.textSecondary }]}>
                  Muy buena calidad y llego en perfecto estado. Lo recomiendo totalmente.
                </Text>
              </View>
            </View>
          )}

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          {/* ========== PRODUCTOS RELACIONADOS ========== */}
          {productosRelacionados.length > 0 && (
            <View style={styles.relatedSection}>
              <Text style={[styles.relatedTitle, { color: theme.text }]}>Productos relacionados</Text>
              <FlatList
                data={productosRelacionados.slice(0, 6)}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 12 }}
                keyExtractor={(item: any) => String(item.id)}
                renderItem={({ item }) => <ProductCard product={item} />}
              />
            </View>
          )}

          <View style={{ height: 120 }} />
        </View>
      </ScrollView>

      {/* ========== FOOTER FIJO ========== */}
      {p.stock > 0 && (
        <View style={[styles.footer, { backgroundColor: theme.surface, borderTopColor: theme.border, paddingBottom: Math.max(insets.bottom, 16) }]}>
          <TouchableOpacity style={styles.footerWhatsapp} onPress={handleWhatsApp}>
            <FontAwesome name="whatsapp" size={22} color="#FFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.footerFav}>
            <FontAwesome name="heart-o" size={18} color={Colors.accent} />
          </TouchableOpacity>
          <Button
            title={`Comprar  •  S/ ${(precioActual * quantity).toFixed(2)}`}
            onPress={handleBuyNow}
            icon={<FontAwesome name="shopping-cart" size={14} color="#FFF" />}
            style={styles.footerBuyBtn}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loaderText: { fontSize: 14 },
  topBarSafe: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  topBarRight: { flexDirection: 'row', gap: 8 },
  topBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  productImage: { width, height: width * 0.85, backgroundColor: '#FFF' },
  imagePlaceholder: { backgroundColor: '#F5F5F5', alignItems: 'center', justifyContent: 'center' },
  imageDots: { flexDirection: 'row', justifyContent: 'center', marginTop: -20, marginBottom: 8, gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(0,0,0,0.2)' },
  dotActive: { backgroundColor: Colors.primary, width: 24 },
  imageCounter: {
    position: 'absolute',
    bottom: 30,
    right: 16,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  imageCounterText: { color: '#FFF', fontSize: 12, fontWeight: '600' },

  contentSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -24,
    paddingHorizontal: 20,
    paddingTop: 24,
  },

  productName: { fontSize: 18, fontWeight: '700', lineHeight: 24, marginBottom: 8 },

  metaRow: { marginBottom: 8 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 },
  ratingText: { fontSize: 13, fontWeight: '600', marginLeft: 4 },
  reviewCount: { fontSize: 12 },
  skuText: { fontSize: 12 },

  divider: { height: 1, marginVertical: 16 },

  // Precio + WhatsApp
  priceWhatsAppRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 },
  priceBlock: {},
  priceMainRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  price: { fontSize: 26, fontWeight: '800', color: Colors.primary },
  priceOffer: { color: Colors.danger },
  oldPrice: { fontSize: 14, textDecorationLine: 'line-through', marginTop: 2 },
  discountBadge: { backgroundColor: Colors.danger, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  discountText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  whatsappOrderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FDE8EC',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
  },
  whatsappOrderText: { fontSize: 12, fontWeight: '600', color: Colors.danger },

  // Stock
  stockSection: { marginBottom: 16 },
  stockHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  stockIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  stockTitle: { fontSize: 14, fontWeight: '700' },
  stockBar: { height: 6, borderRadius: 3, overflow: 'hidden', marginBottom: 6 },
  stockBarFill: { height: '100%', backgroundColor: Colors.secondary, borderRadius: 3 },
  stockCount: { fontSize: 13 },

  // Cantidad + Agregar
  quantityCartSection: { marginBottom: 16 },
  sectionLabel: { fontSize: 14, fontWeight: '500', marginBottom: 10 },
  quantityCartRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  quantityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 24,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  qtyBtn: { padding: 8 },
  qtyText: { fontSize: 16, fontWeight: '700', minWidth: 30, textAlign: 'center' },
  addCartInlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FDE8EC',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
  },
  addCartInlineText: { fontSize: 13, fontWeight: '600', color: Colors.danger },

  // Cupon
  couponRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  couponLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  couponIcon: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  couponLabel: { fontSize: 12, fontWeight: '500' },
  couponLink: { fontSize: 12, fontWeight: '600', textDecorationLine: 'underline' },

  // Info list
  infoList: { gap: 6 },
  infoItem: { fontSize: 13 },

  // Sidebar cards
  sidebarCard: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  sidebarItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 8 },
  sidebarItemContent: { flex: 1 },
  sidebarHighlight: { color: Colors.warning, fontWeight: '600', fontSize: 14 },
  sidebarText: { fontSize: 14 },
  sidebarSub: { fontSize: 12, marginTop: 2 },
  sidebarNote: { fontSize: 12, marginTop: 4 },
  sidebarStockRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  sidebarStockLabel: { fontSize: 14, fontWeight: '600' },

  // Action buttons
  actionButtons: { gap: 10, marginBottom: 16 },
  buyNowBtn: { height: 48 },
  addCartBtn: { height: 48 },

  // Services
  serviceItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 16 },
  serviceContent: { flex: 1 },
  serviceTitle: { fontSize: 14, fontWeight: '600', color: Colors.warning },
  serviceSub: { fontSize: 12, marginTop: 2 },

  // Payment
  paymentTitle: { fontSize: 16, fontWeight: '700', marginBottom: 14 },
  paymentSubtitle: { fontSize: 13, fontWeight: '500', marginBottom: 8 },
  paymentLogos: { flexDirection: 'row', gap: 8 },
  paymentLogo: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  paymentLogoText: { fontSize: 11, fontWeight: '600', color: '#666' },

  // Tabs
  tabsRow: { flexDirection: 'row', gap: 0, marginBottom: 16 },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: Colors.primary },
  tabText: { fontSize: 14, fontWeight: '500', color: '#999' },
  tabTextActive: { color: Colors.primary, fontWeight: '700' },
  tabContent: { paddingBottom: 16 },

  // Description
  descSection: { marginBottom: 24 },
  descTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  descText: { fontSize: 14, lineHeight: 22 },

  // Specs
  specItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 10 },
  specCheck: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  specText: { fontSize: 14, flex: 1, fontWeight: '500' },

  // Reviews
  reviewCard: { borderRadius: 12, padding: 14, marginBottom: 12 },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  reviewAvatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  reviewName: { fontSize: 14, fontWeight: '600' },
  reviewStars: { flexDirection: 'row', gap: 2, marginTop: 2 },
  reviewDate: { fontSize: 11 },
  reviewTitle: { fontSize: 14, fontWeight: '700', marginBottom: 4 },
  reviewBody: { fontSize: 13, lineHeight: 20 },

  // Related
  relatedSection: { marginBottom: 20 },
  relatedTitle: { fontSize: 16, fontWeight: '700', marginBottom: 14 },

  // Footer
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 16,
    borderTopWidth: 1,
    gap: 10,
  },
  footerWhatsapp: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#25D366',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerFav: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#FDE8EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerBuyBtn: { flex: 1, height: 48 },
});
