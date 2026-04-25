import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  Modal, TextInput, Alert, Linking,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { jobsAPI, appsAPI, companyAPI, savedJobsAPI, recommendAPI } from '../../api';
import Header from '../../components/Header';
import { StatusBadge, Spinner, Button } from '../../components/UI';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../theme';

export default function JobDetailScreen({ route, navigation }: any) {
  const { id } = route.params;
  const { user } = useSelector((s: RootState) => s.auth);
  const isSeeker = user?.role === 'SEEKER';

  const [job, setJob] = useState<any>(null);
  const [company, setCompany] = useState<any>(null);
  const [similar, setSimilar] = useState<any[]>([]);
  const [applied, setApplied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [matchScore, setMatch] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [showApply, setShowApply] = useState(false);
  const [coverLetter, setCover] = useState('');
  const [applying, setApplying] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await jobsAPI.getById(id);
      setJob(data);
      if (data.companyId) {
        companyAPI.getById(data.companyId).then(({ data: c }) => setCompany(c)).catch(() => {});
      }
      jobsAPI.search({ keyword: data.title.split(' ')[0], size: 4 })
        .then(({ data: s }) => setSimilar((s.content || []).filter((j: any) => j.id !== data.id).slice(0, 3)))
        .catch(() => {});
      if (isSeeker) {
        appsAPI.myApplications(true)
          .then(({ data: apps }) => setApplied(apps.some((a: any) => a.jobId === data.id))).catch(() => {});
        savedJobsAPI.list()
          .then(({ data: sv }) => setSaved(sv.some((s: any) => s.job?.id === data.id))).catch(() => {});
        recommendAPI.matchScore(id)
          .then(({ data: m }) => setMatch(m.score)).catch(() => {});
      }
    } catch {
      Alert.alert('Error', 'Job not found');
      navigation.goBack();
    } finally { setLoading(false); }
  }, [id, isSeeker]);

  useEffect(() => { load(); }, [load]);

  const handleApply = async () => {
    setApplying(true);
    try {
      await appsAPI.apply({ jobId: job.id, coverLetter });
      setApplied(true);
      setShowApply(false);
      Alert.alert('Success', 'Application submitted!');
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.error || 'Apply failed');
    } finally { setApplying(false); }
  };

  const handleSave = async () => {
    try {
      if (saved) {
        await savedJobsAPI.unsave(job.id);
        setSaved(false);
      } else {
        await savedJobsAPI.save(job.id);
        setSaved(true);
      }
    } catch { Alert.alert('Error', 'Action failed'); }
  };

  if (loading) return (
    <View style={styles.flex}>
      <Header title="Job Details" showBack />
      <Spinner />
    </View>
  );
  if (!job) return null;

  const postedDaysAgo = Math.floor((Date.now() - new Date(job.postedAt).getTime()) / 86400000);

  return (
    <View style={styles.flex}>
      <Header title={job.title} subtitle={`${job.companyName} · ${job.location}`} showBack />

      {/* Apply Modal */}
      <Modal visible={showApply} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Apply to {job.title}</Text>
            <Text style={styles.modalLabel}>Cover letter (optional)</Text>
            <TextInput
              style={styles.coverInput}
              multiline numberOfLines={5}
              placeholder="Introduce yourself and why you're a great fit…"
              placeholderTextColor={Colors.gray400}
              value={coverLetter}
              onChangeText={setCover}
            />
            <View style={styles.modalBtns}>
              <Button title="Cancel" onPress={() => setShowApply(false)} variant="secondary" style={styles.modalBtn} />
              <Button title={applying ? 'Submitting…' : 'Submit'} onPress={handleApply} loading={applying} style={styles.modalBtn} />
            </View>
          </View>
        </View>
      </Modal>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Job header */}
        <View style={styles.headerCard}>
          <View style={styles.jobHeader}>
            <View style={styles.companyLogo}>
              <Text style={styles.companyLogoText}>{job.companyName?.[0]}</Text>
            </View>
            <View style={styles.jobMeta}>
              <Text style={styles.jobTitle}>{job.title}</Text>
              <Text style={styles.jobSubtitle}>{job.companyName} · {job.location}</Text>
              <View style={styles.badgeRow}>
                <StatusBadge status={job.workType} />
                <StatusBadge status={job.status} />
                {matchScore !== null && matchScore > 0 && (
                  <View style={styles.matchBadge}>
                    <Text style={styles.matchText}>{matchScore}% match</Text>
                  </View>
                )}
              </View>
            </View>
            <Text style={styles.postedAge}>
              {postedDaysAgo === 0 ? 'Today' : `${postedDaysAgo}d ago`}
            </Text>
          </View>

          {/* Meta pills */}
          <View style={styles.metaPills}>
            {job.salaryMin && job.salaryMax && (
              <View style={styles.metaPill}>
                <Text style={styles.metaIcon}>💰</Text>
                <Text style={styles.metaText}>₹{job.salaryMin}–{job.salaryMax} LPA</Text>
              </View>
            )}
            {job.experienceRequired && (
              <View style={styles.metaPill}>
                <Text style={styles.metaIcon}>🏆</Text>
                <Text style={styles.metaText}>{job.experienceRequired}</Text>
              </View>
            )}
            <View style={styles.metaPill}>
              <Text style={styles.metaIcon}>📍</Text>
              <Text style={styles.metaText}>{job.location}</Text>
            </View>
          </View>

          {/* Stats */}
          <Text style={styles.statsText}>
            {job.viewCount} views · {job.applicationCount} applicants
          </Text>

          {/* CTA */}
          {isSeeker && (
            <View style={styles.cta}>
              {!applied ? (
                <TouchableOpacity onPress={() => setShowApply(true)} style={styles.applyBtn}>
                  <Text style={styles.applyBtnText}>Apply Now</Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.appliedBox}>
                  <Text style={styles.appliedText}>Applied ✓</Text>
                </View>
              )}
              <TouchableOpacity
                onPress={handleSave}
                style={[styles.saveBtn, saved && styles.savedBtn]}
              >
                <Text style={[styles.saveBtnText, saved && styles.savedBtnText]}>
                  {saved ? '♥ Saved' : '♡ Save'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Job Description</Text>
          <Text style={styles.description}>{job.description}</Text>
        </View>

        {/* Skills */}
        {job.skills?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Required Skills</Text>
            <View style={styles.skillsRow}>
              {job.skills.map((s: string) => (
                <View key={s} style={styles.skillChip}>
                  <Text style={styles.skillText}>{s}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Company */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About the Company</Text>
          <View style={styles.companyRow}>
            <View style={styles.companyIcon}>
              <Text style={styles.companyIconText}>{job.companyName?.[0]}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.companyName}>{job.companyName}</Text>
              {company?.industry && <Text style={styles.companyIndustry}>{company.industry}</Text>}
            </View>
          </View>
          {company?.about && <Text style={styles.companyAbout} numberOfLines={4}>{company.about}</Text>}
          <View style={styles.companyMeta}>
            {company?.size && <Text style={styles.companyMetaItem}>👥 {company.size} employees</Text>}
            {company?.headquarters && <Text style={styles.companyMetaItem}>📍 {company.headquarters}</Text>}
            {company?.foundedYear && <Text style={styles.companyMetaItem}>📅 Founded {company.foundedYear}</Text>}
            {company?.website && (
              <TouchableOpacity onPress={() => Linking.openURL(company.website)}>
                <Text style={[styles.companyMetaItem, { color: Colors.primary }]}>🌐 Visit website</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Similar jobs */}
        {similar.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Similar Jobs</Text>
            {similar.map((j: any) => (
              <TouchableOpacity
                key={j.id}
                style={styles.similarJob}
                onPress={() => navigation.push('JobDetail', { id: j.id })}
              >
                <View style={styles.simLogo}>
                  <Text style={styles.simLogoText}>{j.companyName?.[0]}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.simTitle} numberOfLines={1}>{j.title}</Text>
                  <Text style={styles.simSub}>{j.companyName}</Text>
                </View>
                <Text style={styles.simArrow}>›</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing[4], paddingBottom: 32 },
  headerCard: {
    backgroundColor: Colors.white, borderRadius: Radius.xl,
    padding: Spacing[5], marginBottom: Spacing[4],
    borderWidth: 1, borderColor: Colors.borderLight, ...Shadow.sm,
  },
  jobHeader: { flexDirection: 'row', gap: 12, marginBottom: Spacing[4] },
  companyLogo: {
    width: 52, height: 52, borderRadius: 14,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  companyLogoText: { fontSize: 22, fontWeight: '800', color: Colors.primary },
  jobMeta: { flex: 1 },
  jobTitle: { fontSize: Typography.lg, fontWeight: '800', color: Colors.gray900 },
  jobSubtitle: { fontSize: Typography.sm, color: Colors.gray500, marginTop: 2 },
  badgeRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginTop: 6 },
  matchBadge: {
    backgroundColor: Colors.successLight, paddingHorizontal: 8,
    paddingVertical: 2, borderRadius: 99, borderWidth: 1, borderColor: '#BBF7D0',
  },
  matchText: { fontSize: Typography.xs, fontWeight: '700', color: Colors.success },
  postedAge: { fontSize: Typography.xs, color: Colors.gray400 },
  metaPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingVertical: Spacing[3], borderTopWidth: 1, borderBottomWidth: 1, borderColor: Colors.borderLight, marginBottom: Spacing[3] },
  metaPill: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaIcon: { fontSize: 13 },
  metaText: { fontSize: Typography.sm, color: Colors.gray700 },
  statsText: { fontSize: Typography.xs, color: Colors.gray400, marginBottom: Spacing[4] },
  cta: { flexDirection: 'row', gap: 10 },
  applyBtn: { flex: 1, backgroundColor: Colors.primary, paddingVertical: 12, borderRadius: Radius.lg, alignItems: 'center' },
  applyBtnText: { color: Colors.white, fontSize: Typography.sm, fontWeight: '700' },
  appliedBox: { flex: 1, backgroundColor: Colors.successLight, paddingVertical: 12, borderRadius: Radius.lg, alignItems: 'center', borderWidth: 1, borderColor: '#BBF7D0' },
  appliedText: { fontSize: Typography.sm, fontWeight: '700', color: Colors.success },
  saveBtn: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border },
  savedBtn: { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' },
  saveBtnText: { fontSize: Typography.sm, fontWeight: '600', color: Colors.gray600 },
  savedBtnText: { color: Colors.warning },
  section: {
    backgroundColor: Colors.white, borderRadius: Radius.xl,
    padding: Spacing[5], marginBottom: Spacing[4],
    borderWidth: 1, borderColor: Colors.borderLight,
  },
  sectionTitle: { fontSize: Typography.sm, fontWeight: '700', color: Colors.gray800, marginBottom: Spacing[3] },
  description: { fontSize: Typography.sm, color: Colors.gray700, lineHeight: 22 },
  skillsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  skillChip: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.full,
    backgroundColor: Colors.primaryLight, borderWidth: 1, borderColor: '#BFDBFE',
  },
  skillText: { fontSize: Typography.sm, color: Colors.primary, fontWeight: '500' },
  companyRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: Spacing[3] },
  companyIcon: {
    width: 40, height: 40, borderRadius: 10,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center', alignItems: 'center',
  },
  companyIconText: { fontSize: 16, fontWeight: '700', color: Colors.primary },
  companyName: { fontSize: Typography.sm, fontWeight: '600', color: Colors.gray900 },
  companyIndustry: { fontSize: Typography.xs, color: Colors.gray400 },
  companyAbout: { fontSize: Typography.sm, color: Colors.gray600, lineHeight: 20, marginBottom: Spacing[3] },
  companyMeta: { gap: 6 },
  companyMetaItem: { fontSize: Typography.xs, color: Colors.gray500 },
  similarJob: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  simLogo: {
    width: 34, height: 34, borderRadius: 8,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center', alignItems: 'center',
  },
  simLogoText: { fontSize: Typography.sm, fontWeight: '700', color: Colors.primary },
  simTitle: { fontSize: Typography.sm, fontWeight: '600', color: Colors.gray800 },
  simSub: { fontSize: Typography.xs, color: Colors.gray400 },
  simArrow: { fontSize: 20, color: Colors.gray300 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: Colors.white, borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl, padding: Spacing[6],
  },
  modalTitle: { fontSize: Typography.base, fontWeight: '700', color: Colors.gray900, marginBottom: Spacing[4] },
  modalLabel: { fontSize: Typography.xs, color: Colors.gray500, fontWeight: '500', marginBottom: 6 },
  coverInput: {
    borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.md,
    padding: 10, fontSize: Typography.sm, color: Colors.gray900,
    height: 120, textAlignVertical: 'top', marginBottom: Spacing[4],
  },
  modalBtns: { flexDirection: 'row', gap: 10 },
  modalBtn: { flex: 1 },
});
