import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import useAuthStore from '../stores/authStore';
import useServiceStore from '../stores/serviceStore';
import { getErrorMessage } from '../api/client';
import { COLORS, SIZES, SHADOW } from '../theme';

export default function RegisterScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const register = useAuthStore((s) => s.register);
  const isLoading = useAuthStore((s) => s.isLoading);
  const services = useServiceStore((s) => s.services);
  const fetchServices = useServiceStore((s) => s.fetchServices);
  const servicesLoading = useServiceStore((s) => s.isLoading);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [role, setRole] = useState('customer');
  const [serviceCategory, setServiceCategory] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [aadhar, setAadhar] = useState('');
  const [pan, setPan] = useState('');

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  useEffect(() => {
    if (services.length > 0 && !serviceCategory) {
      setServiceCategory(services[0].name);
    }
  }, [services, serviceCategory]);

  const handleRegister = async () => {
    if (!name || !email || !password || !phone || !address) {
      Alert.alert('Missing details', 'Please fill in all required fields.');
      return;
    }

    const payload = { name, email, password, phone, address, role };

    if (role === 'partner') {
      if (!serviceCategory || !hourlyRate || !aadhar || !pan) {
        Alert.alert('Missing partner info', 'Please complete all partner fields.');
        return;
      }
      payload.service_category = serviceCategory;
      payload.hourly_rate = parseFloat(hourlyRate);
      payload.aadhar_card = aadhar;
      payload.pan_card = pan.toUpperCase();
    }

    try {
      await register(payload);
    } catch (error) {
      Alert.alert('Registration Error', getErrorMessage(error, 'Registration failed'));
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { paddingTop: insets.top, paddingLeft: insets.left, paddingRight: insets.right }]}
    >
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Create your Purakam account</Text>
        <Text style={styles.subtitle}>Sign up to book trusted local home services.</Text>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Full Name</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Name" placeholderTextColor={COLORS.textMuted} />
        </View>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Email</Text>
          <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="hello@purakam.in" keyboardType="email-address" autoCapitalize="none" placeholderTextColor={COLORS.textMuted} />
        </View>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              style={[styles.input, styles.passwordInput]}
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              secureTextEntry={!showPassword}
              placeholderTextColor={COLORS.textMuted}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
              <MaterialCommunityIcons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={22} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Phone</Text>
          <TextInput style={styles.input} value={phone} onChangeText={setPhone} placeholder="+91 9999 0000 99" keyboardType="phone-pad" placeholderTextColor={COLORS.textMuted} />
        </View>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Address (Mumbai / Thane / Navi Mumbai)</Text>
          <TextInput style={[styles.input, { height: 100 }]} value={address} onChangeText={setAddress} placeholder="Full doorstep address" multiline placeholderTextColor={COLORS.textMuted} />
        </View>

        <View style={styles.switchRow}>
          <TouchableOpacity style={[styles.switchButton, role === 'customer' && styles.switchButtonActive]} onPress={() => setRole('customer')}>
            <Text style={[styles.switchText, role === 'customer' && styles.switchTextActive]}>Customer</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.switchButton, role === 'partner' && styles.switchButtonActive]} onPress={() => setRole('partner')}>
            <Text style={[styles.switchText, role === 'partner' && styles.switchTextActive]}>Partner</Text>
          </TouchableOpacity>
        </View>

        {role === 'partner' && (
          <View style={styles.partnerSection}>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Service Category</Text>
              {servicesLoading ? (
                <ActivityIndicator color={COLORS.accent} />
              ) : services.length === 0 ? (
                <Text style={styles.hintText}>No categories available. Check your connection.</Text>
              ) : (
                <View style={styles.categoryGrid}>
                  {services.map((cat) => (
                    <TouchableOpacity
                      key={cat.id}
                      style={[styles.categoryChip, serviceCategory === cat.name && styles.categoryChipActive]}
                      onPress={() => setServiceCategory(cat.name)}
                    >
                      <Text style={[styles.categoryChipText, serviceCategory === cat.name && styles.categoryChipTextActive]}>
                        {cat.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Hourly Rate (INR)</Text>
              <TextInput style={styles.input} value={hourlyRate} onChangeText={setHourlyRate} keyboardType="numeric" placeholder="499" placeholderTextColor={COLORS.textMuted} />
            </View>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Aadhar Card (12 digits)</Text>
              <TextInput style={styles.input} value={aadhar} onChangeText={setAadhar} placeholder="123456789012" keyboardType="numeric" maxLength={12} placeholderTextColor={COLORS.textMuted} />
            </View>
            <View style={styles.formGroup}>
              <Text style={styles.label}>PAN Card</Text>
              <TextInput style={styles.input} value={pan} onChangeText={setPan} placeholder="ABCDE1234F" autoCapitalize="characters" maxLength={10} placeholderTextColor={COLORS.textMuted} />
            </View>
          </View>
        )}

        <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={isLoading}>
          <Text style={styles.buttonText}>{isLoading ? 'Creating account...' : 'Create Account'}</Text>
        </TouchableOpacity>

        <View style={styles.footerTextRow}>
          <Text style={styles.footerText}>Already have an account?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.footerLink}> Sign in</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: SIZES.padding + 10, paddingTop: 24 },
  title: { fontSize: 30, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 8 },
  subtitle: { fontSize: 16, color: COLORS.textSecondary, marginBottom: 24 },
  formGroup: { marginBottom: 16 },
  label: { fontSize: 14, color: COLORS.textSecondary, marginBottom: 8, fontWeight: '600' },
  input: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.textPrimary,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: SIZES.radius,
    backgroundColor: COLORS.surface,
  },
  passwordInput: { flex: 1, borderWidth: 0, marginBottom: 0, padding: 14 },
  eyeButton: { paddingHorizontal: 12, justifyContent: 'center', alignItems: 'center', height: '100%' },
  switchRow: {
    flexDirection: 'row',
    marginBottom: 24,
    borderRadius: SIZES.radius,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  switchButton: { flex: 1, padding: 14, alignItems: 'center' },
  switchButtonActive: { backgroundColor: COLORS.primary },
  switchText: { fontWeight: '600', color: COLORS.textSecondary },
  switchTextActive: { color: COLORS.background },
  button: {
    marginTop: 8,
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    ...SHADOW,
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  footerTextRow: { marginTop: 22, flexDirection: 'row', justifyContent: 'center' },
  footerText: { color: COLORS.textSecondary },
  footerLink: { color: COLORS.primary, fontWeight: '700' },
  partnerSection: {
    marginBottom: 16,
    padding: 16,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  categoryChipText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },
  categoryChipTextActive: { color: COLORS.background },
  hintText: { color: COLORS.textMuted, fontStyle: 'italic' },
});
