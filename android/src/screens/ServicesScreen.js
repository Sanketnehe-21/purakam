import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import apiClient from '../services/api';
import { COLORS, SIZES, SHADOW } from '../theme';

export default function ServicesScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const [services, setServices] = useState([]);
  const [query, setQuery] = useState(route?.params?.searchQuery || '');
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

  const filteredServices = useMemo(() => {
    const lower = query.toLowerCase();
    return services.filter((service) =>
      service.name.toLowerCase().includes(lower) ||
      service.description.toLowerCase().includes(lower),
    );
  }, [query, services]);

  const renderService = ({ item }) => (
    <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('Booking', { categoryName: item.name, basePrice: item.base_price })}>
      <View style={styles.cardTop}>
        <Text style={styles.category}>{item.name}</Text>
        <Text style={styles.price}>₹{item.base_price}</Text>
      </View>
      <Text style={styles.description}>{item.description}</Text>
      <Text style={styles.cta}>Book now</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}> 
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Service Categories</Text>
          <Text style={styles.subtitle}>Choose a service and book a certified professional.</Text>
        </View>
      </View>

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search Switchboard, Inverter, AC..."
        placeholderTextColor={COLORS.textMuted}
        style={styles.searchInput}
      />

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.accent} />
        </View>
      ) : (
        <FlatList
          data={filteredServices}
          keyExtractor={(item) => item.id?.toString() || item.name}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={<Text style={styles.emptyText}>No services available yet. Please check back later.</Text>}
          renderItem={renderService}
        />
      )}

      <View style={styles.demoCard}>
        <Text style={styles.demoHeader}>Demo accounts for verification</Text>
        <View style={styles.demoRow}>
          <Text style={styles.demoLabel}>Customer</Text>
          <Text style={styles.demoValue}>customer@purakam.in / customer123</Text>
        </View>
        <View style={styles.demoRow}>
          <Text style={styles.demoLabel}>Electrician (Rajesh)</Text>
          <Text style={styles.demoValue}>rajesh@purakam.in / partner123</Text>
        </View>
        <View style={styles.demoRow}>
          <Text style={styles.demoLabel}>AC & Appliance (Amit)</Text>
          <Text style={styles.demoValue}>amit@purakam.in / partner123</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SIZES.padding,
  },
  headerRow: {
    marginBottom: 18,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 6,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 15,
  },
  searchInput: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    color: COLORS.textPrimary,
    marginBottom: 16,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    padding: 18,
    marginBottom: 14,
    ...SHADOW,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  category: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  price: {
    fontSize: 16,
    color: COLORS.accent,
    fontWeight: '700',
  },
  description: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 12,
  },
  cta: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 14,
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.textMuted,
    marginTop: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingBottom: 24,
  },
  demoCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 18,
    marginTop: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  demoHeader: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  demoRow: {
    marginBottom: 10,
  },
  demoLabel: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginBottom: 4,
  },
  demoValue: {
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
});
