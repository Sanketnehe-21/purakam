import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import apiClient from '../services/api';
import { COLORS, SIZES, SHADOW } from '../theme';

const QUICK_ACTIONS = [
  { id: 'book', label: 'Book service', icon: 'flash', bg: '#fef3c7' },
  { id: 'schedule', label: 'Schedule', icon: 'calendar-clock', bg: '#dbeafe' },
  { id: 'offers', label: 'Offers', icon: 'tag-percent', bg: '#dcfce7' },
  { id: 'support', label: 'Help', icon: 'headset', bg: '#fedae3' },
];

const FEATURED_PROVIDERS = [
  { id: '1', name: 'Rajesh Electrician', category: 'Electrician', rating: '4.9', price: '₹199/hr' },
  { id: '2', name: 'Meera AC Repair', category: 'AC Specialist', rating: '4.8', price: '₹249/hr' },
  { id: '3', name: 'Vikram Inverter', category: 'Inverter Expert', rating: '4.7', price: '₹229/hr' },
];

export default function HomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [services, setServices] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get('/services');
      setServices(response.data || []);
    } catch (error) {
      console.log('Fetch services error', error?.message || error);
    } finally {
      setLoading(false);
    }
  };

  const filteredServices = services.filter((item) =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.description.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const topServices = filteredServices.length ? filteredServices.slice(0, 4) : services.slice(0, 4);

  return (
    <SafeAreaView style={[styles.safeArea, { paddingTop: insets.top }]}> 
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom + 20, SIZES.padding), flexGrow: 1 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerRow}>
          <View style={styles.avatarTitleGroup}>
            <Text style={styles.smallText}>Good afternoon</Text>
            <Text style={styles.title}>Need a technician? We got you.</Text>
          </View>
          <TouchableOpacity style={styles.avatarButton} onPress={() => navigation.navigate('Profile')}>
            <FontAwesome5 name="user-alt" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.heroCard}>
          <View style={styles.heroTextBlock}>
            <Text style={styles.heroTitle}>Fast home service, upfront pricing</Text>
            <Text style={styles.heroSubtitle}>Book electricians, AC experts, and inverter technicians in just a few taps.</Text>
            <TouchableOpacity style={styles.heroButton} onPress={() => navigation.navigate('Services')}>
              <Text style={styles.heroButtonText}>Browse services</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.heroIconWrapper}>
            <MaterialCommunityIcons name="lightning-bolt" size={32} color={COLORS.accentDark} />
          </View>
        </View>

        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <MaterialCommunityIcons name="magnify" size={22} color={COLORS.textSecondary} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search services"
              placeholderTextColor={COLORS.textMuted}
              style={styles.searchInput}
            />
          </View>
          <TouchableOpacity style={styles.notificationButton} onPress={() => navigation.navigate('MyBookings')}>
            <MaterialCommunityIcons name="bell-outline" size={24} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick actions</Text>
          <Text style={styles.sectionSubtitle}>Everything you need to book service fast.</Text>
        </View>

        <View style={styles.quickActionsRow}>
          {QUICK_ACTIONS.map((action) => (
            <TouchableOpacity key={action.id} style={[styles.quickAction, { backgroundColor: action.bg }]}>
              <MaterialCommunityIcons name={action.icon} size={22} color={COLORS.primary} />
              <Text style={styles.quickActionLabel}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.promotionalCard}>
          <View style={styles.promoBadge}>
            <Text style={styles.promoBadgeText}>Special deal</Text>
          </View>
          <Text style={styles.promoTitle}>Get ₹99 off on your first booking today</Text>
          <Text style={styles.promoSubtitle}>Limited time offer for new customers across Mumbai.</Text>
          <TouchableOpacity style={styles.promoAction} onPress={() => navigation.navigate('Services')}>
            <Text style={styles.promoActionText}>Redeem offer</Text>
            <MaterialCommunityIcons name="arrow-right" size={18} color="#111827" />
          </TouchableOpacity>
        </View>

        <View style={styles.sectionHeaderAlt}>
          <Text style={styles.sectionTitle}>Popular categories</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Services')}>
            <Text style={styles.viewAll}>See all</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.accent} />
          </View>
        ) : (
          <View style={styles.categoryGrid}>
            {topServices.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.categoryCard}
                onPress={() => navigation.navigate('Booking', { categoryName: item.name, basePrice: item.base_price })}
              >
                <View style={styles.categoryIcon}>
                  <MaterialCommunityIcons name="wrench" size={20} color={COLORS.accentDark} />
                </View>
                <Text style={styles.categoryName}>{item.name}</Text>
                <Text style={styles.categoryDescription}>{item.description}</Text>
                <Text style={styles.categoryPrice}>From ₹{item.base_price}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={styles.sectionHeaderAlt}>
          <Text style={styles.sectionTitle}>Why Purakam?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
            <Text style={styles.viewAll}>Learn more</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.featuresRow}>
          <View style={styles.featureItem}>
            <MaterialCommunityIcons name="shield-check" size={20} color={COLORS.accentDark} />
            <Text style={styles.featureText}>Verified technicians</Text>
          </View>
          <View style={styles.featureItem}>
            <MaterialCommunityIcons name="clock-fast" size={20} color={COLORS.accentDark} />
            <Text style={styles.featureText}>Fast arrival</Text>
          </View>
          <View style={styles.featureItem}>
            <MaterialCommunityIcons name="wallet" size={20} color={COLORS.accentDark} />
            <Text style={styles.featureText}>Transparent pricing</Text>
          </View>
        </View>

        <View style={styles.sectionHeaderAlt}>
          <Text style={styles.sectionTitle}>Featured pros</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Bookings')}>
            <Text style={styles.viewAll}>View all</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.providerList}>
          {FEATURED_PROVIDERS.map((provider) => (
            <View key={provider.id} style={styles.providerCard}>
              <View style={styles.providerAvatar}>
                <MaterialCommunityIcons name="account-tie" size={26} color={COLORS.primary} />
              </View>
              <View style={styles.providerInfo}>
                <Text style={styles.providerName}>{provider.name}</Text>
                <Text style={styles.providerMeta}>{provider.category} · {provider.rating}★</Text>
              </View>
              <Text style={styles.providerPrice}>{provider.price}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingHorizontal: SIZES.padding,
    paddingTop: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 22,
  },
  avatarTitleGroup: {
    flex: 1,
    marginRight: 8,
  },
  smallText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginBottom: 4,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 36,
  },
  avatarButton: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOW,
  },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 22,
    marginBottom: 18,
    ...SHADOW,
  },
  heroTextBlock: {
    flex: 1,
    paddingRight: 10,
  },
  heroTitle: {
    color: COLORS.textPrimary,
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 10,
  },
  heroSubtitle: {
    color: COLORS.textSecondary,
    lineHeight: 22,
    marginBottom: 16,
  },
  heroButton: {
    backgroundColor: COLORS.accent,
    paddingVertical: 14,
    borderRadius: SIZES.radius,
    alignItems: 'center',
  },
  heroButtonText: {
    color: '#111827',
    fontWeight: '700',
  },
  heroIconWrapper: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: '#fff7d6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchInput: {
    marginLeft: 12,
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: 16,
  },
  notificationButton: {
    width: 52,
    height: 52,
    marginLeft: 12,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionHeader: {
    marginBottom: 12,
  },
  sectionHeaderAlt: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '700',
  },
  sectionSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 4,
  },
  viewAll: {
    color: COLORS.accentDark,
    fontWeight: '700',
  },
  quickActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  quickAction: {
    width: '48%',
    minHeight: 92,
    borderRadius: SIZES.radius,
    padding: 16,
    justifyContent: 'space-between',
    ...SHADOW,
  },
  quickActionLabel: {
    marginTop: 10,
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  promotionalCard: {
    backgroundColor: COLORS.primary,
    borderRadius: SIZES.radius,
    padding: 22,
    marginBottom: 18,
    ...SHADOW,
  },
  promoBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 12,
  },
  promoBadgeText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },
  promoTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 10,
    lineHeight: 28,
  },
  promoSubtitle: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 18,
  },
  promoAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.accent,
    paddingVertical: 14,
    borderRadius: SIZES.radius,
  },
  promoActionText: {
    color: '#111827',
    fontWeight: '700',
    marginRight: 8,
  },
  loadingContainer: {
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  categoryCard: {
    width: '48%',
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#fef3c7',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  categoryDescription: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 12,
  },
  categoryPrice: {
    color: COLORS.accent,
    fontWeight: '700',
  },
  featuresRow: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 18,
    ...SHADOW,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureText: {
    marginLeft: 10,
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  providerList: {
    marginBottom: 20,
  },
  providerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW,
  },
  providerAvatar: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  providerInfo: {
    flex: 1,
  },
  providerName: {
    color: COLORS.textPrimary,
    fontWeight: '700',
    marginBottom: 4,
  },
  providerMeta: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
  providerPrice: {
    color: COLORS.accentDark,
    fontWeight: '700',
  },
});