import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import useAuthStore from '../stores/authStore';
import { getErrorMessage } from '../api/client';
import { COLORS, SIZES, SHADOW } from '../theme';

export default function LoginScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const login = useAuthStore((s) => s.login);
  const isLoading = useAuthStore((s) => s.isLoading);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Missing credentials', 'Please enter email and password.');
      return;
    }

    try {
      await login(email, password);
    } catch (error) {
      Alert.alert('Login error', getErrorMessage(error, 'Login failed'));
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { paddingLeft: insets.left + 10, paddingRight: insets.right + 10 }]}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          automaticallyAdjustKeyboardInsets
        >
          <View style={styles.headerBlock}>
            <Text style={styles.title}>Welcome to Purakam</Text>
            <Text style={styles.subtitle}>Access your household service profile.</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.fieldLabelRow}>
              <MaterialCommunityIcons name="email-outline" size={18} color={COLORS.textSecondary} />
              <Text style={styles.fieldLabel}>Email Address</Text>
            </View>
            <TextInput
              style={styles.input}
              placeholder="name@email.com"
              placeholderTextColor={COLORS.textMuted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <View style={styles.fieldLabelRow}>
              <MaterialCommunityIcons name="lock-outline" size={18} color={COLORS.textSecondary} />
              <Text style={styles.fieldLabel}>Password</Text>
            </View>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="••••••••"
                placeholderTextColor={COLORS.textMuted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                <MaterialCommunityIcons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={22}
                  color={COLORS.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.primaryButton} onPress={handleLogin} disabled={isLoading}>
              <Text style={styles.primaryButtonText}>{isLoading ? 'Signing in...' : 'Sign In'}</Text>
              <MaterialCommunityIcons name="login" size={18} color="#fff" style={styles.buttonIcon} />
            </TouchableOpacity>

            <View style={styles.separatorRow}>
              <View style={styles.separatorLine} />
              <Text style={styles.separatorText}>or</Text>
              <View style={styles.separatorLine} />
            </View>

            <TouchableOpacity
              style={styles.googleButton}
              onPress={() => Alert.alert('Google login', 'Use email/password login for now.')}
            >
              <FontAwesome5 name="google" size={16} color={COLORS.primary} />
              <Text style={styles.googleText}>Sign in with Google</Text>
            </TouchableOpacity>

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Don't have an account?</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                <Text style={styles.footerLink}>Register here</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 10, paddingVertical: 24 },
  headerBlock: { marginBottom: 16 },
  title: { color: COLORS.textPrimary, fontSize: 30, fontWeight: '700', marginBottom: 8 },
  subtitle: { color: COLORS.textSecondary, marginBottom: 24, fontSize: 15, lineHeight: 22 },
  form: { backgroundColor: COLORS.card, borderRadius: SIZES.radius, padding: SIZES.padding, ...SHADOW },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 18,
    color: COLORS.textPrimary,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: SIZES.radius,
    backgroundColor: COLORS.surface,
    marginBottom: 18,
  },
  passwordInput: { flex: 1, borderWidth: 0, marginBottom: 0, padding: 14, color: COLORS.textPrimary },
  eyeButton: { paddingHorizontal: 12, justifyContent: 'center', alignItems: 'center' },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: SIZES.radius,
    marginBottom: 18,
    ...SHADOW,
  },
  primaryButtonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  buttonIcon: { marginLeft: 8 },
  separatorRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
  separatorLine: { flex: 1, height: 1, backgroundColor: COLORS.border },
  separatorText: { marginHorizontal: 12, color: COLORS.textSecondary, fontWeight: '600' },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 18,
  },
  googleText: { color: COLORS.textPrimary, fontWeight: '700', marginLeft: 10 },
  fieldLabelRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 6 },
  fieldLabel: { color: COLORS.textSecondary, fontWeight: '600' },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
  footerText: { color: COLORS.textSecondary, marginRight: 6 },
  footerLink: { color: COLORS.primary, fontWeight: '700' },
});
