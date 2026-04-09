import React from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  Text,
  FlatList,
  RefreshControl,
  StatusBar,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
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
import FlashSaleBanner from '@/components/home/FlashSaleBanner';
import ProductCard from '@/components/ui/ProductCard';
import SearchBar from '@/components/ui/SearchBar';

export default function HomeScreen() {
  const theme = useTheme();
  const [searchText, setSearchText] = React.useState('');

  const banners = useQuery({ queryKey: ['banners'], queryFn: homeService.getBanners });
  const categories = useQuery({ queryKey: ['categories'], queryFn: productsService.getCategorias });
  const featured = useQuery({ queryKey: ['featured'], queryFn: productsService.getProductosDestacados });
  const flashSales = useQuery({ queryKey: ['flashSales'], queryFn: homeService.getOfertasFlashSales });
  const ofertas = useQuery({ queryKey: ['ofertas'], queryFn: homeService.getProductosEnOferta });

  const isLoading = banners.isLoading && categories.isLoading && featured.isLoading;

  const handleRefresh = () => {
    banners.refetch();
    categories.refetch();
    featured.refetch();
    flashSales.refetch();
    ofertas.refetch();
  };

  const handleSearch = () => {
    if (searchText.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchText)}`);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.surface }]}>
        <View>
          <Text style={[styles.greeting, { color: theme.textSecondary }]}>Bienvenido a</Text>
          <Text style={[styles.storeName, { color: theme.text }]}>MarketPro</Text>
        </View>
        <TouchableOpacity
          style={[styles.notifBtn, { backgroundColor: theme.background }]}
          onPress={() => router.push('/cart/index')}
        >
          <FontAwesome name="bell-o" size={20} color={theme.text} />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <SearchBar
        value={searchText}
        onChangeText={setSearchText}
        onSubmit={handleSearch}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={handleRefresh} tintColor={Colors.primary} />
        }
      >
        {/* Banners */}
        {banners.data && <BannerCarousel banners={banners.data} />}

        {/* Categorias */}
        {categories.data && <CategoryList categories={categories.data} />}

        {/* Flash Sale */}
        {flashSales.data?.fecha_fin && (
          <>
            <FlashSaleBanner endDate={flashSales.data.fecha_fin} />
            {flashSales.data.productos?.length > 0 && (
              <FlatList
                data={flashSales.data.productos.slice(0, 6)}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalList}
                keyExtractor={(item: any) => String(item.id)}
                renderItem={({ item }) => <ProductCard product={item} />}
              />
            )}
          </>
        )}

        {/* Productos Destacados */}
        <SectionHeader
          title="Destacados"
          onSeeAll={() => router.push('/search?orden=destacados')}
        />
        {featured.isLoading ? (
          <ActivityIndicator style={styles.loader} color={Colors.primary} />
        ) : (
          <View style={styles.productGrid}>
            {(featured.data?.data || featured.data || []).slice(0, 6).map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </View>
        )}

        {/* Ofertas */}
        {ofertas.data?.length > 0 && (
          <>
            <SectionHeader
              title="Ofertas del dia"
              onSeeAll={() => router.push('/search?orden=ofertas')}
            />
            <FlatList
              data={ofertas.data.slice(0, 8)}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
              keyExtractor={(item: any) => String(item.id)}
              renderItem={({ item }) => <ProductCard product={item} />}
            />
          </>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  greeting: { fontSize: 13 },
  storeName: { fontSize: 22, fontWeight: '800' },
  notifBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  horizontalList: { paddingHorizontal: 16, gap: 12 },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  loader: { marginVertical: 20 },
  bottomSpacer: { height: 30 },
});
