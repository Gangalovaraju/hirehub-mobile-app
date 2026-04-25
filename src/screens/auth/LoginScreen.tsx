import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { loginThunk, clearError } from '../../store/authSlice';
import { Input, Button } from '../../components/UI';
import { Colors, Radius, Spacing, Typography, Shadow } from '../../theme';

const DEMO_CREDS = {
  SEEKER:    { email: 'seeker@demo.com',    password: 'demo123' },
  RECRUITER: { email: 'recruiter@demo.com', password: 'demo123' },
  ADMIN:     { email: 'admin@demo.com',     password: 'demo123' },
};

export default function LoginScreen({ navigation }: any) {
  const dispatch = useDispatch<AppDispatch>();
  const { loading, error } = useSelector((s: RootState) => s.auth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (error) {
      Alert.alert('Login Failed', error);
      dispatch(clearError());
    }
  }, [error]);

  const submit = () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    dispatch(loginThunk({ email: email.trim(), password }));
  };

  const demoLogin = (role: keyof typeof DEMO_CREDS) => {
    dispatch(loginThunk(DEMO_CREDS[role]));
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
          <Text style={styles.tagline}>Your career starts here</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <Text style={styles.heading}>Welcome back</Text>
          <Text style={styles.subheading}>Sign in to your account</Text>

          <Input
            label="Email address"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Your password"
            secureTextEntry
          />

          <Button
            title={loading ? 'Signing in…' : 'Sign In'}
            onPress={submit}
            loading={loading}
            disabled={loading}
            style={styles.submitBtn}
          />

          {/* Demo logins */}
          <View style={styles.demoSection}>
            <Text style={styles.demoLabel}>— Quick demo login —</Text>
            <View style={styles.demoRow}>
              {(['SEEKER', 'RECRUITER', 'ADMIN'] as const).map((role) => (
                <TouchableOpacity
                  key={role}
                  onPress={() => demoLogin(role)}
                  style={styles.demoBtn}
                >
                  <Text style={styles.demoBtnText}>
                    {role.charAt(0) + role.slice(1).toLowerCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TouchableOpacity
            style={styles.registerLink}
            onPress={() => navigation.navigate('Register')}
          >
            <Text style={styles.registerText}>
              No account?{' '}
              <Text style={styles.registerHighlight}>Register here</Text>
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
  brand: { alignItems: 'center', marginBottom: Spacing[8] },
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

  submitBtn: { marginTop: Spacing[2] },

  demoSection: { marginTop: Spacing[5] },
  demoLabel: { fontSize: Typography.xs, color: Colors.gray400, textAlign: 'center', marginBottom: Spacing[2] },
  demoRow: { flexDirection: 'row', gap: 8 },
  demoBtn: {
    flex: 1, paddingVertical: 8, borderRadius: Radius.md,
    borderWidth: 1, borderColor: Colors.border, alignItems: 'center',
  },
  demoBtnText: { fontSize: Typography.xs, color: Colors.gray600, fontWeight: '500' },

  registerLink: { marginTop: Spacing[5], alignItems: 'center' },
  registerText: { fontSize: Typography.sm, color: Colors.gray500 },
  registerHighlight: { color: Colors.primary, fontWeight: '600' },
});
