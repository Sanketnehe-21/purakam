import React, { useContext, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, Platform } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import apiClient from '../services/api';
import AuthContext from '../context/AuthContext';
import { COLORS, SIZES, SHADOW } from '../theme';

const TIMESLOTS = [
  '09:00 AM - 11:00 AM',
  '11:00 AM - 01:00 PM',
  '01:00 PM - 03:00 PM',
  '03:00 PM - 05:00 PM',
  '05:00 PM - 07:00 PM',
];

const AREA_OPTIONS = [
  'Colaba & South Mumbai',
  'Dadar & Central Mumbai',
  'Bandra & Western Suburbs',
  'Andheri & Western Suburbs',
  'Borivali & Northern Suburbs',
  'Ghatkopar & Eastern Suburbs',
  'Powai & East Mumbai',
  'Thane',
  'Navi Mumbai',
];

export default function BookingScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { categoryName, basePrice } = route.params || {};
  const { token } = useContext(AuthContext);
  const [step, setStep] = useState(1);
  const [bookingDate, setBookingDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(TIMESLOTS[0]);
  const [address, setAddress] = useState('');
  const [areaName, setAreaName] = useState(AREA_OPTIONS[0]);
  const [pincode, setPincode] = useState('');
  const [details, setDetails] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [upiId, setUpiId] = useState('');
  const [loading, setLoading] = useState(false);

  const handleContinue = () => {
    if (step === 1) {
      if (!bookingDate || !timeSlot) {
        Alert.alert('Missing info', 'Please choose a schedule to continue.');
        return;
      }
      setStep(2);
      return;
    }

    if (step === 2) {
      if (!address || !areaName || pincode.length !== 6) {
        Alert.alert('Missing info', 'Please provide a valid address, area and 6-digit pincode.');
        return;
      }
      setStep(3);
      return;
    }
  };

  const handleSubmit = async () => {
    if (!token) {
      Alert.alert('Authentication required', 'Please login before booking.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Login', onPress: () => navigation.navigate('Login') },
      ]);
      return;
    }

    setLoading(true);
    try {
      const payload = {
        service_category: categoryName || 'Electrical Service',
        booking_date: bookingDate,
        time_slot: timeSlot,
        details,
        price: parseFloat(basePrice) || 299,
        address,
        payment_method: paymentMethod,
        pincode,
        area_name: areaName,
      };

      await apiClient.post('/bookings', payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      Alert.alert('Booking confirmed', 'Your service request has been submitted successfully.');
      navigation.navigate('Bookings');
    } catch (error) {
      const message = error?.response?.data?.detail || error.message || 'Booking failed';
      Alert.alert('Booking error', message);
    } finally {
      setLoading(false);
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
            placeholderTextColor={COLORS.textMuted}
            keyboardType={Platform.OS === 'ios' ? 'default' : 'numeric'}
          />
          <View style={styles.buttonGrid}>
            {TIMESLOTS.map((slot) => (
              <TouchableOpacity key={slot} style={[styles.optionButton, timeSlot === slot && styles.optionButtonActive]} onPress={() => setTimeSlot(slot)}>
                <Text style={[styles.optionLabel, timeSlot === slot && styles.optionLabelActive]}>{slot}</Text>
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
          <TextInput style={[styles.input, { height: 100 }]} value={address} onChangeText={setAddress} placeholder="Full doorstep address" placeholderTextColor={COLORS.textMuted} multiline />
          <TextInput style={styles.input} value={areaName} onChangeText={setAreaName} placeholder="Service area" placeholderTextColor={COLORS.textMuted} />
          <TextInput style={styles.input} value={pincode} onChangeText={setPincode} placeholder="Pincode" keyboardType="numeric" maxLength={6} placeholderTextColor={COLORS.textMuted} />
          <TextInput style={[styles.input, { height: 100 }]} value={details} onChangeText={setDetails} placeholder="Describe the issue (optional)" placeholderTextColor={COLORS.textMuted} multiline />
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
          <Text style={styles.summaryValue}>{bookingDate || '-'} · {timeSlot}</Text>
          <Text style={styles.summaryLabel}>Location</Text>
          <Text style={styles.summaryValue}>{address || '-'}</Text>
          <Text style={styles.summaryLabel}>Area</Text>
          <Text style={styles.summaryValue}>{areaName}</Text>
          <Text style={styles.summaryLabel}>Pincode</Text>
          <Text style={styles.summaryValue}>{pincode}</Text>
        </View>

        <View style={styles.paymentToggle}>
          <TouchableOpacity style={[styles.paymentButton, paymentMethod === 'UPI' && styles.paymentButtonActive]} onPress={() => setPaymentMethod('UPI')}>
            <Text style={[styles.paymentLabel, paymentMethod === 'UPI' && styles.paymentLabelActive]}>UPI</Text>
            <Text style={styles.paymentDescription}>Instant payment via UPI apps</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.paymentButton, paymentMethod === 'COD' && styles.paymentButtonActive]} onPress={() => setPaymentMethod('COD')}>
            <Text style={[styles.paymentLabel, paymentMethod === 'COD' && styles.paymentLabelActive]}>COD</Text>
            <Text style={styles.paymentDescription}>Pay the partner after service</Text>
          </TouchableOpacity>
        </View>

        {paymentMethod === 'UPI' && (
          <TextInput style={styles.input} value={upiId} onChangeText={setUpiId} placeholder="UPI ID (example@okhdfcbank)" placeholderTextColor={COLORS.textMuted} />
        )}

        <View style={styles.stepActions}>
          <TouchableOpacity style={styles.secondaryButton} onPress={() => setStep(2)}>
            <Text style={styles.secondaryText}>Back</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={handleSubmit} disabled={loading}>
            <Text style={styles.actionText}>{loading ? 'Booking...' : 'Confirm Booking'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}> 
      <ScrollView
        contentContainerStyle={[styles.content, styles.scrollContent]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Book {categoryName || 'Service'}</Text>
        <Text style={styles.subtitle}>Complete the service request in three simple steps.</Text>

        <View style={styles.stepIndicatorRow}>
          {[1, 2, 3].map((value) => (
            <View key={value} style={[styles.stepIndicator, step >= value ? styles.stepIndicatorActive : null]}>
              <Text style={[styles.stepIndicatorText, step >= value ? styles.stepIndicatorTextActive : null]}>{value}</Text>
            </View>
          ))}
        </View>

        {renderStepContent()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SIZES.padding,
    paddingTop: 28,
    paddingBottom: 40,
  },
  scrollContent: {
    flexGrow: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  subtitle: {
    color: COLORS.textSecondary,
    marginBottom: 18,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 14,
  },
  input: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.textPrimary,
    padding: 14,
    marginBottom: 14,
  },
  buttonGrid: {
    flexDirection: 'column',
    marginBottom: 16,
  },
  optionButton: {
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  optionButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  optionLabel: {
    color: COLORS.textPrimary,
  },
  optionLabelActive: {
    color: COLORS.background,
  },
  actionButton: {
    backgroundColor: COLORS.accent,
    padding: 16,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    ...SHADOW,
  },
  actionText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  secondaryButton: {
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    flex: 1,
    marginRight: 12,
  },
  secondaryText: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  stepActions: {
    flexDirection: 'row',
    marginTop: 16,
  },
  summaryCard: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 18,
  },
  summaryLabel: {
    color: COLORS.textSecondary,
    marginBottom: 4,
    fontSize: 12,
    textTransform: 'uppercase',
  },
  summaryValue: {
    color: COLORS.textPrimary,
    fontSize: 16,
    marginBottom: 12,
    fontWeight: '600',
  },
  paymentToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  paymentButton: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  paymentButtonActive: {
    borderColor: COLORS.accent,
    backgroundColor: '#fff8ed',
  },
  paymentLabel: {
    fontWeight: '700',
    marginBottom: 6,
  },
  paymentLabelActive: {
    color: COLORS.accent,
  },
  paymentDescription: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  stepIndicatorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  stepIndicator: {
    width: 38,
    height: 38,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepIndicatorActive: {
    backgroundColor: COLORS.primary,
  },
  stepIndicatorText: {
    color: COLORS.textSecondary,
    fontWeight: '700',
  },
  stepIndicatorTextActive: {
    color: COLORS.background,
  },
});
