import React from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  TextInputProps,
  TouchableOpacityProps,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { Colors, Radius, Spacing, Typography, Shadow, STATUS_COLORS } from '../theme';

// ── Loading Spinner ───────────────────────────────────────────
export function Spinner({ size = 'large', color = Colors.primary }: {
  size?: 'small' | 'large'; color?: string;
}) {
  return (
    <View style={styles.spinnerContainer}>
      <ActivityIndicator size={size} color={color} />
    </View>
  );
}

// ── Status Badge ──────────────────────────────────────────────
export function StatusBadge({ status }: { status: string }) {
  const style = STATUS_COLORS[status] || { bg: Colors.gray100, text: Colors.gray600, border: Colors.gray200 };
  return (
    <View style={[styles.badge, { backgroundColor: style.bg, borderColor: style.border }]}>
      <Text style={[styles.badgeText, { color: style.text }]}>
        {status?.charAt(0) + status?.slice(1).toLowerCase()}
      </Text>
    </View>
  );
}

// ── KPI Card ──────────────────────────────────────────────────
export function KpiCard({ label, value, delta, deltaUp }: {
  label: string; value: string | number; delta?: string; deltaUp?: boolean;
}) {
  return (
    <View style={styles.kpiCard}>
      <Text style={styles.kpiLabel}>{label}</Text>
      <Text style={styles.kpiValue}>{value}</Text>
      {delta && (
        <Text style={[styles.kpiDelta, { color: deltaUp ? Colors.success : Colors.danger }]}>
          {deltaUp ? '↑' : '↓'} {delta}
        </Text>
      )}
    </View>
  );
}

// ── Button ────────────────────────────────────────────────────
export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'ghost';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}) {
  const variantStyle = {
    primary:   { bg: Colors.primary, text: Colors.white, border: Colors.primary },
    secondary: { bg: Colors.white, text: Colors.gray700, border: Colors.border },
    danger:    { bg: Colors.dangerLight, text: Colors.danger, border: '#FECACA' },
    success:   { bg: Colors.successLight, text: Colors.success, border: '#BBF7D0' },
    ghost:     { bg: 'transparent', text: Colors.primary, border: 'transparent' },
  }[variant];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.btn,
        { backgroundColor: variantStyle.bg, borderColor: variantStyle.border },
        (disabled || loading) && styles.btnDisabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variantStyle.text} />
      ) : (
        <Text style={[styles.btnText, { color: variantStyle.text }]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

// ── Input ─────────────────────────────────────────────────────
export function Input({
  label,
  error,
  style,
  containerStyle,
  ...props
}: TextInputProps & { label?: string; error?: string; containerStyle?: ViewStyle }) {
  return (
    <View style={[styles.inputContainer, containerStyle]}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <TextInput
        style={[styles.input, error ? styles.inputError : null, style as any]}
        placeholderTextColor={Colors.gray400}
        {...props}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

// ── Card ──────────────────────────────────────────────────────
export function Card({
  title,
  action,
  children,
  style,
}: {
  title?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  return (
    <View style={[styles.card, style]}>
      {title && (
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{title}</Text>
          {action}
        </View>
      )}
      {children}
    </View>
  );
}

// ── Empty State ───────────────────────────────────────────────
export function EmptyState({
  icon = '◈',
  message,
  action,
}: {
  icon?: string;
  message: string;
  action?: React.ReactNode;
}) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>{icon}</Text>
      <Text style={styles.emptyMessage}>{message}</Text>
      {action}
    </View>
  );
}

// ── Section Header ─────────────────────────────────────────────
export function SectionHeader({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action && (
        <TouchableOpacity onPress={onAction}>
          <Text style={styles.sectionAction}>{action}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ── Avatar ────────────────────────────────────────────────────
export function Avatar({
  name,
  size = 40,
  bg = Colors.primaryLight,
  color = Colors.primary,
}: {
  name: string;
  size?: number;
  bg?: string;
  color?: string;
}) {
  const initials = (name || '?')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: bg },
      ]}
    >
      <Text style={[styles.avatarText, { color, fontSize: size * 0.35 }]}>{initials}</Text>
    </View>
  );
}

// ── Bar Chart ─────────────────────────────────────────────────
export function BarChart({
  data,
  color = Colors.primary,
}: {
  data: { label: string; value: number }[];
  color?: string;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <View style={styles.barChart}>
      {data.map((d) => (
        <View key={d.label} style={styles.barRow}>
          <Text style={styles.barLabel} numberOfLines={1}>{d.label}</Text>
          <View style={styles.barTrack}>
            <View
              style={[
                styles.barFill,
                { width: `${Math.round((d.value / max) * 100)}%` as any, backgroundColor: color },
              ]}
            />
          </View>
          <Text style={styles.barValue}>{d.value}</Text>
        </View>
      ))}
    </View>
  );
}

// ── Skill Chip ────────────────────────────────────────────────
const PROF_COLORS: Record<string, { bg: string; text: string }> = {
  BEGINNER:     { bg: Colors.gray100, text: Colors.gray600 },
  INTERMEDIATE: { bg: Colors.primaryLight, text: Colors.primary },
  ADVANCED:     { bg: Colors.successLight, text: Colors.success },
  EXPERT:       { bg: Colors.purpleLight, text: Colors.purple },
};

export function SkillChip({
  skill,
  proficiency,
  onRemove,
}: {
  skill: string;
  proficiency?: string;
  onRemove?: () => void;
}) {
  const col = PROF_COLORS[proficiency || 'INTERMEDIATE'] || PROF_COLORS.INTERMEDIATE;
  return (
    <View style={[styles.skillChip, { backgroundColor: col.bg }]}>
      <Text style={[styles.skillChipText, { color: col.text }]}>{skill}</Text>
      {proficiency && (
        <Text style={[styles.skillProfText, { color: col.text }]}>
          {' '}{proficiency[0]}
        </Text>
      )}
      {onRemove && (
        <TouchableOpacity onPress={onRemove} style={styles.skillRemove}>
          <Text style={{ color: col.text, fontSize: 14 }}>×</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ── Divider ───────────────────────────────────────────────────
export function Divider({ style }: { style?: ViewStyle }) {
  return <View style={[styles.divider, style]} />;
}

// ── Styles ────────────────────────────────────────────────────
const styles = StyleSheet.create({
  spinnerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },

  badge: {
    paddingHorizontal: 8, paddingVertical: 2,
    borderRadius: Radius.full, borderWidth: 1,
    alignSelf: 'flex-start',
  },
  badgeText: { fontSize: Typography.xs, fontWeight: '600' },

  kpiCard: {
    flex: 1, backgroundColor: Colors.gray50,
    borderRadius: Radius.lg, padding: Spacing[4],
    margin: Spacing[1],
  },
  kpiLabel: { fontSize: Typography.xs, color: Colors.gray400, marginBottom: 4 },
  kpiValue: { fontSize: Typography['2xl'], fontWeight: '700', color: Colors.gray900 },
  kpiDelta: { fontSize: Typography.xs, marginTop: 2 },

  btn: {
    paddingVertical: 11, paddingHorizontal: Spacing[4],
    borderRadius: Radius.lg, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  btnText: { fontSize: Typography.sm, fontWeight: '600' },
  btnDisabled: { opacity: 0.5 },

  inputContainer: { marginBottom: Spacing[3] },
  inputLabel: { fontSize: Typography.xs, color: Colors.gray500, marginBottom: 4, fontWeight: '500' },
  input: {
    borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.md, paddingHorizontal: 12,
    paddingVertical: 10, fontSize: Typography.sm,
    color: Colors.gray900, backgroundColor: Colors.white,
  },
  inputError: { borderColor: Colors.danger },
  errorText: { fontSize: Typography.xs, color: Colors.danger, marginTop: 3 },

  card: {
    backgroundColor: Colors.white, borderRadius: Radius.xl,
    padding: Spacing[4], borderWidth: 1, borderColor: Colors.borderLight,
    ...Shadow.sm,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing[3] },
  cardTitle: { fontSize: Typography.sm, fontWeight: '600', color: Colors.gray800 },

  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyIcon: { fontSize: 40, color: Colors.gray300, marginBottom: 12 },
  emptyMessage: { fontSize: Typography.sm, color: Colors.gray400, textAlign: 'center', maxWidth: 260 },

  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: Spacing[3],
  },
  sectionTitle: { fontSize: Typography.base, fontWeight: '600', color: Colors.gray900 },
  sectionAction: { fontSize: Typography.xs, color: Colors.primary, fontWeight: '500' },

  avatar: { justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontWeight: '700' },

  barChart: { gap: 8 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  barLabel: { width: 80, fontSize: Typography.xs, color: Colors.gray500, textAlign: 'right' },
  barTrack: { flex: 1, height: 8, backgroundColor: Colors.gray50, borderRadius: Radius.full, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: Radius.full },
  barValue: { width: 28, fontSize: Typography.xs, color: Colors.gray500 },

  skillChip: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: Radius.full, marginRight: 6, marginBottom: 6,
  },
  skillChipText: { fontSize: Typography.xs, fontWeight: '600' },
  skillProfText: { fontSize: 10, opacity: 0.6 },
  skillRemove: { marginLeft: 4 },

  divider: { height: 1, backgroundColor: Colors.borderLight, marginVertical: Spacing[2] },
});
