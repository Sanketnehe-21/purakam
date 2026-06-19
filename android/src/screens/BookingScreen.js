import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import useAuthStore from '../stores/authStore';
import useBookingStore from '../stores/bookingStore';
import {
  TIME_SLOTS,
  AREA_OPTIONS,
  calculateBookingTotal,
  PLATFORM_FEE,
  GST_RATE,
} from '../constants/booking';
import { useTheme, SIZES, SHADOW } from '../theme';

export default function BookingScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const styles = getStyles(colors, isDark);

  const { categoryName, basePrice } = route.params || {};
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const createBooking = useBookingStore((s) => s.createBooking);
  const isSubmitting = useBookingStore((s) => s.isSubmitting);

  const [step, setStep] = useState(1);
  const [bookingDate, setBookingDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [address, setAddress] = useState(user?.address || '');
  const [areaName, setAreaName] = useState('');
  const [pincode, setPincode] = useState('');
  const [details, setDetails] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [upiId, setUpiId] = useState('');
  const [locating, setLocating] = useState(false);

  const base = parseFloat(basePrice) || 0;
  const gstAmount = base * GST_RATE;
  const totalPrice = calculateBookingTotal(base);

  const getCoordinates = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        return { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
      }
    } catch (e) {
      console.log('Location error:', e?.message);
    }
    return { latitude: 19.06, longitude: 72.8258 };
  };

  const handleUseLocation = async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Location permission is required to auto-fill your address.');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const [place] = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
      if (place) {
        const parts = [
          place.name,
          place.street,
          place.district,
          place.city,
          place.region,
          place.postalCode,
        ].filter(Boolean);
        setAddress(parts.join(', '));
        if (place.postalCode) setPincode(place.postalCode);
      }
    } catch (e) {
      Alert.alert('Location error', 'Could not retrieve your current location.');
    } finally {
      setLocating(false);
    }
  };

  const handleContinue = () => {
    if (step === 1) {
      if (!bookingDate || !timeSlot) {
        Alert.alert('Missing info', 'Please pick a date and time slot to proceed.');
        return;
      }
      setStep(2);
      return;
    }
    if (step === 2) {
      if (!address || address.trim().length < 10 || !areaName || pincode.length !== 6) {
        Alert.alert('Missing info', 'Please provide a valid address, area, and 6-digit pincode.');
        return;
      }
      if (!pincode.startsWith('400') && !pincode.startsWith('401') && !pincode.startsWith('421')) {
        Alert.alert('Invalid pincode', 'Service is only available in Mumbai, Thane, or Navi Mumbai regions.');
        return;
      }
      setStep(3);
    }
  };

  const handleSubmit = async () => {
    if (!token) {
      Alert.alert('Authentication required', 'Please login before booking.', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Login',
          onPress: () => navigation.getParent()?.getParent()?.navigate('Auth', { screen: 'Login' }),
        },
      ]);
      return;
    }

    if (paymentMethod === 'UPI' && (!upiId || !upiId.includes('@'))) {
      Alert.alert('Invalid UPI', 'Please enter a valid UPI ID (e.g. name@paytm).');
      return;
    }

    try {
      const coords = await getCoordinates();
      await createBooking({
        service_category: categoryName,
        booking_date: bookingDate,
        time_slot: timeSlot,
        details: details || null,
        price: totalPrice,
        address,
        payment_method: paymentMethod,
        pincode,
        area_name: areaName,
        latitude: coords.latitude,
        longitude: coords.longitude,
        partner_id: null,
      });

      Alert.alert('Booking confirmed', 'Your service request has been submitted successfully.');
      navigation.navigate('MyBookings');
    } catch (error) {
      const message = error?.response?.data?.detail || error.message || 'Booking failed';
      Alert.alert('Booking error', typeof message === 'string' ? message : 'Booking failed');
    }
  };

  const renderStepContent = () => {
    if (step === 1) {
      return (
        <View>
          <Text style={styles.sectionLabel}>Choose schedule</Text>
          <TextInput
            style={styles.input}
            value={bookingDate}
            onChangeText={setBookingDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.textMuted}
          />
          <View style={styles.buttonGrid}>
            {TIME_SLOTS.map((slot) => (
              <TouchableOpacity
                key={slot}
                style={[styles.optionButton, timeSlot === slot && styles.optionButtonActive]}
                onPress={() => setTimeSlot(slot)}
              >
                <Text style={[styles.optionLabel, timeSlot === slot && styles.optionLabelActive]}>
                  {slot}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={styles.actionButton} onPress={handleContinue}>
            <Text style={styles.actionText}>Continue</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (step === 2) {
      return (
        <View>
          <Text style={styles.sectionLabel}>Address and details</Text>
          <TouchableOpacity style={styles.locationButton} onPress={handleUseLocation} disabled={locating}>
            <Text style={styles.locationButtonText}>
              {locating ? 'Locating...' : 'Use current location'}
            </Text>
          </TouchableOpacity>
          <TextInput
            style={[styles.input, { height: 100 }]}
            value={address}
            onChangeText={setAddress}
            placeholder="Full doorstep address"
            placeholderTextColor={colors.textMuted}
            multiline
          />
          <Text style={styles.fieldHint}>Service area</Text>
          <View style={styles.areaGrid}>
            {AREA_OPTIONS.map((area) => (
              <TouchableOpacity
                key={area}
                style={[styles.areaChip, areaName === area && styles.areaChipActive]}
                onPress={() => setAreaName(area)}
              >
                <Text style={[styles.areaChipText, areaName === area && styles.areaChipTextActive]}>
                  {area}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TextInput
            style={styles.input}
            value={pincode}
            onChangeText={setPincode}
            placeholder="Pincode (6 digits)"
            keyboardType="numeric"
            maxLength={6}
            placeholderTextColor={colors.textMuted}
          />
          <TextInput
            style={[styles.input, { height: 100 }]}
            value={details}
            onChangeText={setDetails}
            placeholder="Describe the issue (optional)"
            placeholderTextColor={colors.textMuted}
            multiline
          />
          <View style={styles.stepActions}>
            <TouchableOpacity style={styles.secondaryButton} onPress={() => setStep(1)}>
              <Text style={styles.secondaryText}>Back</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={handleContinue}>
              <Text style={styles.actionText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    return (
      <View>
        <Text style={styles.sectionLabel}>Review and confirm</Text>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Service</Text>
          <Text style={styles.summaryValue}>{categoryName}</Text>
          <Text style={styles.summaryLabel}>Date</Text>
          <Text style={styles.summaryValue}>
            {bookingDate} · {timeSlot}
          </Text>
          <Text style={styles.summaryLabel}>Location</Text>
          <Text style={styles.summaryValue}>{address}</Text>
          <Text style={styles.summaryLabel}>Area</Text>
          <Text style={styles.summaryValue}>{areaName}</Text>
          <Text style={styles.summaryLabel}>Pincode</Text>
          <Text style={styles.summaryValue}>{pincode}</Text>
          <View style={styles.invoiceRow}>
            <Text style={styles.invoiceLabel}>Base price</Text>
            <Text style={styles.invoiceValue}>₹{base.toFixed(2)}</Text>
          </View>
          <View style={styles.invoiceRow}>
            <Text style={styles.invoiceLabel}>GST (18%)</Text>
            <Text style={styles.invoiceValue}>₹{gstAmount.toFixed(2)}</Text>
          </View>
          <View style={styles.invoiceRow}>
            <Text style={styles.invoiceLabel}>Platform fee</Text>
            <Text style={styles.invoiceValue}>₹{PLATFORM_FEE.toFixed(2)}</Text>
          </View>
          <View style={[styles.invoiceRow, styles.invoiceTotal]}>
            <Text style={styles.invoiceTotalLabel}>Total</Text>
            <Text style={styles.invoiceTotalValue}>₹{totalPrice.toFixed(2)}</Text>
          </View>
        </View>

        <View style={styles.paymentToggle}>
          <TouchableOpacity
            style={[styles.paymentButton, paymentMethod === 'UPI' && styles.paymentButtonActive]}
            onPress={() => setPaymentMethod('UPI')}
          >
            <Text style={[styles.paymentLabel, paymentMethod === 'UPI' && styles.paymentLabelActive]}>
              UPI
            </Text>
            <Text style={styles.paymentDescription}>Instant payment via UPI apps</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.paymentButton, paymentMethod === 'COD' && styles.paymentButtonActive]}
            onPress={() => setPaymentMethod('COD')}
          >
            <Text style={[styles.paymentLabel, paymentMethod === 'COD' && styles.paymentLabelActive]}>
              COD
            </Text>
            <Text style={styles.paymentDescription}>Pay the partner after service</Text>
          </TouchableOpacity>
        </View>

        {paymentMethod === 'UPI' && (
          <TextInput
            style={styles.input}
            value={upiId}
            onChangeText={setUpiId}
            placeholder="UPI ID (example@okhdfcbank)"
            placeholderTextColor={colors.textMuted}
          />
        )}

        <View style={styles.stepActions}>
          <TouchableOpacity style={styles.secondaryButton} onPress={() => setStep(2)}>
            <Text style={styles.secondaryText}>Back</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={handleSubmit} disabled={isSubmitting}>
            <Text style={styles.actionText}>{isSubmitting ? 'Booking...' : 'Confirm Booking'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Book {categoryName || 'Service'}</Text>
        <Text style={styles.subtitle}>Complete the service request in three simple steps.</Text>

        <View style={styles.stepIndicatorRow}>
          {[1, 2, 3].map((value) => (
            <View
              key={value}
              style={[styles.stepIndicator, step >= value && styles.stepIndicatorActive]}
            >
              <Text
                style={[styles.stepIndicatorText, step >= value && styles.stepIndicatorTextActive]}
              >
                {value}
              </Text>
            </View>
          ))}
        </View>

        {renderStepContent()}
      </ScrollView>
    </SafeAreaView>
  );
}

const getStyles = (colors, isDark) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: SIZES.padding, paddingTop: 16 },
    backButton: { marginBottom: 12 },
    backText: { color: colors.accentDark, fontWeight: '700' },
    title: { fontSize: 28, fontWeight: '700', color: colors.textPrimary, marginBottom: 6 },
    subtitle: { color: colors.textSecondary, marginBottom: 18 },
    sectionLabel: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 14 },
    fieldHint: { color: colors.textSecondary, fontSize: 13, marginBottom: 8, fontWeight: '600' },
    input: {
      backgroundColor: colors.card,
      borderRadius: SIZES.radius,
      borderWidth: 1,
      borderColor: colors.border,
      color: colors.textPrimary,
      padding: 14,
      marginBottom: 14,
    },
    locationButton: {
      alignSelf: 'flex-start',
      backgroundColor: colors.surface,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 14,
    },
    locationButtonText: { color: colors.primary, fontWeight: '600', fontSize: 13 },
    buttonGrid: { flexDirection: 'column', gap: 8, marginBottom: 16 },
    optionButton: {
      backgroundColor: colors.surface,
      padding: 14,
      borderRadius: SIZES.radius,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 4,
    },
    optionButtonActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    optionLabel: { color: colors.textPrimary },
    optionLabelActive: { color: colors.background },
    areaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
    areaChip: {
      paddingHorizontal: 10,
      paddingVertical: 8,
      borderRadius: 8,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    areaChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    areaChipText: { color: colors.textSecondary, fontSize: 11 },
    areaChipTextActive: { color: colors.background },
    actionButton: {
      backgroundColor: colors.accent,
      padding: 16,
      borderRadius: SIZES.radius,
      alignItems: 'center',
      flex: 1,
      ...SHADOW,
    },
    actionText: { color: '#fff', fontWeight: '700', fontSize: 16 },
    secondaryButton: {
      backgroundColor: colors.surface,
      padding: 14,
      borderRadius: SIZES.radius,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
      flex: 1,
      marginRight: 12,
    },
    secondaryText: { color: colors.textPrimary, fontWeight: '700' },
    stepActions: { flexDirection: 'row', marginTop: 16 },
    summaryCard: {
      backgroundColor: colors.card,
      borderRadius: SIZES.radius,
      padding: 18,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 18,
    },
    summaryLabel: {
      color: colors.textSecondary,
      marginBottom: 4,
      fontSize: 12,
      textTransform: 'uppercase',
    },
    summaryValue: { color: colors.textPrimary, fontSize: 16, marginBottom: 12, fontWeight: '600' },
    invoiceRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
    invoiceLabel: { color: colors.textSecondary, fontSize: 13 },
    invoiceValue: { color: colors.textPrimary, fontWeight: '600' },
    invoiceTotal: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10, marginTop: 6 },
    invoiceTotalLabel: { color: colors.textPrimary, fontWeight: '700', fontSize: 16 },
    invoiceTotalValue: { color: colors.accent, fontWeight: '700', fontSize: 16 },
    paymentToggle: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16, gap: 10 },
    paymentButton: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: SIZES.radius,
      padding: 14,
      borderWidth: 1,
      borderColor: colors.border,
    },
    paymentButtonActive: { borderColor: colors.accent, backgroundColor: isDark ? '#2e251a' : '#fff8ed' },
    paymentLabel: { fontWeight: '700', marginBottom: 6, color: colors.textPrimary },
    paymentLabelActive: { color: colors.accent },
    paymentDescription: { color: colors.textSecondary, fontSize: 12 },
    stepIndicatorRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
    stepIndicator: {
      width: 38,
      height: 38,
      borderRadius: 20,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    stepIndicatorActive: { backgroundColor: colors.primary },
    stepIndicatorText: { color: colors.textSecondary, fontWeight: '700' },
    stepIndicatorTextActive: { color: colors.background },
  });
