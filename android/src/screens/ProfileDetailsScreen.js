import React, { useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import useAuthStore from '../stores/authStore';
import useUserStore from '../stores/userStore';
import { useTheme, SIZES } from '../theme';

export default function ProfileDetailsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const styles = getStyles(colors);

  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const user = useAuthStore((s) => s.user);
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
        console.log('Error loading profile details:', err);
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

  if (!user) {
    return (
      <SafeAreaView style={[styles.container, { paddingTop: insets.top }]} edges={['top', 'left', 'right']}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Please login to view profile details.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.headerBar}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile Details</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 24 }]}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={colors.textPrimary} />
        }
      >
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{displayUser?.name?.charAt(0)?.toUpperCase() || 'P'}</Text>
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
            <Text style={styles.errorRowText}>{error}</Text>
            <TouchableOpacity onPress={loadProfile}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {isLoading && !displayUser ? (
          <ActivityIndicator size="large" color={colors.textPrimary} style={{ marginTop: 40 }} />
        ) : (
          <View style={styles.detailsList}>
            <View style={styles.detailCard}>
              <Text style={styles.cardLabel}>Phone Number</Text>
              <Text style={styles.cardValue}>{displayUser?.phone || '—'}</Text>
            </View>

            <View style={styles.detailCard}>
              <Text style={styles.cardLabel}>Saved Address</Text>
              <Text style={styles.cardValue}>{displayUser?.address || 'No address on file'}</Text>
            </View>

            {displayUser?.latitude != null && (
              <View style={styles.detailCard}>
                <Text style={styles.cardLabel}>GPS Location coordinates</Text>
                <Text style={styles.cardValue}>
                  {displayUser.latitude?.toFixed(6)}, {displayUser.longitude?.toFixed(6)}
                </Text>
              </View>
            )}

            <View style={styles.detailCard}>
              <Text style={styles.cardLabel}>Account Role</Text>
              <Text style={styles.cardValue}>{displayUser?.role || 'customer'}</Text>
            </View>

            <View style={styles.detailCard}>
              <Text style={styles.cardLabel}>Member Since</Text>
              <Text style={styles.cardValue}>
                {displayUser?.created_at
                  ? new Date(displayUser.created_at).toLocaleDateString('en-IN', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })
                  : '—'}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const getStyles = (colors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    headerBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
    },
    backButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.textPrimary,
    },
    scrollContent: { padding: SIZES.padding },
    avatarSection: { alignItems: 'center', marginBottom: 24, marginTop: 10 },
    avatar: {
      width: 96,
      height: 96,
      borderRadius: 48,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 16,
    },
    avatarText: { color: colors.background, fontSize: 36, fontWeight: '700' },
    nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    name: { fontSize: 22, fontWeight: '700', color: colors.textPrimary },
    email: { color: colors.textSecondary, marginTop: 4, fontSize: 14 },
    partnerTag: { backgroundColor: colors.accent, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
    partnerTagText: { color: '#111827', fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
    
    detailsList: { gap: 14 },
    detailCard: {
      backgroundColor: colors.card,
      borderRadius: SIZES.radius,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardLabel: {
      color: colors.textSecondary,
      fontSize: 11,
      textTransform: 'uppercase',
      fontWeight: '700',
      marginBottom: 6,
      letterSpacing: 0.5,
    },
    cardValue: { color: colors.textPrimary, fontSize: 15, fontWeight: '600', lineHeight: 22 },
    
    errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
    errorText: { color: colors.textSecondary, fontSize: 16, textAlign: 'center' },
    
    errorRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.error,
      backgroundColor: colors.background,
      marginBottom: 16,
      gap: 8,
    },
    errorRowText: { color: colors.error, flex: 1, fontSize: 13 },
    retryText: { color: colors.textPrimary, fontWeight: '700' },
  });
