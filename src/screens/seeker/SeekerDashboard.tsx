import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { RootState } from '../../store';
import { recommendAPI, appsAPI, profileAPI } from '../../api';
import { KpiCard, StatusBadge, Card, Spinner, BarChart, SectionHeader } from '../../components/UI';
import Header from '../../components/Header';
import { Colors, Spacing, Typography, Radius } from '../../theme';

const PROF_SCORE: Record<string, number> = {
  EXPERT: 95, ADVANCED: 80, INTERMEDIATE: 65, BEGINNER: 45,
};

export default function SeekerDashboard() {
  const navigation = useNavigation<any>();
  const { user } = useSelector((s: RootState) => s.auth);
  const [recs, setRecs] = useState<any[]>([]);
  const [applications, setApps] = useState<any[]>([]);
  const [skillData, setSkillData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [recRes, appsRes, profileRes] = await Promise.all([
        recommendAPI.get(4),
        appsAPI.myApplications(true),
        profileAPI.getMyProfile(),
      ]);
      setRecs(recRes.data || []);
      setApps(appsRes.data || []);
      const skills = (profileRes.data?.skills || [])
        .slice(0, 6)
        .map((s: any) => ({ label: s.skill, value: PROF_SCORE[s.proficiency] || 60 }));
      setSkillData(skills);
    } catch {}
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const onRefresh = () => { setRefreshing(true); load(); };

  const statusCounts = {
    APPLIED:   applications.filter(a => a.status === 'APPLIED').length,
    INTERVIEW: applications.filter(a => a.status === 'INTERVIEW').length,
    OFFER:     applications.filter(a => a.status === 'OFFER').length,
  };

  if (loading) return (
    <View style={styles.flex}>
      <Header title="Dashboard" subtitle={`Welcome, ${user?.fullName?.split(' ')[0]}!`} />
      <Spinner />
    </View>
  );

  return (
    <View style={styles.flex}>
      <Header
        title="Dashboard"
        subtitle={`Welcome back, ${user?.fullName?.split(' ')[0]}!`}
        rightAction={
          <TouchableOpacity onPress={() => navigation.navigate('Profile')} style={styles.profileBtn}>
            <Text style={styles.profileBtnText}>Profile</Text>
          </TouchableOpacity>
        }
      />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
      >
        {/* KPIs */}
        <View style={styles.kpiGrid}>
          <KpiCard label="Applications" value={applications.length} delta="sent" deltaUp />
          <KpiCard label="In Review" value={statusCounts.APPLIED} />
          <KpiCard label="Interviews" value={statusCounts.INTERVIEW} delta="scheduled" deltaUp />
          <KpiCard label="Offers" value={statusCounts.OFFER} delta="received" deltaUp />
        </View>

        {/* Recommendations */}
        <Card
          title="Recommended for you"
          action={
            <TouchableOpacity onPress={() => navigation.navigate('Recommendations')}>
              <Text style={styles.seeAll}>See all →</Text>
            </TouchableOpacity>
          }
          style={styles.card}
        >
          {recs.length === 0 ? (
            <Text style={styles.emptyText}>Add skills to your profile to see recommendations.</Text>
          ) : (
            recs.map(({ job, matchScore }: any) => (
              <TouchableOpacity
                key={job.id}
                style={styles.recItem}
                onPress={() => navigation.navigate('JobDetail', { id: job.id })}
              >
                <View style={styles.recLogo}>
                  <Text style={styles.recLogoText}>{job.companyName?.[0]}</Text>
                </View>
                <View style={styles.recInfo}>
                  <Text style={styles.recTitle} numberOfLines={1}>{job.title}</Text>
                  <Text style={styles.recSub}>{job.companyName} · {job.location}</Text>
                </View>
                <View style={styles.recRight}>
                  {matchScore && (
                    <View style={styles.matchBadge}>
                      <Text style={styles.matchText}>{matchScore}%</Text>
                    </View>
                  )}
                  <StatusBadge status={job.workType} />
                </View>
              </TouchableOpacity>
            ))
          )}
        </Card>

        {/* Application Tracker */}
        <Card
          title="Application tracker"
          action={
            <TouchableOpacity onPress={() => navigation.navigate('Applications')}>
              <Text style={styles.seeAll}>View all →</Text>
            </TouchableOpacity>
          }
          style={styles.card}
        >
          {applications.length === 0 ? (
            <Text style={styles.emptyText}>No applications yet</Text>
          ) : (
            applications.slice(0, 5).map((app: any) => (
              <View key={app.id} style={styles.appItem}>
                <View style={styles.appLogo}>
                  <Text style={styles.appLogoText}>{app.jobCompanyName?.[0] || '?'}</Text>
                </View>
                <View style={styles.appInfo}>
                  <Text style={styles.appCompany} numberOfLines={1}>{app.jobCompanyName}</Text>
                  <Text style={styles.appRole} numberOfLines={1}>{app.jobTitle}</Text>
                </View>
                <StatusBadge status={app.status} />
              </View>
            ))
          )}
        </Card>

        {/* Skill Profile */}
        <Card title="Your skill profile" style={styles.card}>
          {skillData.length === 0 ? (
            <View style={styles.noSkillContainer}>
              <Text style={styles.emptyText}>No skills added yet.</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
                <Text style={styles.linkText}>Add skills to your profile →</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <BarChart data={skillData} color={Colors.primary} />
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

  profileBtn: {
    backgroundColor: Colors.primary, paddingHorizontal: 12,
    paddingVertical: 6, borderRadius: Radius.md,
  },
  profileBtnText: { color: Colors.white, fontSize: Typography.xs, fontWeight: '600' },

  seeAll: { fontSize: Typography.xs, color: Colors.primary, fontWeight: '500' },

  recItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 10 },
  recLogo: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  recLogoText: { fontSize: Typography.sm, fontWeight: '700', color: Colors.primary },
  recInfo: { flex: 1, minWidth: 0 },
  recTitle: { fontSize: Typography.sm, fontWeight: '600', color: Colors.gray800 },
  recSub: { fontSize: Typography.xs, color: Colors.gray400, marginTop: 1 },
  recRight: { alignItems: 'flex-end', gap: 3 },
  matchBadge: {
    backgroundColor: Colors.successLight, paddingHorizontal: 8,
    paddingVertical: 2, borderRadius: 99,
  },
  matchText: { fontSize: Typography.xs, fontWeight: '700', color: Colors.success },

  appItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 10 },
  appLogo: {
    width: 30, height: 30, borderRadius: 99,
    backgroundColor: '#F5F3FF', justifyContent: 'center', alignItems: 'center',
  },
  appLogoText: { fontSize: Typography.xs, fontWeight: '700', color: Colors.purple },
  appInfo: { flex: 1, minWidth: 0 },
  appCompany: { fontSize: Typography.sm, fontWeight: '600', color: Colors.gray800 },
  appRole: { fontSize: Typography.xs, color: Colors.gray400 },

  emptyText: { fontSize: Typography.sm, color: Colors.gray400, textAlign: 'center', paddingVertical: 16 },
  noSkillContainer: { alignItems: 'center' },
  linkText: { fontSize: Typography.xs, color: Colors.primary, marginTop: 6 },
});
