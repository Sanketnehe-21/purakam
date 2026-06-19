import React, { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import authService from '../services/auth';
import { CommonActions } from '@react-navigation/native';
import AuthContext from '../context/AuthContext';
import { COLORS, SIZES, SHADOW } from '../theme';

export default function RegisterScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { signIn } = useContext(AuthContext);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [role, setRole] = useState('customer');
  const [serviceCategory, setServiceCategory] = useState('Electrician');
  const [hourlyRate, setHourlyRate] = useState('499');
  const [aadhar, setAadhar] = useState('');
  const [pan, setPan] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password || !phone || !address) {
      Alert.alert('Missing details', 'Please fill in all required fields.');
      return;
    }

    const payload = {
      name,
      email,
      password,
      phone,
      address,
      role,
    };

    if (role === 'partner') {
      if (!serviceCategory || !hourlyRate || !aadhar || !pan) {
        Alert.alert('Missing partner info', 'Please complete all partner fields.');
        return;
      }
      payload.service_category = serviceCategory;
      payload.hourly_rate = parseFloat(hourlyRate) || 499;
      payload.aadhar_card = aadhar;
      payload.pan_card = pan;
    }

    try {
      setLoading(true);
      const data = await authService.register(payload);
      signIn(data);
      const target = data?.role === 'partner' ? 'Partner' : 'Customer';
      const resetAction = CommonActions.reset({ index: 0, routes: [{ name: target }] });
      navigation.getParent()?.dispatch(resetAction);
    } catch (error) {
      const message = error?.response?.data?.detail || error.message || 'Registration failed';
      Alert.alert('Registration Error', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top, paddingLeft: insets.left, paddingRight: insets.right }]}> 
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={[styles.content, styles.scrollContent]}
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
            <MaterialCommunityIcons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color={COLORS.textSecondary}
            />
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.formGroup}>
        <Text style={styles.label}>Phone</Text>
        <TextInput style={styles.input} value={phone} onChangeText={setPhone} placeholder="+91 9999 0000 99" keyboardType="phone-pad" placeholderTextColor={COLORS.textMuted} />
      </View>
      <View style={styles.formGroup}>
        <Text style={styles.label}>Address</Text>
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
            <TextInput style={styles.input} value={serviceCategory} onChangeText={setServiceCategory} placeholder="Electrician" placeholderTextColor={COLORS.textMuted} />
          </View>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Hourly Rate (INR)</Text>
            <TextInput style={styles.input} value={hourlyRate} onChangeText={setHourlyRate} keyboardType="numeric" placeholder="499" placeholderTextColor={COLORS.textMuted} />
          </View>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Aadhar Card</Text>
            <TextInput style={styles.input} value={aadhar} onChangeText={setAadhar} placeholder="1234 5678 9012" keyboardType="numeric" placeholderTextColor={COLORS.textMuted} />
          </View>
          <View style={styles.formGroup}>
            <Text style={styles.label}>PAN Card</Text>
            <TextInput style={styles.input} value={pan} onChangeText={setPan} placeholder="ABCDE1234F" autoCapitalize="characters" placeholderTextColor={COLORS.textMuted} />
          </View>
        </View>
      )}

      <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Creating account...' : 'Create Account'}</Text>
      </TouchableOpacity>

      <View style={styles.infoSection}>
        <Text style={styles.infoTitle}>Why Purakam?</Text>
        <View style={styles.infoRow}>
          <MaterialCommunityIcons name="shield-check" size={20} color={COLORS.accent} />
          <Text style={styles.infoText}>Verified, background-checked partners.</Text>
        </View>
        <View style={styles.infoRow}>
          <MaterialCommunityIcons name="cash-lock" size={20} color={COLORS.accent} />
          <Text style={styles.infoText}>Upfront pricing with no hidden fees.</Text>
        </View>
        <View style={styles.infoRow}>
          <MaterialCommunityIcons name="clock-outline" size={20} color={COLORS.accent} />
          <Text style={styles.infoText}>Flexible hourly slots across Mumbai.</Text>
        </View>
      </View>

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
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    paddingHorizontal: SIZES.padding + 10,
    paddingTop: 40,
    paddingBottom: SIZES.padding,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginBottom: 24,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 8,
    fontWeight: '600',
  },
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
  passwordInput: {
    flex: 1,
    borderWidth: 0,
    marginBottom: 0,
    padding: 14,
  },
  eyeButton: {
    paddingHorizontal: 12,
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
  },
  switchRow: {
    flexDirection: 'row',
    marginBottom: 24,
    borderRadius: SIZES.radius,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  switchButton: {
    flex: 1,
    padding: 14,
    alignItems: 'center',
  },
  switchButtonActive: {
    backgroundColor: COLORS.primary,
  },
  switchText: {
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  switchTextActive: {
    color: COLORS.background,
  },
  button: {
    marginTop: 8,
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    ...SHADOW,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  footerTextRow: {
    marginTop: 22,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  footerText: {
    color: COLORS.textSecondary,
  },
  footerLink: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  infoSection: {
    marginTop: 24,
    borderRadius: SIZES.radius,
    backgroundColor: COLORS.surface,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoText: {
    color: COLORS.textSecondary,
    flex: 1,
    lineHeight: 20,
  },
  partnerSection: {
    marginBottom: 16,
    padding: 16,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
});
