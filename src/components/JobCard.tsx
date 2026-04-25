import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Colors, Radius, Shadow, Typography, Spacing } from '../theme';
import { StatusBadge } from './UI';
import { Job } from '../types';

interface Props {
  job: Job;
  applied?: boolean;
  saved?: boolean;
  onApply?: (jobId: number) => void;
  onSave?: (jobId: number) => void;
  compact?: boolean;
}

const COMPANY_COLORS = [
  { bg: '#EFF6FF', text: '#2563EB' },
  { bg: '#F0FDF4', text: '#16A34A' },
  { bg: '#F5F3FF', text: '#7C3AED' },
  { bg: '#FFF7ED', text: '#EA580C' },
  { bg: '#F0FDFA', text: '#0D9488' },
  { bg: '#FDF2F8', text: '#C026D3' },
];

function getCompanyColor(name: string) {
  const idx = (name?.charCodeAt(0) || 0) % COMPANY_COLORS.length;
  return COMPANY_COLORS[idx];
}

export default function JobCard({ job, applied, saved, onApply, onSave, compact = false }: Props) {
  const navigation = useNavigation<any>();
  const color = getCompanyColor(job.companyName);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('JobDetail', { id: job.id })}
      activeOpacity={0.92}
    >
      {/* Top row */}
      <View style={styles.header}>
        <View style={[styles.logoContainer, { backgroundColor: color.bg }]}>
          <Text style={[styles.logoText, { color: color.text }]}>
            {job.companyName?.[0]?.toUpperCase() || '?'}
          </Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.title} numberOfLines={1}>{job.title}</Text>
          <Text style={styles.company} numberOfLines={1}>{job.companyName}</Text>
        </View>
        <StatusBadge status={job.workType} />
      </View>

      {/* Location */}
      <View style={styles.locationRow}>
        <Text style={styles.locationIcon}>📍</Text>
        <Text style={styles.locationText}>{job.location || 'Location not specified'}</Text>
        {job.postedAt && (
          <Text style={styles.postedAt}>
            {' · '}{new Date(job.postedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
          </Text>
        )}
      </View>

      {/* Skills */}
      {!compact && job.skills && job.skills.length > 0 && (
        <View style={styles.skillsRow}>
          {job.skills.slice(0, 3).map((s) => (
            <View key={s} style={styles.skillChip}>
              <Text style={styles.skillText}>{s}</Text>
            </View>
          ))}
          {job.skills.length > 3 && (
            <View style={styles.skillChipMore}>
              <Text style={styles.moreText}>+{job.skills.length - 3}</Text>
            </View>
          )}
        </View>
      )}

      <View style={styles.divider} />

      {/* Footer */}
      <View style={styles.footer}>
        <View>
          {(job.salaryMin || job.salaryMax) ? (
            <Text style={styles.salary}>₹{job.salaryMin}–{job.salaryMax} LPA</Text>
          ) : (
            <Text style={styles.salaryNa}>Salary not disclosed</Text>
          )}
          {job.experienceRequired && (
            <Text style={styles.exp}>🧑‍💻 {job.experienceRequired}</Text>
          )}
        </View>
        <View style={styles.actions}>
          {onSave && (
            <TouchableOpacity
              onPress={() => onSave(job.id)}
              style={[styles.saveBtn, saved && styles.saveBtnActive]}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={[styles.saveIcon, saved && styles.saveIconActive]}>
                {saved ? '♥' : '♡'}
              </Text>
              <Text style={[styles.saveBtnText, saved && styles.saveBtnTextActive]}>
                {saved ? 'Saved' : 'Save'}
              </Text>
            </TouchableOpacity>
          )}
          {onApply && (
            <TouchableOpacity
              onPress={() => onApply(job.id)}
              disabled={applied}
              style={[styles.applyBtn, applied && styles.applyBtnApplied]}
            >
              <Text style={[styles.applyBtnText, applied && styles.applyBtnTextApplied]}>
                {applied ? '✓ Applied' : 'Apply Now'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing[4],
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: Spacing[3],
    ...Shadow.sm,
  },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 8 },
  logoContainer: { width: 46, height: 46, borderRadius: Radius.lg, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  logoText: { fontSize: Typography.lg, fontWeight: '800' },
  headerInfo: { flex: 1, minWidth: 0 },
  title: { fontSize: Typography.base, fontWeight: '700', color: Colors.gray900, lineHeight: 20 },
  company: { fontSize: Typography.xs, color: Colors.gray500, marginTop: 2 },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  locationIcon: { fontSize: 11, marginRight: 3 },
  locationText: { fontSize: Typography.xs, color: Colors.gray500, flex: 1 },
  postedAt: { fontSize: Typography.xs, color: Colors.gray400 },
  skillsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginBottom: 12 },
  skillChip: { backgroundColor: Colors.gray100, paddingHorizontal: 9, paddingVertical: 3, borderRadius: Radius.full },
  skillChipMore: { backgroundColor: Colors.primaryLight, paddingHorizontal: 9, paddingVertical: 3, borderRadius: Radius.full },
  skillText: { fontSize: 11, color: Colors.gray600, fontWeight: '500' },
  moreText: { fontSize: 11, color: Colors.primary, fontWeight: '600' },
  divider: { height: 1, backgroundColor: Colors.borderLight, marginBottom: 10 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  salary: { fontSize: Typography.sm, fontWeight: '700', color: Colors.gray900 },
  salaryNa: { fontSize: Typography.xs, color: Colors.gray400, fontStyle: 'italic' },
  exp: { fontSize: Typography.xs, color: Colors.gray500, marginTop: 2 },
  actions: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  saveBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 7, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.white },
  saveBtnActive: { borderColor: '#FDE68A', backgroundColor: '#FFFBEB' },
  saveIcon: { fontSize: 13, color: Colors.gray400 },
  saveIconActive: { color: Colors.warning },
  saveBtnText: { fontSize: Typography.xs, color: Colors.gray600, fontWeight: '600' },
  saveBtnTextActive: { color: Colors.warning },
  applyBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: Radius.md, backgroundColor: Colors.primary },
  applyBtnApplied: { backgroundColor: Colors.successLight },
  applyBtnText: { fontSize: Typography.xs, fontWeight: '700', color: Colors.white },
  applyBtnTextApplied: { color: Colors.success },
});