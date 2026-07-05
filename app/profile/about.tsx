import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';

import { useTheme } from '@/hooks/useThemeColor';
import Colors from '@/constants/Colors';

const VALORES = [
  {
    icon: 'shield' as const,
    title: 'Confianza',
    desc: 'Cada compra esta protegida. Garantizamos transacciones seguras y productos de calidad verificada.',
  },
  {
    icon: 'rocket' as const,
    title: 'Innovacion',
    desc: 'Buscamos constantemente nuevas formas de mejorar tu experiencia de compra con tecnologia de vanguardia.',
  },
  {
    icon: 'users' as const,
    title: 'Comunidad',
    desc: 'Conectamos compradores y vendedores creando un ecosistema comercial justo y transparente.',
  },
  {
    icon: 'heart' as const,
    title: 'Compromiso',
    desc: 'Nos dedicamos a ofrecer el mejor servicio, con atencion personalizada y soporte en cada paso.',
  },
];

const STATS = [
  { number: '10K+', label: 'Clientes felices' },
  { number: '5K+', label: 'Productos' },
  { number: '500+', label: 'Marcas' },
  { number: '99%', label: 'Satisfaccion' },
];

export default function AboutScreen() {
  const theme = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <FontAwesome name="arrow-left" size={20} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Quienes Somos</Text>
        <View style={{ width: 20 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.logoRow}>
            <Text style={styles.logoE}>E</Text>
            <Text style={styles.logoCommerce}>COMMERCE</Text>
          </View>
          <Text style={styles.logoMagus}>MAGUS</Text>
          <Text style={[styles.heroTagline, { color: theme.textSecondary }]}>
            Tu marketplace de confianza
          </Text>
        </View>

        {/* Nuestra Historia */}
        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <View style={styles.sectionHeader}>
            <FontAwesome name="book" size={20} color={Colors.primary} />
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Nuestra Historia</Text>
          </View>
          <Text style={[styles.paragraph, { color: theme.textSecondary }]}>
            Magus Ecommerce nacio con una vision clara: transformar la experiencia de compra en linea en Peru.
            Desde nuestros inicios, nos propusimos crear una plataforma donde la calidad, la confianza y la
            accesibilidad fueran los pilares fundamentales.
          </Text>
          <Text style={[styles.paragraph, { color: theme.textSecondary }]}>
            Lo que empezo como un pequeno emprendimiento digital se ha convertido en un marketplace integral
            que conecta a miles de compradores con las mejores marcas y vendedores del mercado. Cada dia
            trabajamos para hacer que tu experiencia de compra sea mas rapida, segura y satisfactoria.
          </Text>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          {STATS.map((stat, i) => (
            <View key={i} style={[styles.statCard, { backgroundColor: theme.surface }]}>
              <Text style={[styles.statNumber, { color: Colors.primary }]}>{stat.number}</Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Mision y Vision */}
        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <View style={styles.sectionHeader}>
            <FontAwesome name="bullseye" size={20} color={Colors.accent} />
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Nuestra Mision</Text>
          </View>
          <Text style={[styles.paragraph, { color: theme.textSecondary }]}>
            Democratizar el comercio electronico ofreciendo una plataforma accesible, segura y eficiente
            donde cada persona pueda encontrar lo que necesita al mejor precio, con la garantia de un
            servicio excepcional.
          </Text>
        </View>

        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <View style={styles.sectionHeader}>
            <FontAwesome name="eye" size={20} color={Colors.secondary} />
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Nuestra Vision</Text>
          </View>
          <Text style={[styles.paragraph, { color: theme.textSecondary }]}>
            Ser el marketplace lider en Peru, reconocido por la innovacion tecnologica, la calidad de
            nuestros productos y la confianza que generamos en cada transaccion. Aspiramos a ser la
            primera opcion de compra para millones de peruanos.
          </Text>
        </View>

        {/* Valores */}
        <View style={styles.valoresSection}>
          <Text style={[styles.valoresTitleMain, { color: theme.text }]}>Nuestros Valores</Text>
          {VALORES.map((valor, i) => (
            <View key={i} style={[styles.valorCard, { backgroundColor: theme.surface }]}>
              <View style={[styles.valorIconContainer, { backgroundColor: Colors.primary + '15' }]}>
                <FontAwesome name={valor.icon} size={22} color={Colors.primary} />
              </View>
              <View style={styles.valorContent}>
                <Text style={[styles.valorTitle, { color: theme.text }]}>{valor.title}</Text>
                <Text style={[styles.valorDesc, { color: theme.textSecondary }]}>{valor.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Por que elegirnos */}
        <View style={[styles.section, { backgroundColor: Colors.primary }]}>
          <Text style={styles.whyTitle}>Por que elegirnos?</Text>
          <View style={styles.whyList}>
            <View style={styles.whyItem}>
              <FontAwesome name="check-circle" size={16} color="#FFF" />
              <Text style={styles.whyText}>Envios a todo el Peru con seguimiento en tiempo real</Text>
            </View>
            <View style={styles.whyItem}>
              <FontAwesome name="check-circle" size={16} color="#FFF" />
              <Text style={styles.whyText}>Pagos seguros con multiples metodos de pago</Text>
            </View>
            <View style={styles.whyItem}>
              <FontAwesome name="check-circle" size={16} color="#FFF" />
              <Text style={styles.whyText}>Atencion al cliente 24/7 por WhatsApp y correo</Text>
            </View>
            <View style={styles.whyItem}>
              <FontAwesome name="check-circle" size={16} color="#FFF" />
              <Text style={styles.whyText}>Garantia de devolucion en todos nuestros productos</Text>
            </View>
            <View style={styles.whyItem}>
              <FontAwesome name="check-circle" size={16} color="#FFF" />
              <Text style={styles.whyText}>Ofertas y descuentos exclusivos para usuarios de la app</Text>
            </View>
          </View>
        </View>

        {/* Contacto */}
        <View style={[styles.section, { backgroundColor: theme.surface }]}>
          <View style={styles.sectionHeader}>
            <FontAwesome name="map-marker" size={20} color={Colors.danger} />
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Contacto</Text>
          </View>
          <View style={styles.contactList}>
            <TouchableOpacity
              style={styles.contactItem}
              onPress={() => Linking.openURL('https://wa.me/51999999999')}
            >
              <FontAwesome name="whatsapp" size={20} color="#25D366" />
              <Text style={[styles.contactText, { color: theme.text }]}>+51 999 999 999</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.contactItem}
              onPress={() => Linking.openURL('mailto:contacto@magus-ecommerce.com')}
            >
              <FontAwesome name="envelope" size={18} color={Colors.primary} />
              <Text style={[styles.contactText, { color: theme.text }]}>contacto@magus-ecommerce.com</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.contactItem}
              onPress={() => Linking.openURL('https://www.magus-ecommerce.com')}
            >
              <FontAwesome name="globe" size={20} color={Colors.secondary} />
              <Text style={[styles.contactText, { color: theme.text }]}>www.magus-ecommerce.com</Text>
            </TouchableOpacity>
            <View style={styles.contactItem}>
              <FontAwesome name="map-pin" size={18} color={Colors.accent} />
              <Text style={[styles.contactText, { color: theme.text }]}>Arequipa, Peru</Text>
            </View>
          </View>
        </View>

        {/* Redes sociales */}
        <View style={styles.socialSection}>
          <Text style={[styles.socialTitle, { color: theme.textSecondary }]}>Siguenos en</Text>
          <View style={styles.socialRow}>
            <TouchableOpacity style={[styles.socialBtn, { backgroundColor: '#1877F2' }]}>
              <FontAwesome name="facebook" size={20} color="#FFF" />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.socialBtn, { backgroundColor: '#E4405F' }]}>
              <FontAwesome name="instagram" size={20} color="#FFF" />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.socialBtn, { backgroundColor: '#FF0000' }]}>
              <FontAwesome name="youtube-play" size={20} color="#FFF" />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.socialBtn, { backgroundColor: '#0077B5' }]}>
              <FontAwesome name="linkedin" size={20} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.textMuted }]}>
            Hecho con amor en Peru
          </Text>
          <Text style={[styles.footerCopy, { color: theme.textMuted }]}>
            2024 - 2026 Magus Ecommerce. Todos los derechos reservados.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: { fontSize: 18, fontWeight: '700' },

  // Hero
  hero: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  logoE: {
    fontSize: 36,
    fontWeight: '900',
    color: '#FF8C00',
  },
  logoCommerce: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FF8C00',
    letterSpacing: 2,
  },
  logoMagus: {
    fontSize: 40,
    fontWeight: '900',
    color: '#333',
    letterSpacing: 6,
    marginTop: -2,
  },
  heroTagline: {
    fontSize: 14,
    marginTop: 8,
    fontStyle: 'italic',
  },

  // Sections
  section: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 14,
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  paragraph: {
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 8,
  },

  // Stats
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 10,
  },
  statCard: {
    width: '47%',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '900',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
  },

  // Valores
  valoresSection: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  valoresTitleMain: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 14,
    textAlign: 'center',
  },
  valorCard: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    gap: 14,
    alignItems: 'center',
  },
  valorIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valorContent: {
    flex: 1,
  },
  valorTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  valorDesc: {
    fontSize: 13,
    lineHeight: 19,
  },

  // Why us
  whyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFF',
    marginBottom: 16,
  },
  whyList: {
    gap: 12,
  },
  whyItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  whyText: {
    color: '#FFF',
    fontSize: 14,
    flex: 1,
    lineHeight: 20,
  },

  // Contact
  contactList: {
    gap: 14,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  contactText: {
    fontSize: 14,
  },

  // Social
  socialSection: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  socialTitle: {
    fontSize: 14,
    marginBottom: 12,
  },
  socialRow: {
    flexDirection: 'row',
    gap: 14,
  },
  socialBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Footer
  footer: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingBottom: 40,
  },
  footerText: {
    fontSize: 13,
  },
  footerCopy: {
    fontSize: 11,
    marginTop: 4,
  },
});
