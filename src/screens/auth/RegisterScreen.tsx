import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { registerThunk, clearError } from '../../store/authSlice';
import { Input, Button } from '../../components/UI';
import { Colors, Radius, Spacing, Typography, Shadow } from '../../theme';

export default function RegisterScreen({ navigation }: any) {
  const dispatch = useDispatch<AppDispatch>();
  const { loading, error } = useSelector((s: RootState) => s.auth);

  const [form, setForm] = useState({
    fullName: '', email: '', password: '',
    phone: '', location: '', role: 'SEEKER' as 'SEEKER' | 'RECRUITER',
  });

  useEffect(() => {
    if (error) {
      Alert.alert('Registration Failed', error);
      dispatch(clearError());
    }
  }, [error]);

  const set = (key: string) => (val: string) => setForm(f => ({ ...f, [key]: val }));

  const submit = () => {
    if (!form.fullName.trim() || !form.email.trim() || !form.password.trim()) {
      Alert.alert('Error', 'Name, email and password are required');
      return;
    }
    if (form.password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }
    dispatch(registerThunk(form));
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Brand */}
        <View style={styles.brand}>
          <View style={styles.logoBox}>
            <Text style={styles.logoText}>H</Text>
          </View>
          <Text style={styles.appName}>HireHub</Text>
          <Text style={styles.tagline}>Find your dream job today</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Create account</Text>
          <Text style={styles.subheading}>Join thousands of professionals</Text>

          <Input label="Full name *" value={form.fullName} onChangeText={set('fullName')} placeholder="John Doe" />
          <Input label="Email address *" value={form.email} onChangeText={set('email')}
            placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" />
          <Input label="Password * (min 6 chars)" value={form.password} onChangeText={set('password')}
            placeholder="Create a password" secureTextEntry />
          <Input label="Phone number" value={form.phone} onChangeText={set('phone')}
            placeholder="+91 9876543210" keyboardType="phone-pad" />
          <Input label="Location" value={form.location} onChangeText={set('location')}
            placeholder="e.g. Hyderabad" />

          {/* Role selector */}
          <Text style={styles.roleLabel}>I am a</Text>
          <View style={styles.roleRow}>
            {(['SEEKER', 'RECRUITER'] as const).map((r) => (
              <TouchableOpacity
                key={r}
                onPress={() => setForm(f => ({ ...f, role: r }))}
                style={[styles.roleBtn, form.role === r && styles.roleBtnActive]}
              >
                <Text style={[styles.roleBtnText, form.role === r && styles.roleBtnTextActive]}>
                  {r === 'SEEKER' ? '🔍 Job Seeker' : '🏢 Recruiter'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Button
            title={loading ? 'Creating account…' : 'Create Account'}
            onPress={submit}
            loading={loading}
            disabled={loading}
            style={styles.submitBtn}
          />

          <TouchableOpacity
            style={styles.loginLink}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.loginText}>
              Already have an account?{' '}
              <Text style={styles.loginHighlight}>Sign in</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  container: { flexGrow: 1, justifyContent: 'center', padding: Spacing[5] },
  brand: { alignItems: 'center', marginBottom: Spacing[6] },
  logoBox: {
    width: 56, height: 56, borderRadius: 16,
    backgroundColor: Colors.primary,
    justifyContent: 'center', alignItems: 'center', marginBottom: 10,
    ...Shadow.md,
  },
  logoText: { color: Colors.white, fontSize: 26, fontWeight: '900' },
  appName: { fontSize: Typography['2xl'], fontWeight: '800', color: Colors.gray900 },
  tagline: { fontSize: Typography.sm, color: Colors.gray400, marginTop: 4 },

  card: {
    backgroundColor: Colors.white, borderRadius: Radius.xl,
    padding: Spacing[6], borderWidth: 1, borderColor: Colors.borderLight,
    ...Shadow.md,
  },
  heading: { fontSize: Typography.xl, fontWeight: '700', color: Colors.gray900, marginBottom: 4 },
  subheading: { fontSize: Typography.sm, color: Colors.gray400, marginBottom: Spacing[5] },

  roleLabel: { fontSize: Typography.xs, color: Colors.gray500, marginBottom: 8, fontWeight: '500' },
  roleRow: { flexDirection: 'row', gap: 10, marginBottom: Spacing[4] },
  roleBtn: {
    flex: 1, paddingVertical: 10, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border, alignItems: 'center',
  },
  roleBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  roleBtnText: { fontSize: Typography.sm, color: Colors.gray600, fontWeight: '500' },
  roleBtnTextActive: { color: Colors.white },

  submitBtn: { marginTop: Spacing[2] },
  loginLink: { marginTop: Spacing[5], alignItems: 'center' },
  loginText: { fontSize: Typography.sm, color: Colors.gray500 },
  loginHighlight: { color: Colors.primary, fontWeight: '600' },
});
