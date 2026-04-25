import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity, RefreshControl, Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { recommendAPI, appsAPI, savedJobsAPI } from '../../api';
import Header from '../../components/Header';
import { Spinner, EmptyState, StatusBadge } from '../../components/UI';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../theme';

export default function RecommendationsScreen() {
  const navigation = useNavigation<any>();
  const [recs, setRecs] = useState<any[]>([]);
  const [appliedIds, setApplied] = useState(new Set<number>());
  const [savedIds, setSaved] = useState(new Set<number>());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const [recRes, appRes, savedRes] = await Promise.all([
        recommendAPI.get(20),
        appsAPI.myApplications(true),
        savedJobsAPI.list(),
      ]);
      setRecs(recRes.data || []);
      setApplied(new Set((appRes.data || []).map((a: any) => a.jobId)));
      setSaved(new Set((savedRes.data || []).map((s: any) => s.job?.id)));
    } catch {}
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { load(); }, []);

  const handleApply = async (jobId: number) => {
    try {
      await appsAPI.apply({ jobId });
      setApplied(prev => new Set([...prev, jobId]));
      Alert.alert('Success', 'Application submitted!');
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.error || 'Apply failed');
    }
  };

  const handleSave = async (jobId: number) => {
    if (savedIds.has(jobId)) {
      await savedJobsAPI.unsave(jobId);
      setSaved(prev => { const s = new Set(prev); s.delete(jobId); return s; });
    } else {
      await savedJobsAPI.save(jobId);
      setSaved(prev => new Set([...prev, jobId]));
    }
  };

  if (loading) return (
    <View style={styles.flex}>
      <Header title="Recommended for you" subtitle="Jobs matched to your skills" />
      <Spinner />
    </View>
  );

  return (
    <View style={styles.flex}>
      <Header title="Recommended for you" subtitle="Jobs matched to your skills" />
      {recs.length === 0 ? (
        <EmptyState
          icon="🎯"
          message="Add your skills in your profile to get personalised job recommendations."
          action={
            <TouchableOpacity onPress={() => navigation.navigate('Profile')} style={styles.updateBtn}>
              <Text style={styles.updateBtnText}>Update Skills</Text>
            </TouchableOpacity>
          }
        />
      ) : (
        <FlatList
          data={recs}
          keyExtractor={({ job }) => String(job.id)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.primary} />
          }
          ListHeaderComponent={
            <Text style={styles.count}>{recs.length} jobs matched to your profile</Text>
          }
          renderItem={({ item: { job, matchScore } }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => navigation.navigate('JobDetail', { id: job.id })}
              activeOpacity={0.9}
            >
              <View style={styles.cardTop}>
                <View style={styles.logo}>
                  <Text style={styles.logoText}>{job.companyName?.[0]}</Text>
                </View>
                <View style={styles.info}>
                  <Text style={styles.jobTitle} numberOfLines={1}>{job.title}</Text>
                  <Text style={styles.jobSub}>{job.companyName} · {job.location}</Text>
                  {/* Match bar */}
                  <View style={styles.matchRow}>
                    <View style={styles.matchTrack}>
                      <View style={[styles.matchFill, {
                        width: `${matchScore}%` as any,
                        backgroundColor: matchScore >= 80 ? Colors.success
                          : matchScore >= 50 ? Colors.warning : Colors.gray400,
                      }]} />
                    </View>
                    <Text style={styles.matchPct}>{matchScore}% match</Text>
                  </View>
                </View>
                <View style={[styles.matchBadge, {
                  backgroundColor: matchScore >= 80 ? Colors.successLight
                    : matchScore >= 50 ? Colors.warningLight : Colors.gray100,
                }]}>
                  <Text style={[styles.matchBadgeText, {
                    color: matchScore >= 80 ? Colors.success
                      : matchScore >= 50 ? Colors.warning : Colors.gray500,
                  }]}>{matchScore}%</Text>
                </View>
              </View>

              <View style={styles.tagsRow}>
                <StatusBadge status={job.workType} />
                {job.salaryMin && job.salaryMax && (
                  <Text style={styles.salary}>₹{job.salaryMin}–{job.salaryMax} LPA</Text>
                )}
              </View>

              {job.skills?.length > 0 && (
                <View style={styles.skillsRow}>
                  {job.skills.slice(0, 5).map((s: string) => (
                    <View key={s} style={styles.skillChip}>
                      <Text style={styles.skillText}>{s}</Text>
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.actions}>
                <TouchableOpacity
                  onPress={() => handleSave(job.id)}
                  style={[styles.actionBtn, savedIds.has(job.id) ? styles.savedBtn : styles.saveBtn]}
                >
                  <Text style={[styles.actionBtnText, savedIds.has(job.id) ? styles.savedText : styles.saveText]}>
                    {savedIds.has(job.id) ? '♥ Saved' : '♡ Save'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleApply(job.id)}
                  disabled={appliedIds.has(job.id)}
                  style={[styles.actionBtn, appliedIds.has(job.id) ? styles.appliedBtn : styles.applyBtn]}
                >
                  <Text style={[styles.actionBtnText, appliedIds.has(job.id) ? styles.appliedText : styles.applyText]}>
                    {appliedIds.has(job.id) ? 'Applied ✓' : 'Apply Now'}
                  </Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing[4] },
  count: { fontSize: Typography.xs, color: Colors.gray400, marginBottom: Spacing[3] },
  card: {
    backgroundColor: Colors.white, borderRadius: Radius.xl,
    padding: Spacing[4], marginBottom: Spacing[3],
    borderWidth: 1, borderColor: Colors.borderLight, ...Shadow.sm,
  },
  cardTop: { flexDirection: 'row', gap: 12, marginBottom: 10 },
  logo: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  logoText: { fontSize: 18, fontWeight: '700', color: Colors.primary },
  info: { flex: 1 },
  jobTitle: { fontSize: Typography.sm, fontWeight: '700', color: Colors.gray900 },
  jobSub: { fontSize: Typography.xs, color: Colors.gray500, marginTop: 2 },
  matchRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  matchTrack: { flex: 1, height: 5, backgroundColor: Colors.gray100, borderRadius: 99, overflow: 'hidden' },
  matchFill: { height: '100%', borderRadius: 99 },
  matchPct: { fontSize: 10, color: Colors.gray400 },
  matchBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 99, alignSelf: 'flex-start' },
  matchBadgeText: { fontSize: Typography.xs, fontWeight: '700' },
  tagsRow: { flexDirection: 'row', gap: 8, alignItems: 'center', marginBottom: 8 },
  salary: { fontSize: Typography.xs, color: Colors.gray500 },
  skillsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: 10 },
  skillChip: { backgroundColor: Colors.gray50, paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.sm },
  skillText: { fontSize: Typography.xs, color: Colors.gray600 },
  actions: {
    flexDirection: 'row', gap: 8, justifyContent: 'flex-end',
    paddingTop: 10, borderTopWidth: 1, borderTopColor: Colors.borderLight,
  },
  actionBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: Radius.md, borderWidth: 1 },
  actionBtnText: { fontSize: Typography.xs, fontWeight: '600' },
  saveBtn: { borderColor: Colors.border },
  saveText: { color: Colors.gray600 },
  savedBtn: { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' },
  savedText: { color: Colors.warning },
  applyBtn: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  applyText: { color: Colors.white },
  appliedBtn: { backgroundColor: Colors.successLight, borderColor: '#BBF7D0' },
  appliedText: { color: Colors.success },
  updateBtn: {
    marginTop: 12, backgroundColor: Colors.primary,
    paddingHorizontal: 20, paddingVertical: 10, borderRadius: Radius.lg,
  },
  updateBtnText: { color: Colors.white, fontSize: Typography.sm, fontWeight: '600' },
});
