import React, { useContext, useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import apiClient from '../services/api';
import AuthContext from '../context/AuthContext';
import { COLORS, SIZES, SHADOW } from '../theme';

export default function BookingsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { token } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      fetchBookings();
    }
  }, [token]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get('/bookings', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBookings(response.data || []);
    } catch (error) {
      console.log('Fetch bookings error', error?.message || error);
    } finally {
      setLoading(false);
    }
  };

  const renderBooking = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardRow}>
        <Text style={styles.title}>{item.service_category}</Text>
        <Text style={styles.price}>₹{item.price}</Text>
      </View>
      <Text style={styles.subtitle}>{item.booking_date} · {item.time_slot}</Text>
      <Text style={styles.meta}>{item.status?.replace('_', ' ') || 'Pending'}</Text>
    </View>
  );

  if (!token) {
    return (
      <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}> 
        <Text style={styles.header}>My Bookings</Text>
        <View style={styles.authPromptCard}>
          <Text style={styles.promptTitle}>Login to view your bookings</Text>
          <Text style={styles.promptText}>Sign in to see your confirmed requests, upcoming appointments, and service history.</Text>
          <View style={styles.promptActions}>
            <TouchableOpacity style={styles.promptButton} onPress={() => navigation.navigate('Login')}>
              <Text style={styles.promptButtonText}>Login</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.promptButton, styles.promptButtonSecondary]} onPress={() => navigation.navigate('Register')}>
              <Text style={[styles.promptButtonText, styles.promptButtonSecondaryText]}>Register</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}> 
      <Text style={styles.header}>My Bookings</Text>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.accent} />
        </View>
      ) : (
        <>
          <FlatList
            data={bookings}
            keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
            contentContainerStyle={[
              styles.list,
              { paddingBottom: Math.max(insets.bottom + 8, SIZES.padding) },
            ]}
            ListEmptyComponent={<Text style={styles.emptyText}>No bookings yet. Book a service from the home screen.</Text>}
            renderItem={renderBooking}
          />

          {__DEV__ && (
            <View style={{ alignItems: 'center', marginTop: 8 }}>
              <View style={{ height: 1, width: '90%', backgroundColor: '#eee', marginBottom: 6 }} />
              <Text style={{ color: '#888' }}>debug — inset.bottom: {insets.bottom}  •  pad: {Math.max(insets.bottom + 8, SIZES.padding)}</Text>
              <View style={{ height: Math.max(insets.bottom + 8, SIZES.padding), width: '100%', backgroundColor: 'rgba(255,0,0,0.06)' }} />
            </View>
          )}
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SIZES.padding,
  },
  header: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 16,
    color: COLORS.textPrimary,
  },
  list: {
    paddingBottom: SIZES.padding + 64,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    padding: 18,
    marginBottom: 14,
    ...SHADOW,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  price: {
    color: COLORS.accent,
    fontWeight: '700',
  },
  subtitle: {
    color: COLORS.textSecondary,
    marginBottom: 10,
  },
  meta: {
    color: COLORS.textMuted,
    fontSize: 13,
    textTransform: 'capitalize',
  },
  emptyText: {
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 80,
    lineHeight: 22,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
