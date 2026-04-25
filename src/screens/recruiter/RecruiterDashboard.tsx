import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { RootState } from '../../store';
import { jobsAPI, appsAPI } from '../../api';
import { KpiCard, StatusBadge, Card, Spinner, BarChart } from '../../components/UI';
import Header from '../../components/Header';
import { Colors, Spacing, Typography, Radius } from '../../theme';

export default function RecruiterDashboard() {
  const navigation = useNavigation<any>();
  const { user } = useSelector((s: RootState) => s.auth);
  const [jobs, setJobs] = useState<any[]>([]);
  const [candidates, setCands] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [jobsRes, candsRes] = await Promise.all([jobsAPI.myJobs(), appsAPI.allCandidates()]);
      setJobs(jobsRes.data || []);
      setCands(candsRes.data || []);
    } catch {}
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, []);

  if (loading) return (
    <View style={styles.flex}>
      <Header title="Recruiter Dashboard" />
      <Spinner />
    </View>
  );

  const activeJobs = jobs.filter(j => j.status === 'ACTIVE').length;
  const offers = candidates.filter(c => c.status === 'OFFER').length;
  const interviews = candidates.filter(c => c.status === 'INTERVIEW').length;

  const roleData = candidates.reduce((acc: any, c: any) => {
    const title = c.jobTitle || 'Other';
    acc[title] = (acc[title] || 0) + 1;
    return acc;
  }, {});
  const barData = Object.entries(roleData)
    .map(([label, value]) => ({ label, value }))
    .sort((a: any, b: any) => b.value - a.value)
    .slice(0, 5) as any[];

  return (
    <View style={styles.flex}>
      <Header
        title="Recruiter Dashboard"
        subtitle={user?.fullName || ''}
        rightAction={
          <TouchableOpacity onPress={() => navigation.navigate('PostJob')} style={styles.postBtn}>
            <Text style={styles.postBtnText}>+ Post Job</Text>
          </TouchableOpacity>
        }
      />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.primary} />}
      >
        {/* KPIs */}
        <View style={styles.kpiGrid}>
          <KpiCard label="Active Jobs" value={activeJobs} delta="posted" deltaUp />
          <KpiCard label="Applicants" value={candidates.length} delta="total" deltaUp />
          <KpiCard label="Interviews" value={interviews} delta="scheduled" deltaUp />
          <KpiCard label="Offers" value={offers} delta="sent" deltaUp />
        </View>

        {/* Top Candidates */}
        <Card
          title="Top Candidates"
          action={
            <TouchableOpacity onPress={() => navigation.navigate('Candidates')}>
              <Text style={styles.seeAll}>View all →</Text>
            </TouchableOpacity>
          }
          style={styles.card}
        >
          {candidates.length === 0 ? (
            <Text style={styles.emptyText}>No candidates yet</Text>
          ) : (
            candidates.slice(0, 5).map((app: any) => (
              <View key={app.id} style={styles.candItem}>
                <View style={styles.candAvatar}>
                  <Text style={styles.candAvatarText}>
                    {app.applicantName?.split(' ').map((w: string) => w[0]).join('') || '?'}
                  </Text>
                </View>
                <View style={styles.candInfo}>
                  <Text style={styles.candName} numberOfLines={1}>{app.applicantName}</Text>
                  <Text style={styles.candRole} numberOfLines={1}>
                    {app.jobTitle} · {app.applicantLocation}
                  </Text>
                </View>
                <View style={styles.candRight}>
                  {app.matchScore && (
                    <View style={styles.matchBadge}>
                      <Text style={styles.matchText}>{app.matchScore}%</Text>
                    </View>
                  )}
                  <StatusBadge status={app.status} />
                </View>
              </View>
            ))
          )}
        </Card>

        {/* Applications by Role chart */}
        <Card title="Applications by Role" style={styles.card}>
          {barData.length > 0
            ? <BarChart data={barData} color={Colors.purple} />
            : <Text style={styles.emptyText}>No data yet</Text>
          }
        </Card>

        {/* Active Job Listings */}
        <Card
          title="Your Active Jobs"
          action={
            <TouchableOpacity onPress={() => navigation.navigate('Jobs')}>
              <Text style={styles.seeAll}>Manage →</Text>
            </TouchableOpacity>
          }
          style={styles.card}
        >
          {jobs.length === 0 ? (
            <View style={styles.noJobsContainer}>
              <Text style={styles.emptyText}>No jobs posted yet.</Text>
              <TouchableOpacity onPress={() => navigation.navigate('PostJob')}>
                <Text style={styles.linkText}>Post one now →</Text>
              </TouchableOpacity>
            </View>
          ) : (
            jobs.slice(0, 4).map((job: any) => (
              <View key={job.id} style={styles.jobItem}>
                <View style={styles.jobInfo}>
                  <Text style={styles.jobTitle} numberOfLines={1}>{job.title}</Text>
                  <Text style={styles.jobMeta}>{job.location} · {job.workType}</Text>
                </View>
                <View style={styles.jobRight}>
                  <StatusBadge status={job.status} />
                  <Text style={styles.jobApps}>{job.applicationCount} apps</Text>
                </View>
              </View>
            ))
          )}
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  content: { padding: Spacing[4], paddingBottom: 32 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4, marginBottom: Spacing[4] },
  card: { marginBottom: Spacing[4] },
  postBtn: {
    backgroundColor: Colors.primary, paddingHorizontal: 12,
    paddingVertical: 6, borderRadius: Radius.md,
  },
  postBtnText: { color: Colors.white, fontSize: Typography.xs, fontWeight: '600' },
  seeAll: { fontSize: Typography.xs, color: Colors.primary, fontWeight: '500' },
  emptyText: { fontSize: Typography.sm, color: Colors.gray400, textAlign: 'center', paddingVertical: 12 },
  noJobsContainer: { alignItems: 'center' },
  linkText: { fontSize: Typography.xs, color: Colors.primary, marginTop: 4 },
  candItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 10 },
  candAvatar: {
    width: 36, height: 36, borderRadius: 99,
    backgroundColor: Colors.purpleLight,
    justifyContent: 'center', alignItems: 'center',
  },
  candAvatarText: { fontSize: Typography.xs, fontWeight: '700', color: Colors.purple },
  candInfo: { flex: 1, minWidth: 0 },
  candName: { fontSize: Typography.sm, fontWeight: '600', color: Colors.gray800 },
  candRole: { fontSize: Typography.xs, color: Colors.gray400, marginTop: 1 },
  candRight: { alignItems: 'flex-end', gap: 4 },
  matchBadge: { backgroundColor: Colors.successLight, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 99 },
  matchText: { fontSize: Typography.xs, fontWeight: '700', color: Colors.success },
  jobItem: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: Colors.borderLight, gap: 10,
  },
  jobInfo: { flex: 1 },
  jobTitle: { fontSize: Typography.sm, fontWeight: '600', color: Colors.gray900 },
  jobMeta: { fontSize: Typography.xs, color: Colors.gray400, marginTop: 2 },
  jobRight: { alignItems: 'flex-end', gap: 4 },
  jobApps: { fontSize: Typography.xs, color: Colors.gray500 },
});
