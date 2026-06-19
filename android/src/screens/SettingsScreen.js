import React, { useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
  SafeAreaView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import useAuthStore from '../stores/authStore';
import useUserStore from '../stores/userStore';
import { useTheme, SIZES, SHADOW } from '../theme';

const ROUTES = {
  editProfile: 'EditProfile',
  editAddress: 'EditAddress',
  paymentMethods: 'PaymentMethods',
  notifications: 'NotificationSettings',
  support: 'Support',
  referral: 'Referral',
  legal: 'Legal',
  about: 'About',
  partnerDashboard: 'PartnerDashboard',
  earnings: 'Earnings',
  becomePartner: 'PartnerOnboarding',
};

const CUSTOMER_MENU = [
  { icon: 'account-outline', label: 'Profile Details', route: 'ProfileDetails' },
  { icon: 'credit-card-outline', label: 'Payment Methods', route: ROUTES.paymentMethods },
  { icon: 'bell-outline', label: 'Notifications', route: ROUTES.notifications },
  { icon: 'lifebuoy', label: 'Help & Support', route: ROUTES.support },
  { icon: 'gift-outline', label: 'Refer & Earn', route: ROUTES.referral },
  { icon: 'file-document-outline', label: 'Terms & Privacy Policy', route: ROUTES.legal },
  { icon: 'information-outline', label: 'About', route: ROUTES.about },
];

const PARTNER_MENU = [
  { icon: 'view-dashboard-outline', label: 'Partner Dashboard', route: ROUTES.partnerDashboard },
  { icon: 'cash-multiple', label: 'Earnings', route: ROUTES.earnings },
  ...CUSTOMER_MENU,
];

function MenuList({ items, navigation, colors }) {
  const styles = getStyles(colors);
  return (
    <View style={styles.menuList}>
      {items.map((item, index) => (
        <TouchableOpacity
          key={item.label}
          style={[styles.menuRow, index === items.length - 1 && styles.menuRowLast]}
          onPress={() => navigation.navigate(item.route)}
        >
          <View style={styles.menuRowLeft}>
            <MaterialCommunityIcons name={item.icon} size={20} color={colors.textPrimary} />
            <Text style={styles.menuLabel}>{item.label}</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textMuted} />
        </TouchableOpacity>
      ))}
    </View>
  );
}

export default function SettingsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { colors, themeMode, setThemeMode } = useTheme();
  const styles = getStyles(colors);

  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const refreshUser = useAuthStore((s) => s.refreshUser);
  const profile = useUserStore((s) => s.profile);
  const isLoading = useUserStore((s) => s.isLoading);
  const error = useUserStore((s) => s.error);
  const fetchProfile = useUserStore((s) => s.fetchProfile);

  const displayUser = profile || user;
  const isPartner = displayUser?.role === 'partner';

  const loadProfile = async () => {
    const currentUser = useAuthStore.getState().user;
    if (currentUser) {
      try {
        await fetchProfile();
        await refreshUser();
      } catch (err) {
        console.log('Error loading settings profile:', err);
      }
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadProfile();
    setIsRefreshing(false);
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
        },
      },
    ]);
  };

  if (!user) {
    return (
      <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
        <View style={{ paddingHorizontal: SIZES.padding }}>
          <View style={styles.header}>
            <Text style={styles.title}>Settings</Text>
            <Text style={styles.subtitle}>
              Sign in to manage bookings, configure theme preferences, and access partner settings.
            </Text>
          </View>
          <View style={styles.authCard}>
            <TouchableOpacity
              style={styles.authButton}
              onPress={() => navigation.getParent()?.getParent()?.navigate('Auth', { screen: 'Login' })}
            >
              <Text style={styles.authButtonText}>Login</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.authButton, styles.authButtonSecondary]}
              onPress={() => navigation.getParent()?.getParent()?.navigate('Auth', { screen: 'Register' })}
            >
              <Text style={[styles.authButtonText, styles.authButtonSecondaryText]}>Register</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: SIZES.padding,
          paddingBottom: Math.max(insets.bottom + 20, SIZES.padding),
        }}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={colors.textPrimary} />
        }
      >
        <View style={styles.header}>
          <View style={styles.avatarWrap}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{displayUser?.name?.charAt(0)?.toUpperCase() || 'P'}</Text>
            </View>
          </View>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{displayUser?.name}</Text>
            {isPartner && (
              <View style={styles.partnerTag}>
                <Text style={styles.partnerTagText}>PARTNER</Text>
              </View>
            )}
          </View>
          <Text style={styles.email}>{displayUser?.email}</Text>
        </View>

        {error ? (
          <View style={styles.errorRow}>
            <MaterialCommunityIcons name="alert-circle-outline" size={18} color={colors.error} />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={loadProfile}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {isLoading && !displayUser ? (
          <ActivityIndicator size="large" color={colors.textPrimary} style={{ marginTop: 40 }} />
        ) : (
          <>
            {/* Dynamic App Theme control inline (segmented controls like Uber) */}
            <View style={styles.themeContainerCard}>
              <View style={styles.themeHeaderRow}>
                <MaterialCommunityIcons name="theme-light-dark" size={20} color={colors.textPrimary} />
                <Text style={styles.themeTitle}>App Theme</Text>
              </View>
              <View style={styles.segmentedControl}>
                {['system', 'light', 'dark'].map((mode) => (
                  <TouchableOpacity
                    key={mode}
                    style={[
                      styles.segmentButton,
                      themeMode === mode && styles.segmentButtonActive,
                    ]}
                    onPress={() => setThemeMode(mode)}
                  >
                    <Text
                      style={[
                        styles.segmentText,
                        themeMode === mode && styles.segmentTextActive,
                      ]}
                    >
                      {mode.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {!isPartner && (
              <TouchableOpacity
                style={styles.promoRow}
                onPress={() => navigation.navigate(ROUTES.becomePartner)}
              >
                <View style={styles.promoIcon}>
                  <MaterialCommunityIcons name="account-plus-outline" size={20} color={colors.background} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.promoTitle}>Earn with Purakam</Text>
                  <Text style={styles.promoSubtitle}>Join as a service partner and start earning</Text>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textMuted} />
              </TouchableOpacity>
            )}

            <MenuList items={isPartner ? PARTNER_MENU : CUSTOMER_MENU} navigation={navigation} colors={colors} />
          </>
        )}

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <MaterialCommunityIcons name="logout" size={16} color={colors.error} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>Purakam v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const getStyles = (colors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: { alignItems: 'center', marginBottom: 24, marginTop: 16 },
    avatarWrap: { marginBottom: 14 },
    avatar: {
      width: 92,
      height: 92,
      borderRadius: 46,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    avatarText: { color: colors.background, fontSize: 32, fontWeight: '700' },
    nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    name: { fontSize: 22, fontWeight: '700', color: colors.textPrimary },
    email: { color: colors.textSecondary, marginTop: 4 },
    partnerTag: { backgroundColor: colors.accent, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
    partnerTagText: { color: '#111827', fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
    
    themeContainerCard: {
      backgroundColor: colors.card,
      borderRadius: SIZES.radius,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    themeHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
    themeTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
    segmentedControl: {
      flexDirection: 'row',
      backgroundColor: colors.surface,
      borderRadius: 10,
      padding: 4,
      borderWidth: 1,
      borderColor: colors.border,
    },
    segmentButton: {
      flex: 1,
      paddingVertical: 10,
      alignItems: 'center',
      borderRadius: 8,
    },
    segmentButtonActive: {
      backgroundColor: colors.card,
      ...SHADOW,
    },
    segmentText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    segmentTextActive: {
      color: colors.textPrimary,
      fontWeight: '700',
    },

    promoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 14,
      borderRadius: SIZES.radius,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      marginBottom: 14,
    },
    promoIcon: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.textPrimary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    promoTitle: { color: colors.textPrimary, fontWeight: '700', fontSize: 14 },
    promoSubtitle: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
    
    menuList: {
      borderTopWidth: 1,
      borderColor: colors.border,
      marginBottom: 20,
    },
    menuRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderColor: colors.border,
    },
    menuRowLast: {},
    menuRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
    menuLabel: { color: colors.textPrimary, fontSize: 14, fontWeight: '600' },
    
    logoutButton: {
      marginTop: 4,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: colors.background,
      padding: 15,
      borderRadius: SIZES.radius,
      borderWidth: 1,
      borderColor: colors.error,
    },
    logoutText: { color: colors.error, fontWeight: '700' },
    versionText: { textAlign: 'center', color: colors.textMuted, fontSize: 12, marginTop: 16 },
    
    title: { fontSize: 26, color: colors.textPrimary, fontWeight: '700', marginBottom: 12 },
    subtitle: { color: colors.textSecondary, lineHeight: 22, marginBottom: 24 },
    authCard: {
      backgroundColor: colors.background,
      borderRadius: SIZES.radius,
      padding: 22,
      borderWidth: 1,
      borderColor: colors.border,
    },
    authButton: {
      backgroundColor: colors.textPrimary,
      padding: 16,
      borderRadius: SIZES.radius,
      alignItems: 'center',
      marginBottom: 14,
    },
    authButtonSecondary: { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border },
    authButtonText: { fontWeight: '700', color: colors.background },
    authButtonSecondaryText: { color: colors.textPrimary },
    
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
