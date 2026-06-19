import React, { useCallback, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import useServiceStore from '../stores/serviceStore';
import useAuthStore from '../stores/authStore';
import { getServiceIcon } from '../utils/icons';
import { useTheme, SIZES } from '../theme';
import Shimmer, { ServicesShimmer } from '../components/Shimmer';

export default function ServicesScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = getStyles(colors);

  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const user = useAuthStore((s) => s.user);

  const isLoading = useServiceStore((s) => s.isLoading);
  const partnersLoading = useServiceStore((s) => s.partnersLoading);
  const error = useServiceStore((s) => s.error);
  const searchQuery = useServiceStore((s) => s.searchQuery);
  const selectedCategory = useServiceStore((s) => s.selectedCategory);
  const partners = useServiceStore((s) => s.partners);
  const services = useServiceStore((s) => s.services);
  const fetchServices = useServiceStore((s) => s.fetchServices);
  const fetchPartners = useServiceStore((s) => s.fetchPartners);
  const setSearchQuery = useServiceStore((s) => s.setSearchQuery);
  const setSelectedCategory = useServiceStore((s) => s.setSelectedCategory);

  const filteredPartners = useMemo(() => {
    let result = [...partners];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.partner_profile?.bio && p.partner_profile.bio.toLowerCase().includes(q))
      );
    }
    // Default sort by rating
    result.sort((a, b) => (b.partner_profile?.rating || 0) - (a.partner_profile?.rating || 0));
    return result;
  }, [partners, searchQuery]);

  const loadData = useCallback(async () => {
    await fetchServices();
    await fetchPartners(selectedCategory || route?.params?.category || '');
  }, [fetchServices, fetchPartners, selectedCategory, route?.params?.category]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadData();
    setIsRefreshing(false);
  };

  useEffect(() => {
    if (route?.params?.searchQuery) {
      setSearchQuery(route.params.searchQuery);
    }
    if (route?.params?.category) {
      setSelectedCategory(route.params.category);
    }
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route?.params?.searchQuery, route?.params?.category]);

  const renderService = ({ item }) => (
    <TouchableOpacity
      key={item.id?.toString() || item.name}
      style={styles.box}
      activeOpacity={0.7}
      onPress={() => {
        if (!user) {
          navigation.getParent()?.getParent()?.navigate('Auth', { screen: 'Login' });
          return;
        }
        if (user.role === 'partner') return;
        navigation.navigate('Booking', { categoryName: item.name, basePrice: item.base_price });
      }}
    >
      <MaterialCommunityIcons name={getServiceIcon(item.icon_key)} size={32} color={colors.accent} />
      <Text style={styles.boxLabel}>{item.name}</Text>
    </TouchableOpacity>
  );

  const renderPartner = ({ item }) => (
    <View style={styles.partnerRow}>
      <View style={styles.partnerAvatar}>
        <MaterialCommunityIcons name="account-tie" size={22} color={colors.textPrimary} />
      </View>
      <View style={styles.partnerInfo}>
        <Text style={styles.partnerName}>{item.name}</Text>
        <Text style={styles.partnerMeta}>
          {item.partner_profile?.service_category} · {item.partner_profile?.rating}★ ·{' '}
          {item.partner_profile?.availability_status ? 'Online' : 'Offline'}
        </Text>
      </View>
      <Text style={styles.partnerRate}>₹{item.partner_profile?.hourly_rate}/hr</Text>
    </View>
  );

  const renderHeader = () => (
    <View>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Service Categories</Text>
        <Text style={styles.subtitle}>Choose a service and book a certified professional.</Text>
      </View>

      <View style={styles.categoriesGrid}>
        {services.map((item) => renderService({ item }))}
      </View>

      <View style={styles.footerDivider} />

      <View style={styles.providersHeaderRow}>
        <Text style={styles.sectionTitle}>Service Providers</Text>
      </View>

      <TextInput
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Search provider by name..."
        placeholderTextColor={colors.textMuted}
        style={styles.searchInput}
      />
    </View>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { paddingTop: insets.top }]}>
      {error ? (
        <View style={styles.errorRow}>
          <MaterialCommunityIcons name="alert-circle-outline" size={18} color={colors.error} />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={loadData}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {isLoading ? (
        <ServicesShimmer colors={colors} />
      ) : (
        <FlatList
          data={filteredPartners}
          keyExtractor={(item) => item.id?.toString()}
          contentContainerStyle={[
            styles.listContent,
            {
              paddingHorizontal: SIZES.padding,
              paddingBottom: Math.max(insets.bottom + 20, SIZES.padding),
            },
          ]}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={
            partnersLoading ? (
              <View style={{ gap: 14, marginTop: 12 }}>
                <Shimmer style={{ height: 60, borderRadius: 12 }} colors={colors} />
                <Shimmer style={{ height: 60, borderRadius: 12 }} colors={colors} />
              </View>
            ) : (
              <Text style={styles.emptyText}>No service providers found.</Text>
            )
          }
          renderItem={renderPartner}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={colors.textPrimary} />}
        />
      )}
    </SafeAreaView>
  );
}

const getStyles = (colors) =>
  StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: colors.background },
    headerRow: { marginBottom: 18, marginTop: 10 },
    title: { color: colors.textPrimary, fontSize: 26, fontWeight: '700', marginBottom: 6 },
    subtitle: { color: colors.textSecondary, fontSize: 15 },

    categoriesGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      marginTop: 4,
    },
    providersHeaderRow: {
      marginTop: 4,
      marginBottom: 6,
    },

    searchInput: {
      backgroundColor: colors.surface,
      borderRadius: 999,
      paddingHorizontal: 16,
      paddingVertical: 12,
      color: colors.textPrimary,
      marginBottom: 10,
      fontSize: 15,
    },

    gridRow: { justifyContent: 'space-between' },
    box: {
      width: '31%',
      minHeight: 105,
      backgroundColor: colors.surface,
      borderRadius: 18,
      marginBottom: 12,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 8,
      paddingVertical: 12,
    },
    boxLabel: {
      marginTop: 10,
      fontSize: 12,
      fontWeight: '700',
      color: colors.textPrimary,
      textAlign: 'center',
    },

    emptyText: { textAlign: 'center', color: colors.textMuted, marginTop: 40 },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    listContent: { paddingBottom: 24 },
    partnersSection: { marginBottom: 8 },
    sectionTitle: { fontSize: 26, fontWeight: '700', color: colors.textPrimary, marginBottom: 8 },

    footerDivider: {
      borderTopWidth: 1,
      borderColor: colors.border,
      marginTop: -6,
      marginBottom: 10,
    },
    partnerList: { borderTopWidth: 1, borderColor: colors.border, marginBottom: 4 },
    partnerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderColor: colors.border,
    },
    partnerAvatar: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.surface,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    partnerInfo: { flex: 1 },
    partnerName: { fontWeight: '700', color: colors.textPrimary, marginBottom: 4 },
    partnerMeta: { color: colors.textSecondary, fontSize: 12 },
    partnerRate: { color: colors.textPrimary, fontWeight: '700' },

    errorRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      marginBottom: 12,
      gap: 8,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: colors.border,
    },
    errorText: { color: colors.error, flex: 1, fontSize: 13 },
    retryText: { color: colors.textPrimary, fontWeight: '700' },
  });