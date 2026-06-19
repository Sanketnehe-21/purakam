import React, { useContext, useState } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, StyleSheet, Switch } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AuthContext from '../../context/AuthContext';
import { COLORS, SIZES, SHADOW } from '../../theme';

export default function PartnerDashboardScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useContext(AuthContext);
  const profile = user?.partner_profile || {};
  const [available, setAvailable] = useState(profile?.availability_status ?? true);

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}> 
      <Text style={styles.header}>Partner Dashboard</Text>
      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryNumber}>8</Text>
          <Text style={styles.summaryLabel}>Today's Jobs</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryNumber}>3</Text>
          <Text style={styles.summaryLabel}>Pending Requests</Text>
        </View>
      </View>
      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryNumber}>24</Text>
          <Text style={styles.summaryLabel}>Completed</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryNumber}>{profile?.rating ?? '4.5'}★</Text>
          <Text style={styles.summaryLabel}>Current Rating</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Service Summary</Text>
        <Text style={styles.cardText}>Category: {profile?.service_category || 'Electrician'}</Text>
        <Text style={styles.cardText}>Hourly Rate: ₹{profile?.hourly_rate ?? '250'}</Text>
        <Text style={styles.cardText}>Completed Jobs: {profile?.completed_jobs ?? '158'}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Quick actions</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity style={styles.actionCard}>
            <MaterialCommunityIcons name="toggle-switch" size={24} color={COLORS.accentDark} />
            <Text style={styles.actionLabel}>Toggle Availability</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard}>
            <MaterialCommunityIcons name="clipboard-list" size={24} color={COLORS.accentDark} />
            <Text style={styles.actionLabel}>Assigned Jobs</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard}>
            <MaterialCommunityIcons name="calendar-check" size={24} color={COLORS.accentDark} />
            <Text style={styles.actionLabel}>View Schedule</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.statusRow}>
        <Text style={styles.statusLabel}>Availability</Text>
        <Switch value={available} onValueChange={setAvailable} thumbColor={available ? COLORS.accent : COLORS.border} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SIZES.padding,
  },
  header: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW,
  },
  summaryNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  summaryLabel: {
    color: COLORS.textSecondary,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 10,
  },
  cardText: {
    color: COLORS.textSecondary,
    lineHeight: 22,
    marginBottom: 6,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  actionCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    ...SHADOW,
  },
  actionLabel: {
    marginTop: 10,
    color: COLORS.textPrimary,
    fontWeight: '700',
    textAlign: 'center',
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW,
  },
  statusLabel: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
});