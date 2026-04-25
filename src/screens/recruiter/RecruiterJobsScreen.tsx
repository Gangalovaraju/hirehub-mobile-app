import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  Alert, RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { jobsAPI } from '../../api';
import Header from '../../components/Header';
import { StatusBadge, Spinner, EmptyState } from '../../components/UI';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../theme';

export default function RecruiterJobsScreen() {
  const navigation = useNavigation<any>();
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const { data } = await jobsAPI.myJobs();
      setJobs(data);
    } catch {}
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { load(); }, []);

  const closeJob = async (id: number) => {
    try {
      await jobsAPI.update(id, { status: 'CLOSED' });
      setJobs(prev => prev.map(j => j.id === id ? { ...j, status: 'CLOSED' } : j));
    } catch { Alert.alert('Error', 'Failed to close job'); }
  };

  const deleteJob = (id: number) => {
    Alert.alert('Delete Job', 'This cannot be undone. Continue?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await jobsAPI.delete(id);
            setJobs(prev => prev.filter(j => j.id !== id));
          } catch { Alert.alert('Error', 'Failed to delete job'); }
        },
      },
    ]);
  };

  if (loading) return (
    <View style={styles.flex}>
      <Header title="My Jobs" />
      <Spinner />
    </View>
  );

  return (
    <View style={styles.flex}>
      <Header
        title="My Jobs"
        subtitle={`${jobs.length} total · ${jobs.filter(j => j.status === 'ACTIVE').length} active`}
        rightAction={
          <TouchableOpacity onPress={() => navigation.navigate('PostJob')} style={styles.postBtn}>
            <Text style={styles.postBtnText}>+ Post Job</Text>
          </TouchableOpacity>
        }
      />
      {jobs.length === 0 ? (
        <EmptyState
          icon="⊞"
          message="No jobs posted yet."
          action={
            <TouchableOpacity onPress={() => navigation.navigate('PostJob')} style={styles.firstJobBtn}>
              <Text style={styles.firstJobBtnText}>Post your first job</Text>
            </TouchableOpacity>
          }
        />
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.primary} />
          }
          renderItem={({ item: job }) => (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.logo}>
                  <Text style={styles.logoText}>{job.companyName?.[0] || '?'}</Text>
                </View>
                <View style={styles.info}>
                  <View style={styles.titleRow}>
                    <Text style={styles.jobTitle} numberOfLines={1}>{job.title}</Text>
                    <StatusBadge status={job.status} />
                  </View>
                  <Text style={styles.jobMeta}>{job.companyName} · {job.location} · {job.workType}</Text>
                  {job.skills?.length > 0 && (
                    <View style={styles.skillsRow}>
                      {job.skills.slice(0, 4).map((s: string) => (
                        <View key={s} style={styles.skillChip}>
                          <Text style={styles.skillText}>{s}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              </View>

              <View style={styles.statsRow}>
                <View style={styles.stat}>
                  <Text style={styles.statValue}>{job.applicationCount}</Text>
                  <Text style={styles.statLabel}>applicants</Text>
                </View>
                <View style={styles.stat}>
                  <Text style={styles.statValue}>{job.viewCount}</Text>
                  <Text style={styles.statLabel}>views</Text>
                </View>
                {job.postedAt && (
                  <Text style={styles.postedDate}>
                    Posted {new Date(job.postedAt).toLocaleDateString('en-IN')}
                  </Text>
                )}
              </View>

              <View style={styles.actions}>
                <TouchableOpacity
                  onPress={() => navigation.navigate('Candidates')}
                  style={styles.viewCandBtn}
                >
                  <Text style={styles.viewCandText}>View Candidates</Text>
                </TouchableOpacity>
                {job.status === 'ACTIVE' && (
                  <TouchableOpacity onPress={() => closeJob(job.id)} style={styles.closeBtn}>
                    <Text style={styles.closeBtnText}>Close</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity onPress={() => deleteJob(job.id)} style={styles.deleteBtn}>
                  <Text style={styles.deleteBtnText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing[4] },
  postBtn: {
    backgroundColor: Colors.primary, paddingHorizontal: 10,
    paddingVertical: 5, borderRadius: Radius.md,
  },
  postBtnText: { color: Colors.white, fontSize: Typography.xs, fontWeight: '600' },
  firstJobBtn: {
    marginTop: 12, backgroundColor: Colors.primary,
    paddingHorizontal: 20, paddingVertical: 10, borderRadius: Radius.lg,
  },
  firstJobBtnText: { color: Colors.white, fontSize: Typography.sm, fontWeight: '600' },
  card: {
    backgroundColor: Colors.white, borderRadius: Radius.xl,
    padding: Spacing[4], marginBottom: Spacing[3],
    borderWidth: 1, borderColor: Colors.borderLight, ...Shadow.sm,
  },
  cardTop: { flexDirection: 'row', gap: 12, marginBottom: Spacing[3] },
  logo: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  logoText: { fontSize: 18, fontWeight: '700', color: Colors.primary },
  info: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  jobTitle: { fontSize: Typography.sm, fontWeight: '700', color: Colors.gray900, flex: 1 },
  jobMeta: { fontSize: Typography.xs, color: Colors.gray400 },
  skillsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 6 },
  skillChip: { backgroundColor: Colors.gray50, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 4 },
  skillText: { fontSize: Typography.xs, color: Colors.gray500 },
  statsRow: {
    flexDirection: 'row', gap: 20, alignItems: 'center',
    paddingVertical: Spacing[3], borderTopWidth: 1,
    borderBottomWidth: 1, borderColor: Colors.borderLight, marginBottom: Spacing[3],
  },
  stat: { alignItems: 'center' },
  statValue: { fontSize: Typography.lg, fontWeight: '700', color: Colors.gray900 },
  statLabel: { fontSize: Typography.xs, color: Colors.gray400 },
  postedDate: { flex: 1, textAlign: 'right', fontSize: Typography.xs, color: Colors.gray400 },
  actions: { flexDirection: 'row', gap: 8 },
  viewCandBtn: {
    flex: 1, backgroundColor: Colors.primaryLight, paddingVertical: 8,
    borderRadius: Radius.md, alignItems: 'center',
  },
  viewCandText: { fontSize: Typography.xs, color: Colors.primary, fontWeight: '600' },
  closeBtn: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.md,
    borderWidth: 1, borderColor: Colors.border,
  },
  closeBtnText: { fontSize: Typography.xs, color: Colors.gray600 },
  deleteBtn: { backgroundColor: Colors.dangerLight, paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.md },
  deleteBtnText: { fontSize: Typography.xs, color: Colors.danger, fontWeight: '600' },
});
