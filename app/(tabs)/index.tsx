import React from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  Text,
  RefreshControl,
  StatusBar,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  Image,
  Dimensions,
} from 'react-native';
import { API_BASE_URL } from '@/services/api';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';

import { useTheme } from '@/hooks/useThemeColor';
import Colors from '@/constants/Colors';
import { homeService } from '@/services/home.service';
import { productsService } from '@/services/products.service';
import BannerCarousel from '@/components/home/BannerCarousel';
import CategoryList from '@/components/home/CategoryList';
import SectionHeader from '@/components/home/SectionHeader';
import ProductCard from '@/components/ui/ProductCard';
import SmartSearch from '@/components/ui/SmartSearch';
import BrandList from '@/components/home/BrandList';
import Badge from '@/components/ui/Badge';
import { useCartStore } from '@/stores/cart.store';
import { useAuthStore } from '@/stores/auth.store';
import { addressService, Direccion } from '@/services/address.service';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function HomeScreen() {
  const theme = useTheme();
  const itemCount = useCartStore((s) => s.itemCount);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [defaultAddress, setDefaultAddress] = React.useState<Direccion | null>(null);

  React.useEffect(() => {
    if (isAuthenticated) {
      addressService.getDirecciones().then((dirs) => {
        const def = dirs.find((d) => d.predeterminada) || dirs[0] || null;
        setDefaultAddress(def);
      }).catch(() => {});
    } else {
      setDefaultAddress(null);
    }
  }, [isAuthenticated]);

  const banners = useQuery({ queryKey: ['banners'], queryFn: () => homeService.getBanners() });
  const bannersHorizontales = useQuery({ queryKey: ['banners-horizontales'], queryFn: () => homeService.getBannersHorizontales() });
  const bannersPromocionales = useQuery({ queryKey: ['banners-promocionales'], queryFn: () => homeService.getBannersPromocionales() });
  const bannerOferta = useQuery({ queryKey: ['banner-oferta-activo'], queryFn: () => homeService.getBannerOfertaActivo() });
  const categories = useQuery({ queryKey: ['categories'], queryFn: () => productsService.getCategorias() });
  const products = useQuery({ queryKey: ['products-home'], queryFn: () => productsService.getProductosPublicos({ per_page: 10 }) });
  const featured = useQuery({ queryKey: ['featured'], queryFn: () => productsService.getProductosDestacados() });
  const brands = useQuery({ queryKey: ['brands'], queryFn: () => productsService.getMarcas() });
  const ofertas = useQuery({ queryKey: ['ofertas-home'], queryFn: () => homeService.getProductosEnOferta() });

  const handleRefresh = () => {
    banners.refetch();
    bannersHorizontales.refetch();
    bannersPromocionales.refetch();
    bannerOferta.refetch();
    categories.refetch();
    products.refetch();
    featured.refetch();
    brands.refetch();
    ofertas.refetch();
  };

  const isRefreshing = banners.isLoading && categories.isLoading;

  const toArray = (data: any): any[] => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.productos)) return data.productos;
    if (Array.isArray(data?.data)) return data.data;
    if (typeof data === 'object' && !Array.isArray(data)) {
      const keys = Object.keys(data);
      for (const key of keys) {
        if (Array.isArray(data[key])) return data[key];
      }
    }
    return [];
  };

  const getImageUri = (url?: string) => {
    if (!url) return undefined;
    return url.startsWith('http') ? url : `${API_BASE_URL.replace('/api', '')}/storage/${url}`;
  };

  const bannerList = toArray(banners.data);
  const categoryList = toArray(categories.data);
  const productList = toArray(products.data);
  const featuredList = toArray(featured.data);
  const brandList = toArray(brands.data);
  const ofertasList = toArray(ofertas.data);
  const promoList = toArray(bannersPromocionales.data);

  // Banners horizontales por posicion
  const bannerHorizRaw = toArray(bannersHorizontales.data);
  const bannerDebajoCategorias = bannerHorizRaw.find((b: any) => b.posicion_horizontal === 'debajo_categorias');
  const bannerDebajoOfertas = bannerHorizRaw.find((b: any) => b.posicion_horizontal === 'debajo_ofertas_especiales');
  // Fallback: if no position-based banners, show all
  const bannerHorizFallback = !bannerDebajoCategorias && !bannerDebajoOfertas ? bannerHorizRaw : [];

  // Banner oferta activo (ofertas especiales con imagen + productos)
  const bannerOfertaData = bannerOferta.data;
  const bannerOfertaProductos = toArray(bannerOfertaData?.productos);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle="dark-content" />

      {/* Header + Address bar unified */}
      <View style={[styles.headerBlock, { backgroundColor: Colors.primary }]}>
        <View style={styles.headerRow}>
          <SmartSearch />
          <View style={styles.headerIcons}>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => router.push('/(tabs)/favorites' as any)}
            >
              <FontAwesome name="heart-o" size={20} color="#FFF" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => router.push('/(tabs)/cart' as any)}
            >
              <View>
                <FontAwesome name="shopping-cart" size={20} color="#FFF" />
                <Badge count={itemCount} />
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {isAuthenticated && (
          <TouchableOpacity
            style={styles.addressBar}
            onPress={() => router.push('/profile/addresses' as any)}
            activeOpacity={0.7}
          >
            <FontAwesome name="map-marker" size={14} color="#FFF" />
            <Text style={styles.addressText} numberOfLines={1}>
              {defaultAddress
                ? `Enviar a ${defaultAddress.direccion_completa}`
                : 'Agrega tu direccion de envio'}
            </Text>
            <FontAwesome name="chevron-right" size={10} color="rgba(255,255,255,0.6)" />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={Colors.primary} />
        }
      >
        {/* 1. Banners Carousel */}
        {bannerList.length > 0 && <BannerCarousel banners={bannerList} />}

        {/* 2. Categorias */}
        {categoryList.length > 0 && <CategoryList categories={categoryList} />}

        {/* 3. Marcas */}
        {brandList.length > 0 && <BrandList brands={brandList} />}

        {/* 4. Banner Horizontal - Debajo de Categorias */}
        {bannerDebajoCategorias && (
          <View style={styles.bannerHorizSection}>
            <Image
              source={{ uri: getImageUri(bannerDebajoCategorias.imagen_url || bannerDebajoCategorias.imagen) }}
              style={styles.bannerHorizontal}
              resizeMode="cover"
            />
          </View>
        )}

        {/* 5. Banners Promocionales (4 cards con imagen de fondo) */}
        {promoList.length > 0 && (
          <>
            <SectionHeader title="Promociones" />
            <FlatList
              data={promoList}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
              keyExtractor={(item: any) => String(item.id)}
              renderItem={({ item }) => {
                const imgUri = getImageUri(item.imagen_url || item.imagen);
                return (
                  <TouchableOpacity
                    style={styles.promoCard}
                    activeOpacity={0.85}
                    onPress={() => {
                      if (item.enlace_url) router.push(item.enlace_url as any);
                    }}
                  >
                    {imgUri ? (
                      <Image source={{ uri: imgUri }} style={styles.promoImage} resizeMode="cover" />
                    ) : (
                      <View style={[styles.promoImage, { backgroundColor: Colors.primary + '20' }]} />
                    )}
                    <View style={styles.promoOverlay}>
                      {item.titulo && (
                        <View style={[styles.promoBadge, { backgroundColor: item.color_badge_nombre || Colors.primary }]}>
                          <Text style={styles.promoBadgeText}>{item.titulo}</Text>
                        </View>
                      )}
                      {item.precio && (
                        <View style={[styles.promoBadge, { backgroundColor: item.color_badge_precio || Colors.success }]}>
                          <Text style={styles.promoBadgeText}>{item.precio}</Text>
                        </View>
                      )}
                      <TouchableOpacity
                        style={[styles.promoButton, { backgroundColor: item.color_boton || Colors.primary }]}
                        onPress={() => {
                          if (item.enlace_url) router.push(item.enlace_url as any);
                        }}
                      >
                        <Text style={styles.promoButtonText}>{item.texto_boton || 'Compra ahora'}</Text>
                        <FontAwesome name="arrow-right" size={10} color="#FFF" />
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>
                );
              }}
              scrollEnabled={true}
              nestedScrollEnabled={true}
            />
          </>
        )}

        {/* 6. Productos Destacados / Recomendado para ti */}
        {featuredList.length > 0 && (
          <>
            <SectionHeader
              title="Recomendado para ti"
              onSeeAll={() => router.push('/search?orden=destacados' as any)}
            />
            <FlatList
              data={featuredList.slice(0, 10)}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
              keyExtractor={(item: any) => String(item.id)}
              renderItem={({ item }) => <ProductCard product={item} />}
              scrollEnabled={true}
              nestedScrollEnabled={true}
            />
          </>
        )}

        {/* 7. Ofertas Especiales (Banner imagen + carrusel de productos) */}
        {bannerOfertaData && (
          <>
            <SectionHeader title="Ofertas Especiales" onSeeAll={() => router.push('/search?orden=ofertas' as any)} />
            <View style={styles.ofertasEspecialesContainer}>
              {/* Productos carousel */}
              {bannerOfertaProductos.length > 0 && (
                <FlatList
                  data={bannerOfertaProductos}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingHorizontal: 8, gap: 10 }}
                  keyExtractor={(item: any) => String(item.id)}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={[styles.ofertaProductCard, { backgroundColor: theme.surface }]}
                      onPress={() => router.push(`/product/${item.producto_id || item.id}` as any)}
                      activeOpacity={0.8}
                    >
                      {/* Discount badge */}
                      {item.descuento_porcentaje > 0 && (
                        <View style={styles.discountBadge}>
                          <Text style={styles.discountBadgeText}>-{item.descuento_porcentaje}%</Text>
                        </View>
                      )}
                      <Image
                        source={{ uri: getImageUri(item.imagen_principal || item.imagen_url || item.imagen) }}
                        style={styles.ofertaProductImage}
                        resizeMode="contain"
                      />
                      <View style={styles.ofertaProductInfo}>
                        <Text style={[styles.ofertaProductName, { color: theme.text }]} numberOfLines={2}>
                          {item.nombre}
                        </Text>
                        <Text style={styles.ofertaProductStock}>
                          Stock: {item.stock} unidades
                        </Text>
                        {item.precio && (
                          <Text style={styles.ofertaOriginalPrice}>
                            S/ {Number(item.precio).toFixed(2)}
                          </Text>
                        )}
                        <Text style={styles.ofertaDiscountPrice}>
                          S/ {Number(item.precio_con_descuento || item.precio_oferta || item.precio).toFixed(2)}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  )}
                  scrollEnabled={true}
                  nestedScrollEnabled={true}
                />
              )}
            </View>
          </>
        )}

        {/* Fallback: si no hay bannerOferta, mostrar ofertas simples */}
        {!bannerOfertaData && ofertasList.length > 0 && (
          <>
            <SectionHeader
              title="Ofertas"
              onSeeAll={() => router.push('/search?orden=ofertas' as any)}
            />
            <FlatList
              data={ofertasList.slice(0, 10)}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
              keyExtractor={(item: any) => String(item.id)}
              renderItem={({ item }) => <ProductCard product={item} />}
              scrollEnabled={true}
              nestedScrollEnabled={true}
            />
          </>
        )}

        {/* 8. Banner Horizontal - Debajo de Ofertas Especiales */}
        {bannerDebajoOfertas && (
          <View style={styles.bannerHorizSection}>
            <Image
              source={{ uri: getImageUri(bannerDebajoOfertas.imagen_url || bannerDebajoOfertas.imagen) }}
              style={styles.bannerHorizontal}
              resizeMode="cover"
            />
          </View>
        )}

        {/* Fallback: banners horizontales sin posicion */}
        {bannerHorizFallback.length > 0 && (
          <FlatList
            data={bannerHorizFallback}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 12, marginVertical: 12 }}
            keyExtractor={(item: any) => String(item.id)}
            renderItem={({ item }) => (
              <Image
                source={{ uri: getImageUri(item.imagen_url || item.imagen) }}
                style={styles.bannerHorizontal}
                resizeMode="cover"
              />
            )}
          />
        )}

        {/* 9. Todos los productos */}
        <SectionHeader
          title="Productos"
          onSeeAll={() => router.push('/(tabs)/shop' as any)}
        />
        {products.isLoading ? (
          <ActivityIndicator style={styles.loader} color={Colors.primary} />
        ) : productList.length > 0 ? (
          <View style={styles.productGrid}>
            {productList.slice(0, 8).map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </View>
        ) : (
          <View style={styles.emptySection}>
            <FontAwesome name="wifi" size={32} color={theme.textMuted} />
            <Text style={[styles.emptyText, { color: theme.textMuted }]}>
              No se pudieron cargar los productos
            </Text>
          </View>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerBlock: {
    paddingBottom: 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 8,
  },
  headerIcons: { flexDirection: 'row', gap: 0 },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addressBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 4,
    gap: 6,
  },
  addressText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.9)',
  },
  horizontalList: { paddingHorizontal: 16, gap: 12 },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  loader: { marginVertical: 20 },
  bottomSpacer: { height: 8 },
  emptySection: { padding: 40, alignItems: 'center', gap: 10 },
  emptyText: { fontSize: 14, textAlign: 'center' },

  // Banner Horizontal
  bannerHorizSection: {
    paddingHorizontal: 16,
    marginVertical: 12,
  },
  bannerHorizontal: {
    width: SCREEN_WIDTH - 32,
    height: 120,
    borderRadius: 12,
  },

  // Banners Promocionales
  promoCard: {
    width: 180,
    height: 220,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  promoImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  promoOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 12,
    gap: 6,
  },
  promoBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  promoBadgeText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
  },
  promoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'center',
    marginTop: 4,
  },
  promoButtonText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },

  // Ofertas Especiales
  ofertasEspecialesContainer: {
    marginBottom: 8,
  },
  ofertaBannerImage: {
    width: SCREEN_WIDTH - 32,
    height: 160,
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  ofertaProductCard: {
    width: 150,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    position: 'relative',
  },
  ofertaProductImage: {
    width: 150,
    height: 130,
    backgroundColor: '#F8F8F8',
  },
  ofertaProductInfo: {
    padding: 10,
  },
  ofertaProductName: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  ofertaProductStock: {
    fontSize: 10,
    color: '#666',
    marginBottom: 4,
  },
  ofertaOriginalPrice: {
    fontSize: 12,
    color: '#999',
    textDecorationLine: 'line-through',
  },
  ofertaDiscountPrice: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.success,
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: Colors.danger,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    zIndex: 1,
  },
  discountBadgeText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
  },
});
