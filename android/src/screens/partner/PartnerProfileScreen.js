import React, { useContext } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AuthContext from '../../context/AuthContext';
import { COLORS, SIZES, SHADOW } from '../../theme';

export default function PartnerProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, signOut } = useContext(AuthContext);
  const profile = user?.partner_profile || {};

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.header}>Partner Profile</Text>
            <Text style={styles.subheader}>{user?.email || 'partner@purakam.in'}</Text>
          </View>
          <View style={styles.avatarCircle}>
            <MaterialCommunityIcons name="account-circle" size={40} color={COLORS.primary} />
          </View>
        </View>

        <View style={styles.detailCard}>
          <Text style={styles.label}>Service Category</Text>
          <Text style={styles.value}>{profile?.service_category || 'Electrician'}</Text>
        </View>
        <View style={styles.detailCard}>
          <Text style={styles.label}>Hourly Rate</Text>
          <Text style={styles.value}>₹{profile?.hourly_rate ?? '250'} / hr</Text>
        </View>
        <View style={styles.detailCard}>
          <Text style={styles.label}>Rating</Text>
          <Text style={styles.value}>{profile?.rating ?? '4.5'} ★</Text>
        </View>
        <View style={styles.detailCard}>
          <Text style={styles.label}>Completed Jobs</Text>
          <Text style={styles.value}>{profile?.completed_jobs ?? '158'}</Text>
        </View>
        <View style={styles.detailCard}>
          <Text style={styles.label}>Availability</Text>
          <Text style={styles.value}>{profile?.availability_status ? 'Available' : 'Offline'}</Text>
        </View>

        <TouchableOpacity style={styles.actionButton} onPress={() => {}}>
          <Text style={styles.actionText}>Edit Profile</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton} onPress={() => {}}>
          <Text style={styles.secondaryText}>Upload Documents</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.logoutButton} onPress={signOut}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: SIZES.padding,
    paddingTop: 4,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 22,
  },
  header: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  subheader: {
    color: COLORS.textSecondary,
    marginTop: 6,
  },
  avatarCircle: {
    width: 62,
    height: 62,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOW,
  },
  detailCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW,
  },
  label: {
    color: COLORS.textSecondary,
    marginBottom: 6,
    fontWeight: '600',
  },
  value: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  actionButton: {
    backgroundColor: COLORS.accent,
    padding: 16,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    marginBottom: 12,
    ...SHADOW,
  },
  actionText: {
    color: '#111827',
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  secondaryText: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  logoutButton: {
    backgroundColor: COLORS.card,
    padding: 16,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  logoutText: {
    color: COLORS.error,
    fontWeight: '700',
  },
});