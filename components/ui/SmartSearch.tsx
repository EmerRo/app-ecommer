import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  Keyboard,
  Dimensions,
  Modal,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/hooks/useThemeColor';
import Colors from '@/constants/Colors';
import { productsService } from '@/services/products.service';
import { API_BASE_URL } from '@/services/api';

const STORAGE_KEY = 'search_history';
const MAX_HISTORY = 10;
const { width } = Dimensions.get('window');

export default function SmartSearch() {
  const theme = useTheme();
  const inputRef = useRef<TextInput>(null);
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Cargar historial
  useEffect(() => {
    loadHistory();
  }, []);

  // Debounce busqueda
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    setIsSearching(true);
    const timer = setTimeout(() => {
      searchProducts(query.trim());
    }, 400);
    return () => clearTimeout(timer);
  }, [query]);

  const loadHistory = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) setHistory(JSON.parse(stored));
    } catch {}
  };

  const saveToHistory = async (term: string) => {
    try {
      const trimmed = term.trim();
      if (!trimmed) return;
      const updated = [trimmed, ...history.filter((h) => h !== trimmed)].slice(0, MAX_HISTORY);
      setHistory(updated);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  };

  const clearHistory = async () => {
    setHistory([]);
    await AsyncStorage.removeItem(STORAGE_KEY);
  };

  const removeFromHistory = async (term: string) => {
    const updated = history.filter((h) => h !== term);
    setHistory(updated);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const searchProducts = async (term: string) => {
    try {
      const data = await productsService.getProductosPublicos({ buscar: term, per_page: 6 });
      const list = data?.productos || data?.data || (Array.isArray(data) ? data : []);
      setSuggestions(list.slice(0, 6));
    } catch {
      setSuggestions([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSubmit = (term?: string) => {
    const searchTerm = (term || query).trim();
    if (!searchTerm) return;
    saveToHistory(searchTerm);
    setIsOpen(false);
    setQuery('');
    Keyboard.dismiss();
    router.push(`/search?q=${encodeURIComponent(searchTerm)}&nombre=${encodeURIComponent(searchTerm)}` as any);
  };

  const handleProductPress = (product: any) => {
    saveToHistory(product.nombre);
    setIsOpen(false);
    setQuery('');
    Keyboard.dismiss();
    router.push(`/product/${product.id}`);
  };

  const openSearch = () => {
    setIsOpen(true);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const closeSearch = () => {
    setIsOpen(false);
    setQuery('');
    setSuggestions([]);
    Keyboard.dismiss();
  };

  const getImageUri = (product: any) => {
    const raw = product.imagen_url || product.imagen_principal || product.imagen;
    if (!raw || raw.includes('placeholder')) return undefined;
    if (raw.startsWith('http')) return raw;
    return `${API_BASE_URL.replace('/api', '')}/storage/${raw}`;
  };

  const precio = (product: any) => {
    return Number(product.precio ?? product.precio_venta ?? 0) || 0;
  };

  // Barra de busqueda visible (no editable, solo abre el modal)
  const SearchTrigger = () => (
    <TouchableOpacity
      style={styles.triggerBar}
      onPress={openSearch}
      activeOpacity={0.8}
    >
      <FontAwesome name="search" size={15} color="#999" />
      <Text style={styles.triggerText}>Buscar en Magus</Text>
    </TouchableOpacity>
  );

  return (
    <>
      <SearchTrigger />

      <Modal visible={isOpen} animationType="slide" statusBarTranslucent>
        <View style={[styles.modal, { backgroundColor: theme.background }]}>
          {/* Header con input */}
          <View style={styles.searchHeader}>
            <TouchableOpacity onPress={closeSearch} style={styles.backBtn}>
              <FontAwesome name="arrow-left" size={18} color="#FFF" />
            </TouchableOpacity>
            <View style={styles.inputContainer}>
              <FontAwesome name="search" size={14} color="#999" />
              <TextInput
                ref={inputRef}
                style={[styles.input, { color: theme.text }]}
                value={query}
                onChangeText={setQuery}
                placeholder="Buscar productos, marcas..."
                placeholderTextColor={theme.textMuted}
                returnKeyType="search"
                onSubmitEditing={() => handleSubmit()}
                autoFocus
              />
              {query.length > 0 && (
                <TouchableOpacity onPress={() => { setQuery(''); setSuggestions([]); }}>
                  <FontAwesome name="times-circle" size={16} color={theme.textMuted} />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Contenido */}
          {query.trim().length === 0 ? (
            // Busquedas recientes
            <View style={styles.content}>
              {history.length > 0 && (
                <>
                  <View style={styles.sectionHeader}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>Busquedas recientes</Text>
                    <TouchableOpacity onPress={clearHistory}>
                      <Text style={[styles.clearText, { color: Colors.primary }]}>Borrar todo</Text>
                    </TouchableOpacity>
                  </View>
                  {history.map((item, i) => (
                    <TouchableOpacity
                      key={i}
                      style={styles.historyItem}
                      onPress={() => { setQuery(item); handleSubmit(item); }}
                    >
                      <FontAwesome name="clock-o" size={16} color={theme.textMuted} />
                      <Text style={[styles.historyText, { color: theme.text }]} numberOfLines={1}>
                        {item}
                      </Text>
                      <TouchableOpacity
                        onPress={() => removeFromHistory(item)}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      >
                        <FontAwesome name="times" size={14} color={theme.textMuted} />
                      </TouchableOpacity>
                    </TouchableOpacity>
                  ))}
                </>
              )}

              {history.length === 0 && (
                <View style={styles.emptyHistory}>
                  <FontAwesome name="search" size={40} color={theme.textMuted} />
                  <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                    Busca productos, marcas o categorias
                  </Text>
                </View>
              )}
            </View>
          ) : (
            // Sugerencias de productos
            <FlatList
              data={suggestions}
              keyExtractor={(item) => String(item.id)}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.suggestionsContainer}
              ListHeaderComponent={
                query.trim().length >= 2 ? (
                  <TouchableOpacity
                    style={[styles.searchAllBtn, { backgroundColor: Colors.primary + '10' }]}
                    onPress={() => handleSubmit()}
                  >
                    <FontAwesome name="search" size={14} color={Colors.primary} />
                    <Text style={[styles.searchAllText, { color: Colors.primary }]}>
                      Buscar "{query.trim()}"
                    </Text>
                    <FontAwesome name="chevron-right" size={12} color={Colors.primary} />
                  </TouchableOpacity>
                ) : null
              }
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.suggestionItem} onPress={() => handleProductPress(item)}>
                  {getImageUri(item) ? (
                    <Image source={{ uri: getImageUri(item) }} style={styles.suggestionImage} resizeMode="cover" />
                  ) : (
                    <View style={[styles.suggestionImage, styles.suggestionPlaceholder]}>
                      <FontAwesome name="image" size={16} color={theme.textMuted} />
                    </View>
                  )}
                  <View style={styles.suggestionInfo}>
                    <Text style={[styles.suggestionName, { color: theme.text }]} numberOfLines={2}>
                      {item.nombre}
                    </Text>
                    <Text style={styles.suggestionPrice}>S/ {precio(item).toFixed(2)}</Text>
                    {item.categoria && (
                      <Text style={[styles.suggestionCategory, { color: theme.textMuted }]}>
                        {item.categoria}
                      </Text>
                    )}
                  </View>
                  <FontAwesome name="chevron-right" size={12} color={theme.textMuted} />
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                isSearching ? (
                  <View style={styles.emptyHistory}>
                    <Text style={[styles.emptyText, { color: theme.textMuted }]}>Buscando...</Text>
                  </View>
                ) : query.trim().length >= 2 ? (
                  <View style={styles.emptyHistory}>
                    <FontAwesome name="inbox" size={40} color={theme.textMuted} />
                    <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                      No se encontraron productos
                    </Text>
                  </View>
                ) : null
              }
            />
          )}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  triggerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 14,
    height: 36,
    marginLeft: 12,
    marginRight: 6,
    marginVertical: 4,
    gap: 8,
    flex: 1,
  },
  triggerText: { fontSize: 14, color: '#999' },
  modal: { flex: 1 },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 50,
    paddingBottom: 12,
    gap: 10,
    backgroundColor: Colors.primary,
  },
  backBtn: { padding: 6 },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 14,
    height: 42,
    gap: 8,
  },
  input: { flex: 1, fontSize: 15 },
  content: { flex: 1, paddingHorizontal: 16, paddingTop: 16 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  clearText: { fontSize: 13, fontWeight: '600' },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  historyText: { flex: 1, fontSize: 14 },
  emptyHistory: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingTop: 80,
  },
  emptyText: { fontSize: 14, textAlign: 'center' },
  suggestionsContainer: { paddingHorizontal: 16, paddingTop: 8 },
  searchAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginBottom: 8,
    gap: 10,
  },
  searchAllText: { flex: 1, fontSize: 14, fontWeight: '600' },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E9ECEF',
    gap: 12,
  },
  suggestionImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
  },
  suggestionPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  suggestionInfo: { flex: 1 },
  suggestionName: { fontSize: 13, fontWeight: '500', lineHeight: 18 },
  suggestionPrice: { fontSize: 14, fontWeight: '700', color: Colors.primary, marginTop: 2 },
  suggestionCategory: { fontSize: 11, marginTop: 1 },
});
