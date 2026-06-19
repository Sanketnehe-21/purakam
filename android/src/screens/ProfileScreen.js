import React, { useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import AuthContext from '../context/AuthContext';
import { COLORS, SIZES, SHADOW } from '../theme';

export default function ProfileScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { user, signOut } = useContext(AuthContext);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => signOut() },
    ]);
  };

  if (!user) {
    return (
      <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}> 
        <Text style={styles.title}>Welcome to Purakam</Text>
        <Text style={styles.subtitle}>Sign in to manage bookings, view your profile, and access special partner features.</Text>

        <View style={styles.authCard}>
          <TouchableOpacity style={styles.authButton} onPress={() => navigation.navigate('Login')}>
            <Text style={styles.authButtonText}>Login</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.authButton, styles.authButtonSecondary]} onPress={() => navigation.navigate('Register')}>
            <Text style={[styles.authButtonText, styles.authButtonSecondaryText]}>Register</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}> 
      <View style={styles.header}>
        <View style={styles.avatar}> 
          <Text style={styles.avatarText}>{user?.name?.charAt(0) || 'P'}</Text>
        </View>
        <Text style={styles.name}>{user?.name || 'Purakam User'}</Text>
        <Text style={styles.email}>{user?.email || 'user@example.com'}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Account</Text>
        <Text style={styles.cardText}>Manage your profile and preferences.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Role</Text>
        <Text style={styles.cardText}>{user?.role || 'customer'}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Support</Text>
        <Text style={styles.cardText}>support@purakam.in</Text>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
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
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.accent,
    marginBottom: 16,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOW,
  },
  avatarText: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '700',
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  email: {
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  cardText: {
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  logoutButton: {
    marginTop: 20,
    backgroundColor: COLORS.surface,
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
  title: {
    fontSize: 28,
    color: COLORS.textPrimary,
    fontWeight: '700',
    marginBottom: 12,
  },
  subtitle: {
    color: COLORS.textSecondary,
    lineHeight: 22,
    marginBottom: 24,
  },
  authCard: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    padding: 22,
    ...SHADOW,
  },
  authButton: {
    backgroundColor: COLORS.accent,
    padding: 16,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    marginBottom: 14,
  },
  authButtonSecondary: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  authButtonText: {
    fontWeight: '700',
    color: '#fff',
  },
  authButtonSecondaryText: {
    color: COLORS.textPrimary,
  },
});
