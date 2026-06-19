import React, { useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  RefreshControl,
  SafeAreaView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import useAuthStore from '../stores/authStore';
import useBookingStore from '../stores/bookingStore';
import { formatStatus, isActiveBooking, isUpcomingBooking, isCompletedBooking, isCancelledBooking } from '../utils/bookings';
import { useTheme, SIZES } from '../theme';
import { getServiceIcon } from '../utils/icons';
import { BookingsShimmer } from '../components/Shimmer';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

const LIFECYCLE = [
  { key: 'requested', label: 'Requested' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'on_the_way', label: 'En Route' },
  { key: 'in_progress', label: 'Working' },
  { key: 'completed', label: 'Completed' },
];

const CHAT_SCREEN = 'Chat';
const TRACK_SCREEN = 'Tracking';
const REVIEW_SCREEN = 'Review';

function StatusBadge({ status, colors }) {
  const styles = getStyles(colors);
  const variant = status === 'completed' ? 'completed' : status === 'cancelled' ? 'cancelled' : 'active';
  return (
    <View
      style={[
        styles.badge,
        variant === 'completed' && styles.badgeCompleted,
        variant === 'cancelled' && styles.badgeCancelled,
      ]}
    >
      <Text
        style={[
          styles.badgeText,
          variant === 'completed' && styles.badgeTextCompleted,
          variant === 'cancelled' && styles.badgeTextCancelled,
        ]}
      >
        {formatStatus(status).toUpperCase()}
      </Text>
    </View>
  );
}

function LifecycleBar({ status, colors }) {
  const styles = getStyles(colors);
  const currentIndex = LIFECYCLE.findIndex((s) => s.key === status);
  const fillPct = currentIndex <= 0 ? 0 : (currentIndex / (LIFECYCLE.length - 1)) * 100;
  return (
    <View style={styles.lifecycle}>
      <View style={styles.lifecycleTrack} />
      <View style={[styles.lifecycleTrackFill, { width: `${fillPct}%` }]} />
      {LIFECYCLE.map((step, index) => {
        const isDone = index < currentIndex;
        const isCurrent = index === currentIndex;
        return (
          <View key={step.key} style={styles.lifecycleStep}>
            <View style={[styles.lifecycleDot, isDone && styles.lifecycleDotDone, isCurrent && styles.lifecycleDotCurrent]} />
            <Text style={[styles.lifecycleLabel, (isDone || isCurrent) && styles.lifecycleLabelActive]}>
              {step.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

function MetaRow({ icon, label, value, colors }) {
  const styles = getStyles(colors);
  if (!value) return null;
  return (
    <View style={styles.metaRow}>
      <MaterialCommunityIcons name={icon} size={16} color={colors.textSecondary} style={styles.metaIcon} />
      <Text style={styles.metaText}>
        <Text style={styles.metaLabel}>{label}: </Text>
        {value}
      </Text>
    </View>
  );
}

function ActiveBookingCard({ item, onCancel, navigation, colors }) {
  const styles = getStyles(colors);
  const canCancel = ['requested', 'accepted'].includes(item.status);
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardHeaderLeft}>
          <MaterialCommunityIcons name="tag-outline" size={16} color={colors.textPrimary} />
          <Text style={styles.cardHeaderText}>Booking ID: #SRV{item.id}</Text>
        </View>
        <StatusBadge status={item.status} colors={colors} />
      </View>

      <View style={styles.cardBody}>
        <MetaRow icon={getServiceIcon(item.service_category)} label="Service" value={item.service_category} colors={colors} />
        <MetaRow icon="calendar-blank-outline" label="Date & Time" value={`${item.booking_date} at ${item.time_slot}`} colors={colors} />
        <MetaRow icon="map-marker-outline" label="Address" value={item.address} colors={colors} />

        <View style={styles.dashedDivider} />

        {item.partner?.name ? (
          <View style={styles.partnerBlock}>
            <View style={styles.partnerLeft}>
              <View style={styles.partnerAvatar}>
                <Text style={styles.partnerAvatarText}>{item.partner.name[0]?.toUpperCase()}</Text>
              </View>
              <View>
                <Text style={styles.partnerLabel}>Assigned Service Provider</Text>
                <Text style={styles.partnerName}>
                  {item.partner.name}{item.partner.phone ? ` (+${item.partner.phone})` : ''}
                </Text>
              </View>
            </View>
            <View style={styles.partnerActions}>
              <TouchableOpacity
                style={styles.outlineButton}
                onPress={() => navigation.navigate(CHAT_SCREEN, { bookingId: item.id, partnerName: item.partner.name })}
              >
                <MaterialCommunityIcons name="chat-outline" size={14} color={colors.textPrimary} />
                <Text style={styles.outlineButtonText}>Chat</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.solidButton}
                onPress={() => navigation.navigate(TRACK_SCREEN, {
                  bookingId: item.id,
                  partnerName: item.partner.name,
                  latitude: item.latitude,
                  longitude: item.longitude,
                })}
              >
                <MaterialCommunityIcons name="map-outline" size={14} color={colors.background} />
                <Text style={styles.solidButtonText}>Track</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.searchingRow}>
            <ActivityIndicator size="small" color={colors.textPrimary} />
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text style={styles.searchingTitle}>Broadcasting request to certified professionals…</Text>
              <Text style={styles.searchingSubtitle}>First available partner in this category will accept the job.</Text>
            </View>
          </View>
        )}

        {item.otp && item.partner?.name ? (
          <View style={styles.otpRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
              <MaterialCommunityIcons name="shield-check-outline" size={16} color={colors.textPrimary} />
              <Text style={styles.otpLabel}>Share this OTP with partner to start work:</Text>
            </View>
            <View style={styles.otpBox}>
              <Text style={styles.otpValue}>{item.otp}</Text>
            </View>
          </View>
        ) : null}

        <View style={styles.priceCancelRow}>
          <View>
            <Text style={styles.priceLabel}>
              Grand Total{item.payment_method ? ` (via ${item.payment_method})` : ''}
            </Text>
            <Text style={styles.priceValue}>₹{Math.round(item.price)}</Text>
          </View>
          {canCancel && (
            <TouchableOpacity style={styles.cancelButton} onPress={() => onCancel(item.id)}>
              <MaterialCommunityIcons name="trash-can-outline" size={14} color={colors.error} />
              <Text style={styles.cancelText}>Cancel Booking</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.cardFooter}>
        <LifecycleBar status={item.status} colors={colors} />
      </View>
    </View>
  );
}

function PastBookingCard({ item, navigation, colors }) {
  const styles = getStyles(colors);
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardHeaderLeft}>
          <MaterialCommunityIcons name="tag-outline" size={16} color={colors.textPrimary} />
          <Text style={styles.cardHeaderText}>Booking ID: #SRV{item.id}</Text>
        </View>
        <StatusBadge status={item.status} colors={colors} />
      </View>

      <View style={styles.cardBody}>
        <MetaRow icon={getServiceIcon(item.service_category)} label="Service" value={item.service_category} colors={colors} />
        <MetaRow icon="calendar-blank-outline" label="Date & Time" value={`${item.booking_date} at ${item.time_slot}`} colors={colors} />
        <MetaRow icon="map-marker-outline" label="Address" value={item.address} colors={colors} />
        {item.partner?.name ? (
          <MetaRow icon="account-tie-outline" label="Provider" value={`${item.partner.name}${item.partner.phone ? ` (+${item.partner.phone})` : ''}`} colors={colors} />
        ) : null}

        <View style={styles.priceReviewRow}>
          <View>
            <Text style={styles.priceLabel}>
              Grand Total{item.payment_method ? ` (via ${item.payment_method})` : ''}
            </Text>
            <Text style={styles.priceValue}>₹{Math.round(item.price)}</Text>
          </View>

          {item.status === 'completed' ? (
            item.review ? (
              <View style={styles.reviewBox}>
                <Text style={styles.reviewStars}>{'★'.repeat(item.review.rating)}</Text>
                {item.review.comment ? <Text style={styles.reviewComment}>"{item.review.comment}"</Text> : null}
              </View>
            ) : (
              <TouchableOpacity
                style={styles.solidButton}
                onPress={() => navigation.navigate(REVIEW_SCREEN, { bookingId: item.id })}
              >
                <MaterialCommunityIcons name="star-outline" size={14} color={colors.background} />
                <Text style={styles.solidButtonText}>Rate & Review</Text>
              </TouchableOpacity>
            )
          ) : null}
        </View>
      </View>
    </View>
  );
}

export default function BookingsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = getStyles(colors);

  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const token = useAuthStore((s) => s.token);
  const isLoading = useBookingStore((s) => s.isLoading);
  const error = useBookingStore((s) => s.error);
  const bookings = useBookingStore((s) => s.bookings);
  const activeFilter = useBookingStore((s) => s.activeFilter);
  const fetchBookings = useBookingStore((s) => s.fetchBookings);
  const setActiveFilter = useBookingStore((s) => s.setActiveFilter);
  const cancelBooking = useBookingStore((s) => s.cancelBooking);

  const filteredBookings = bookings.filter((b) => {
    switch (activeFilter) {
      case 'upcoming': return isUpcomingBooking(b);
      case 'active': return isActiveBooking(b);
      case 'completed': return isCompletedBooking(b);
      case 'cancelled': return isCancelledBooking(b);
      default: return true;
    }
  });

  const loadBookings = useCallback(async () => {
    const currentToken = useAuthStore.getState().token;
    if (currentToken) {
      try {
        await fetchBookings();
      } catch (err) {
        console.log('Error loading bookings:', err);
      }
    }
  }, [fetchBookings]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadBookings();
    setIsRefreshing(false);
  };

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCancel = (bookingId) => {
    Alert.alert('Cancel booking', 'Are you sure you want to cancel this booking?', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Yes, cancel',
        style: 'destructive',
        onPress: () => cancelBooking(bookingId),
      },
    ]);
  };

  const renderBooking = ({ item }) =>
    isActiveBooking(item) ? (
      <ActiveBookingCard item={item} onCancel={handleCancel} navigation={navigation} colors={colors} />
    ) : (
      <PastBookingCard item={item} navigation={navigation} colors={colors} />
    );

  if (!token) {
    return (
      <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
        <View style={{ paddingHorizontal: SIZES.padding }}>
          <Text style={styles.header}>My Bookings</Text>
          <View style={styles.authPromptCard}>
            <Text style={styles.promptTitle}>Login to view your bookings</Text>
            <Text style={styles.promptText}>
              Sign in to see your confirmed requests, upcoming appointments, and service history.
            </Text>
            <View style={styles.promptActions}>
              <TouchableOpacity
                style={styles.solidButtonWide}
                onPress={() => navigation.getParent()?.getParent()?.navigate('Auth', { screen: 'Login' })}
              >
                <Text style={styles.solidButtonWideText}>Login</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.outlineButtonWide}
                onPress={() => navigation.getParent()?.getParent()?.navigate('Auth', { screen: 'Register' })}
              >
                <Text style={styles.outlineButtonWideText}>Register</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
      <View style={{ paddingHorizontal: SIZES.padding }}>
        <Text style={styles.header}>My Bookings</Text>

        <View style={styles.filterRow}>
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[styles.filterChip, activeFilter === f.key && styles.filterChipActive]}
              onPress={() => setActiveFilter(f.key)}
            >
              <Text style={[styles.filterChipText, activeFilter === f.key && styles.filterChipTextActive]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {error ? (
          <View style={styles.errorRow}>
            <MaterialCommunityIcons name="alert-circle-outline" size={18} color={colors.error} />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={loadBookings}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>

      {isLoading ? (
        <BookingsShimmer colors={colors} />
      ) : (
        <FlatList
          data={filteredBookings}
          keyExtractor={(item) => item.id?.toString()}
          contentContainerStyle={[
            styles.list,
            {
              paddingHorizontal: SIZES.padding,
              paddingBottom: Math.max(insets.bottom + 20, SIZES.padding),
            },
          ]}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              No {activeFilter === 'all' ? '' : activeFilter} bookings yet. Book a service from the home screen.
            </Text>
          }
          renderItem={renderBooking}
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={colors.textPrimary} />
          }
        />
      )}
    </SafeAreaView>
  );
}

const getStyles = (colors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: { fontSize: 24, fontWeight: '700', marginBottom: 16, color: colors.textPrimary, marginTop: 10 },

    filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
    filterChip: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
    },
    filterChipActive: { backgroundColor: colors.textPrimary, borderColor: colors.textPrimary },
    filterChipText: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
    filterChipTextActive: { color: colors.background },

    list: { paddingBottom: 24 },

    card: {
      backgroundColor: colors.background,
      borderRadius: SIZES.radius,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 16,
      overflow: 'hidden',
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: colors.surface,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderColor: colors.border,
    },
    cardHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    cardHeaderText: { fontWeight: '700', color: colors.textPrimary, fontSize: 13 },
    cardBody: { padding: 16 },
    cardFooter: {
      backgroundColor: colors.surface,
      paddingVertical: 16,
      paddingHorizontal: 16,
      borderTopWidth: 1,
      borderColor: colors.border,
    },

    badge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, backgroundColor: colors.textPrimary },
    badgeText: { color: colors.background, fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
    badgeCompleted: { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.textPrimary },
    badgeTextCompleted: { color: colors.textPrimary },
    badgeCancelled: { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.error },
    badgeTextCancelled: { color: colors.error },

    metaRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8, gap: 8 },
    metaIcon: { marginTop: 2 },
    metaText: { color: colors.textSecondary, fontSize: 13, flex: 1, lineHeight: 19 },
    metaLabel: { fontWeight: '700', color: colors.textPrimary },

    dashedDivider: { borderTopWidth: 1, borderColor: colors.border, borderStyle: 'dashed', marginVertical: 12 },

    partnerBlock: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 },
    partnerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    partnerAvatar: {
      width: 36, height: 36, borderRadius: 18,
      backgroundColor: colors.surface,
      justifyContent: 'center', alignItems: 'center',
    },
    partnerAvatarText: { fontWeight: '700', color: colors.textPrimary, fontSize: 13 },
    partnerLabel: { fontSize: 11, color: colors.textMuted },
    partnerName: { fontWeight: '700', color: colors.textPrimary, fontSize: 13, marginTop: 1 },
    partnerActions: { flexDirection: 'row', gap: 8 },

    outlineButton: {
      flexDirection: 'row', alignItems: 'center', gap: 5,
      paddingHorizontal: 12, paddingVertical: 8,
      borderRadius: 8, borderWidth: 1, borderColor: colors.border,
      backgroundColor: colors.background,
    },
    outlineButtonText: { color: colors.textPrimary, fontWeight: '700', fontSize: 12 },
    solidButton: {
      flexDirection: 'row', alignItems: 'center', gap: 5,
      paddingHorizontal: 12, paddingVertical: 8,
      borderRadius: 8, backgroundColor: colors.textPrimary,
    },
    solidButtonText: { color: colors.background, fontWeight: '700', fontSize: 12 },

    searchingRow: {
      flexDirection: 'row', alignItems: 'center',
      backgroundColor: colors.surface,
      borderWidth: 1, borderColor: colors.border,
      borderRadius: SIZES.radius, padding: 14,
    },
    searchingTitle: { color: colors.textPrimary, fontWeight: '600', fontSize: 13 },
    searchingSubtitle: { color: colors.textMuted, fontSize: 11, marginTop: 2 },

    otpRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
      borderRadius: SIZES.radius, padding: 12, marginTop: 12, gap: 10,
    },
    otpLabel: { color: colors.textSecondary, fontSize: 12, marginLeft: 6, flexShrink: 1 },
    otpBox: { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4 },
    otpValue: { fontWeight: '700', fontSize: 16, letterSpacing: 3, color: colors.textPrimary },

    priceCancelRow: {
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end',
      marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderColor: colors.border,
    },
    priceReviewRow: {
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 10,
      marginTop: 12, paddingTop: 14, borderTopWidth: 1, borderColor: colors.border,
    },
    priceLabel: { color: colors.textMuted, fontSize: 11 },
    priceValue: { color: colors.textPrimary, fontWeight: '700', fontSize: 20, marginTop: 2 },
    cancelButton: {
      flexDirection: 'row', alignItems: 'center', gap: 6,
      paddingHorizontal: 12, paddingVertical: 8,
      borderRadius: 8, borderWidth: 1, borderColor: colors.error,
      backgroundColor: colors.background,
    },
    cancelText: { color: colors.error, fontWeight: '700', fontSize: 12 },

    reviewBox: { alignItems: 'flex-end', maxWidth: '60%' },
    reviewStars: { color: colors.textPrimary, fontWeight: '700', fontSize: 14 },
    reviewComment: { color: colors.textSecondary, fontSize: 12, marginTop: 4, textAlign: 'right' },

    lifecycle: { flexDirection: 'row', position: 'relative', paddingTop: 7 },
    lifecycleTrack: {
      position: 'absolute', top: 14, left: '10%', right: '10%',
      height: 2, backgroundColor: colors.border,
    },
    lifecycleTrackFill: {
      position: 'absolute', top: 14, left: '10%',
      height: 2, backgroundColor: colors.textPrimary,
    },
    lifecycleStep: { flex: 1, alignItems: 'center', zIndex: 1 },
    lifecycleDot: {
      width: 14, height: 14, borderRadius: 7,
      backgroundColor: colors.background, borderWidth: 2, borderColor: colors.border,
    },
    lifecycleDotDone: { backgroundColor: colors.textPrimary, borderColor: colors.textPrimary },
    lifecycleDotCurrent: {
      width: 16, height: 16, borderRadius: 8,
      backgroundColor: colors.background, borderWidth: 2.5, borderColor: colors.textPrimary,
    },
    lifecycleLabel: { fontSize: 10, color: colors.textMuted, marginTop: 6, textAlign: 'center' },
    lifecycleLabelActive: { color: colors.textPrimary, fontWeight: '700' },

    emptyText: { color: colors.textMuted, textAlign: 'center', marginTop: 80, lineHeight: 22 },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    errorRow: {
      flexDirection: 'row', alignItems: 'center', paddingVertical: 12, marginBottom: 12, gap: 8,
      borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.border,
    },
    errorText: { color: colors.error, flex: 1, fontSize: 13 },
    retryText: { color: colors.textPrimary, fontWeight: '700' },

    authPromptCard: {
      backgroundColor: colors.background,
      borderRadius: SIZES.radius,
      padding: 24,
      borderWidth: 1,
      borderColor: colors.border,
    },
    promptTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginBottom: 10 },
    promptText: { color: colors.textSecondary, lineHeight: 22, marginBottom: 20 },
    promptActions: { flexDirection: 'row', gap: 12 },
    solidButtonWide: { flex: 1, backgroundColor: colors.textPrimary, padding: 14, borderRadius: SIZES.radius, alignItems: 'center' },
    solidButtonWideText: { fontWeight: '700', color: colors.background },
    outlineButtonWide: { flex: 1, backgroundColor: colors.background, padding: 14, borderRadius: SIZES.radius, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
    outlineButtonWideText: { fontWeight: '700', color: colors.textPrimary },
  });