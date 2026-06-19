import React, { useCallback, useEffect, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useAuthStore from '../stores/authStore';
import useServiceStore from '../stores/serviceStore';
import useBookingStore from '../stores/bookingStore';
import { computeCustomerStats } from '../utils/bookings';
import { getServiceIcon } from '../utils/icons';
import { useTheme, SIZES } from '../theme';
import { HomeShimmer } from '../components/Shimmer';

const WORDS = ['Technician', 'Electrician', 'Plumber', 'Appliance\u00A0expert', 'Battery\u00A0specialist', 'Geyser\u00A0expert'];

export default function HomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const styles = getStyles(colors);

  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);

  const services = useServiceStore((s) => s.services);
  const partners = useServiceStore((s) => s.partners);
  const searchQuery = useServiceStore((s) => s.searchQuery);
  const isLoading = useServiceStore((s) => s.isLoading);
  const partnersLoading = useServiceStore((s) => s.partnersLoading);
  const error = useServiceStore((s) => s.error);
  const fetchServices = useServiceStore((s) => s.fetchServices);
  const fetchPartners = useServiceStore((s) => s.fetchPartners);
  const setSearchQuery = useServiceStore((s) => s.setSearchQuery);

  const bookings = useBookingStore((s) => s.bookings);
  const fetchBookings = useBookingStore((s) => s.fetchBookings);
  const bookingsLoading = useBookingStore((s) => s.isLoading);

  const stats = computeCustomerStats(bookings);
  const [wordIndex, setWordIndex] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % WORDS.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const loadData = useCallback(async () => {
    const currentToken = useAuthStore.getState().token;
    await Promise.all([
      fetchServices(),
      fetchPartners(),
      currentToken ? fetchBookings() : Promise.resolve(),
    ]);
  }, [fetchServices, fetchPartners, fetchBookings]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadData();
    setIsRefreshing(false);
  };

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredServices = services.filter(
    (item) =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const popularServices = [...services]
    .sort((a, b) => b.base_price - a.base_price)
    .slice(0, 4);
  const displayCategories = filteredServices.length
    ? filteredServices.slice(0, 6)
    : services.slice(0, 6);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const goToCategory = (item) => {
    if (!token) {
      navigation.getParent()?.getParent()?.navigate('Auth', { screen: 'Login' });
      return;
    }
    if (user?.role === 'partner') return;
    navigation.navigate('Booking', {
      categoryName: item.name,
      basePrice: item.base_price,
    });
  };

  const loading = isLoading || partnersLoading || (token && bookingsLoading);
  const isInitialLoading = loading;

  return (
    <SafeAreaView style={[styles.safeArea, { paddingTop: insets.top }]}>
      {isInitialLoading ? (
        <HomeShimmer colors={colors} />
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: Math.max(insets.bottom + 20, SIZES.padding) },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={colors.textPrimary} />}
        >
        <View style={styles.headerRow}>
          <View style={styles.avatarTitleGroup}>
            <Text style={styles.smallText}>
              {greeting()}{user ? `, ${user.name?.split(' ')[0]}` : ''}
            </Text>
            <Text style={styles.title}>
              Need a{' '}
              <Text style={{ color: '#9ca3af', textDecorationLine: 'underline' }}>{WORDS[wordIndex]}</Text>
              ? We got you.
            </Text>
          </View>
        </View>


        {error ? (
          <View style={styles.errorRow}>
            <MaterialCommunityIcons name="alert-circle-outline" size={18} color={colors.error} />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={loadData}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {token && (
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.total}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.completed}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.active}</Text>
              <Text style={styles.statLabel}>Active</Text>
            </View>
          </View>
        )}

        <View style={styles.sectionHeaderAlt}>
          <Text style={styles.sectionTitle}>What do you need?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Services')}>
            <Text style={styles.viewAll}>See all</Text>
          </TouchableOpacity>
        </View>

        {displayCategories.length === 0 ? (
          <Text style={styles.emptyText}>No service categories available yet.</Text>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoryScroll}
            contentContainerStyle={styles.categoryRow}
          >
            {displayCategories.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.categoryItem}
                onPress={() => goToCategory(item)}
              >
                <View style={styles.categoryIconTile}>
                  <MaterialCommunityIcons
                    name={getServiceIcon(item.icon_key)}
                    size={26}
                    color={colors.textPrimary}
                  />
                </View>
                <Text style={styles.categoryItemName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.categoryItemPrice}>From ₹{item.base_price}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {popularServices.length > 0 && (
          <>
            <View style={styles.sectionHeaderAlt}>
              <Text style={styles.sectionTitle}>Featured services</Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.horizontalList}
              contentContainerStyle={{ paddingRight: 4 }}
            >
              {popularServices.map((item) => (
                <TouchableOpacity
                  key={`featured-${item.id}`}
                  style={styles.featuredCard}
                  onPress={() => goToCategory(item)}
                >
                  <MaterialCommunityIcons
                    name={getServiceIcon(item.icon_key)}
                    size={22}
                    color={colors.textPrimary}
                  />
                  <Text style={styles.featuredName} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.featuredPrice}>₹{item.base_price}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </>
        )}

        <View style={styles.sectionHeaderAlt}>
          <Text style={styles.sectionTitle}>Recommended providers</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Services')}>
            <Text style={styles.viewAll}>View all</Text>
          </TouchableOpacity>
        </View>

        {partners.length === 0 ? (
          <Text style={styles.emptyText}>No providers available right now.</Text>
        ) : (
          <View style={styles.providerList}>
            {partners.slice(0, 5).map((provider, index) => (
              <View
                key={provider.id}
                style={[
                  styles.providerRow,
                  index === Math.min(partners.length, 5) - 1 && styles.providerRowLast,
                ]}
              >
                <View style={styles.providerAvatar}>
                  <MaterialCommunityIcons name="account-tie" size={24} color={colors.textPrimary} />
                </View>
                <View style={styles.providerInfo}>
                  <Text style={styles.providerName}>{provider.name}</Text>
                  <Text style={styles.providerMeta}>
                    {provider.partner_profile?.service_category || 'Service Provider'} ·{' '}
                    {provider.partner_profile?.rating ?? '—'}★
                  </Text>
                </View>
                <Text style={styles.providerPrice}>
                  ₹{provider.partner_profile?.hourly_rate ?? '—'}/hr
                </Text>
              </View>
            ))}
          </View>
        )}

        <TouchableOpacity style={styles.heroButton} onPress={() => navigation.navigate('Services')}>
          <Text style={styles.heroButtonText}>Browse all services</Text>
          <MaterialCommunityIcons name="arrow-right" size={18} color={colors.background} />
        </TouchableOpacity>
      </ScrollView>
      )}
    </SafeAreaView>
  );
}

const getStyles = (colors) =>
  StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: colors.background },
    content: { paddingHorizontal: SIZES.padding, paddingTop: 16 },

    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 22,
    },
    avatarTitleGroup: { flex: 1, marginRight: 8 },
    smallText: { color: colors.textSecondary, fontSize: 14, marginBottom: 4 },
    title: { color: colors.textPrimary, fontSize: 26, fontWeight: '700', lineHeight: 33 },
    avatarButton: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.surface,
      justifyContent: 'center',
      alignItems: 'center',
    },

    searchRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
    searchBox: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: 999,
      paddingHorizontal: 16,
      paddingVertical: 13,
    },
    searchInput: { marginLeft: 10, flex: 1, color: colors.textPrimary, fontSize: 15 },
    notificationButton: {
      width: 48,
      height: 48,
      marginLeft: 10,
      borderRadius: 24,
      backgroundColor: colors.surface,
      justifyContent: 'center',
      alignItems: 'center',
    },

    statsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 16,
      marginBottom: 18,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: colors.border,
    },
    statItem: { flex: 1, alignItems: 'center' },
    statDivider: { width: 1, height: 28, backgroundColor: colors.border },
    statNumber: { fontSize: 19, fontWeight: '700', color: colors.textPrimary, marginBottom: 2 },
    statLabel: { color: colors.textSecondary, fontSize: 12 },

    sectionHeaderAlt: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 14,
      marginTop: 8,
    },
    sectionTitle: { color: colors.textPrimary, fontSize: 19, fontWeight: '700' },
    viewAll: { color: colors.textSecondary, fontWeight: '600', fontSize: 13 },
    loadingContainer: { height: 120, justifyContent: 'center', alignItems: 'center', marginBottom: 18 },

    categoryScroll: { marginBottom: 22 },
    categoryRow: { paddingRight: 8 },
    categoryItem: { width: 84, marginRight: 18, alignItems: 'center' },
    categoryIconTile: {
      width: 64,
      height: 64,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 8,
    },
    categoryItemName: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.textPrimary,
      textAlign: 'center',
    },
    categoryItemPrice: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },

    horizontalList: { marginBottom: 18 },
    featuredCard: {
      backgroundColor: colors.background,
      borderRadius: SIZES.radius,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 16,
      marginRight: 12,
      width: 132,
    },
    featuredName: { fontWeight: '700', color: colors.textPrimary, marginTop: 10, marginBottom: 4, fontSize: 13 },
    featuredPrice: { color: colors.textSecondary, fontWeight: '600', fontSize: 13 },

    providerList: {
      marginBottom: 20,
      borderTopWidth: 1,
      borderColor: colors.border,
    },
    providerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderColor: colors.border,
    },
    providerRowLast: { borderBottomWidth: 1 },
    providerAvatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.surface,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 14,
    },
    providerInfo: { flex: 1 },
    providerName: { color: colors.textPrimary, fontWeight: '700', marginBottom: 4 },
    providerMeta: { color: colors.textSecondary, fontSize: 13 },
    providerPrice: { color: colors.textPrimary, fontWeight: '700' },

    heroButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.textPrimary,
      paddingVertical: 16,
      borderRadius: 999,
      gap: 8,
    },
    heroButtonText: { color: colors.background, fontWeight: '700', fontSize: 15 },

    emptyText: { color: colors.textMuted, textAlign: 'center', marginBottom: 18, lineHeight: 22 },
    errorRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      marginBottom: 14,
      gap: 8,
      borderBottomWidth: 1,
      borderColor: colors.border,
    },
    errorText: { flex: 1, color: colors.error, fontSize: 13 },
    retryText: { color: colors.textPrimary, fontWeight: '700' },
  });