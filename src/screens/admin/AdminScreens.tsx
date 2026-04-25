import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, ScrollView, StyleSheet, TouchableOpacity,
  TextInput, Alert, RefreshControl,
} from 'react-native';
import { adminAPI, appsAPI } from '../../api';
import Header from '../../components/Header';
import { KpiCard, Card, BarChart, StatusBadge, Spinner, EmptyState } from '../../components/UI';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../theme';

// ── Admin Dashboard ────────────────────────────────────────────
export function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [appStats, setAppStats] = useState<any>(null);
  const [growth, setGrowth] = useState<any[]>([]);
  const [recentUsers, setRecentUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [sRes, aRes, growthRes, usersRes] = await Promise.all([
        adminAPI.stats(),
        appsAPI.adminStats(),
        adminAPI.userGrowth().catch(() => ({ data: [] })),
        adminAPI.allUsers().catch(() => ({ data: [] })),
      ]);
      setStats(sRes.data);
      setAppStats(aRes.data);

      const growthData = growthRes.data || [];
      if (growthData.length > 0) {
        setGrowth(growthData.map((g: any) => ({ label: g.week || g.label, value: g.count || g.value || 0 })));
      }

      const sorted = [...(usersRes.data || [])]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5);
      setRecentUsers(sorted);
    } catch {}
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, []);

  const timeAgo = (ts: string) => {
    if (!ts) return '—';
    const secs = Math.floor((Date.now() - new Date(ts).getTime()) / 1000);
    if (secs < 60) return 'just now';
    if (secs < 3600) return `${Math.floor(secs / 60)}m ago`;
    if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`;
    return `${Math.floor(secs / 86400)}d ago`;
  };

  const roleColor: Record<string, string> = {
    SEEKER: Colors.primaryLight, RECRUITER: Colors.purpleLight, ADMIN: Colors.dangerLight,
  };

  if (loading) return (
    <View style={styles.flex}>
      <Header title="Platform Overview" />
      <Spinner />
    </View>
  );

  return (
    <View style={styles.flex}>
      <Header title="Platform Overview" subtitle="HireHub Admin" />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.primary} />}
      >
        {/* KPIs */}
        <View style={styles.kpiGrid}>
          <KpiCard label="Total Users" value={stats?.totalUsers?.toLocaleString() || '—'} delta={`${stats?.totalSeekers || 0} seekers`} deltaUp />
          <KpiCard label="Active Jobs" value={stats?.activeJobs?.toLocaleString() || '—'} delta="live" deltaUp />
          <KpiCard label="Applications" value={stats?.totalApplications?.toLocaleString() || '—'} delta="all time" deltaUp />
          <KpiCard label="Recruiters" value={stats?.totalRecruiters?.toLocaleString() || '—'} />
          <KpiCard label="Offers Made" value={appStats?.offers?.toLocaleString() || '—'} delta="all time" deltaUp />
          <KpiCard label="Total Jobs" value={stats?.totalJobs?.toLocaleString() || '—'} />
        </View>

        {/* Recent Registrations */}
        <Card title="Recent Registrations" style={styles.card}>
          {recentUsers.length === 0 ? (
            <Text style={styles.emptyText}>No users yet</Text>
          ) : (
            recentUsers.map((u: any) => (
              <View key={u.id} style={styles.userItem}>
                <View style={styles.userAvatar}>
                  <Text style={styles.userAvatarText}>
                    {u.fullName?.split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2) || '?'}
                  </Text>
                </View>
                <View style={styles.userInfo}>
                  <Text style={styles.userName} numberOfLines={1}>{u.fullName}</Text>
                  <Text style={styles.userEmail} numberOfLines={1}>{u.email}</Text>
                </View>
                <View style={[styles.roleBadge, { backgroundColor: roleColor[u.role] || Colors.gray100 }]}>
                  <Text style={styles.roleBadgeText}>{u.role}</Text>
                </View>
                <Text style={styles.timeAgo}>{timeAgo(u.createdAt)}</Text>
              </View>
            ))
          )}
        </Card>

        {/* User Growth */}
        <Card title="User Growth (Weekly)" style={styles.card}>
          {growth.length === 0 ? (
            <Text style={styles.emptyText}>Not enough data yet</Text>
          ) : (
            <BarChart data={growth} color={Colors.success} />
          )}
        </Card>

        {/* Application Funnel */}
        <Card title="Application Funnel" style={styles.card}>
          <View style={styles.funnelGrid}>
            {[
              { label: 'Applied',   value: appStats?.totalApplications || 0, bg: Colors.primaryLight, text: Colors.primary },
              { label: 'Interview', value: appStats?.interviews || 0,          bg: Colors.warningLight, text: Colors.warning },
              { label: 'Offer',     value: appStats?.offers || 0,              bg: Colors.successLight, text: Colors.success },
              { label: 'Rejected',  value: appStats?.rejected || 0,            bg: Colors.dangerLight,  text: Colors.danger },
            ].map(f => (
              <View key={f.label} style={[styles.funnelBox, { backgroundColor: f.bg }]}>
                <Text style={[styles.funnelCount, { color: f.text }]}>{f.value.toLocaleString()}</Text>
                <Text style={[styles.funnelLabel, { color: f.text, opacity: 0.7 }]}>{f.label}</Text>
              </View>
            ))}
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}

// ── Admin Users ────────────────────────────────────────────────
export function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRole] = useState('All');

  const load = async () => {
    try {
      const { data } = await adminAPI.allUsers();
      setUsers(data);
    } catch {}
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { load(); }, []);

  const deactivate = async (id: number) => {
    try {
      await adminAPI.deactivateUser(id);
      setUsers(prev => prev.map(u => u.id === id ? { ...u, active: false } : u));
    } catch { Alert.alert('Error', 'Failed'); }
  };

  const reactivate = async (id: number) => {
    try {
      await adminAPI.activateUser(id);
      setUsers(prev => prev.map(u => u.id === id ? { ...u, active: true } : u));
    } catch { Alert.alert('Error', 'Failed'); }
  };

  const filtered = users
    .filter(u => roleFilter === 'All' || u.role === roleFilter)
    .filter(u => !search || u.fullName?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()));

  if (loading) return (
    <View style={styles.flex}>
      <Header title="Users" />
      <Spinner />
    </View>
  );

  return (
    <View style={styles.flex}>
      <Header title="Users" subtitle={`${users.length} total registered users`} />
      <View style={styles.toolbar}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or email..."
          placeholderTextColor={Colors.gray400}
          value={search}
          onChangeText={setSearch}
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {['All', 'SEEKER', 'RECRUITER', 'ADMIN'].map(r => (
          <TouchableOpacity
            key={r}
            onPress={() => setRole(r)}
            style={[styles.filterChip, roleFilter === r && styles.filterChipActive]}
          >
            <Text style={[styles.filterText, roleFilter === r && styles.filterTextActive]}>{r}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      {filtered.length === 0 ? (
        <EmptyState icon="◎" message="No users found." />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.primary} />
          }
          renderItem={({ item: u }) => (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.userAvatar}>
                  <Text style={styles.userAvatarText}>
                    {u.fullName?.split(' ').map((w: string) => w[0]).join('') || '?'}
                  </Text>
                </View>
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>{u.fullName}</Text>
                  <Text style={styles.userEmail}>{u.email}</Text>
                  <Text style={styles.userMeta}>{u.location || '—'} · Joined {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}</Text>
                </View>
              </View>
              <View style={styles.cardBottom}>
                <StatusBadge status={u.role} />
                <View style={[styles.activeBadge, { backgroundColor: u.active ? Colors.successLight : Colors.gray100 }]}>
                  <Text style={[styles.activeBadgeText, { color: u.active ? Colors.success : Colors.gray500 }]}>
                    {u.active ? 'Active' : 'Inactive'}
                  </Text>
                </View>
                {u.active && u.role !== 'ADMIN' && (
                  <TouchableOpacity onPress={() => deactivate(u.id)} style={styles.deactivateBtn}>
                    <Text style={styles.deactivateBtnText}>Deactivate</Text>
                  </TouchableOpacity>
                )}
                {!u.active && (
                  <TouchableOpacity onPress={() => reactivate(u.id)} style={styles.reactivateBtn}>
                    <Text style={styles.reactivateBtnText}>Reactivate</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

// ── Admin Jobs ─────────────────────────────────────────────────
export function AdminJobs() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatus] = useState('All');

  const load = async () => {
    try {
      const { data } = await adminAPI.allJobs();
      setJobs(data);
    } catch {}
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { load(); }, []);

  const closeJob = async (id: number) => {
    try {
      await adminAPI.closeJob(id);
      setJobs(prev => prev.map(j => j.id === id ? { ...j, status: 'CLOSED' } : j));
    } catch { Alert.alert('Error', 'Failed'); }
  };

  const filtered = jobs
    .filter(j => statusFilter === 'All' || j.status === statusFilter)
    .filter(j => !search || j.title?.toLowerCase().includes(search.toLowerCase()) || j.companyName?.toLowerCase().includes(search.toLowerCase()));

  if (loading) return (
    <View style={styles.flex}>
      <Header title="All Jobs" />
      <Spinner />
    </View>
  );

  return (
    <View style={styles.flex}>
      <Header title="All Jobs" subtitle={`${jobs.length} total · ${jobs.filter(j => j.status === 'ACTIVE').length} active`} />
      <View style={styles.toolbar}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by title or company..."
          placeholderTextColor={Colors.gray400}
          value={search}
          onChangeText={setSearch}
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {['All', 'ACTIVE', 'CLOSED', 'DRAFT'].map(s => (
          <TouchableOpacity
            key={s}
            onPress={() => setStatus(s)}
            style={[styles.filterChip, statusFilter === s && styles.filterChipActive]}
          >
            <Text style={[styles.filterText, statusFilter === s && styles.filterTextActive]}>{s}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      {filtered.length === 0 ? (
        <EmptyState icon="⊞" message="No jobs found." />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.primary} />
          }
          renderItem={({ item: job }) => (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.jobLogo}>
                  <Text style={styles.jobLogoText}>{job.companyName?.[0] || '?'}</Text>
                </View>
                <View style={styles.jobInfo}>
                  <Text style={styles.jobTitle} numberOfLines={1}>{job.title}</Text>
                  <Text style={styles.jobMeta}>{job.companyName} · {job.location}</Text>
                  <Text style={styles.jobStats}>{job.applicationCount} apps · {job.viewCount} views</Text>
                </View>
                <View style={styles.jobBadges}>
                  <StatusBadge status={job.status} />
                  <StatusBadge status={job.workType} />
                </View>
              </View>
              <View style={styles.cardBottom}>
                <Text style={styles.jobDate}>
                  {job.postedAt ? new Date(job.postedAt).toLocaleDateString('en-IN') : '—'}
                </Text>
                {job.status === 'ACTIVE' && (
                  <TouchableOpacity onPress={() => closeJob(job.id)} style={styles.closeBtn}>
                    <Text style={styles.closeBtnText}>Close</Text>
                  </TouchableOpacity>
                )}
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
  content: { padding: Spacing[4], paddingBottom: 32 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4, marginBottom: Spacing[4] },
  card: {
    backgroundColor: Colors.white, borderRadius: Radius.xl,
    padding: Spacing[4], marginBottom: Spacing[3],
    borderWidth: 1, borderColor: Colors.borderLight, ...Shadow.sm,
  },
  emptyText: { fontSize: Typography.sm, color: Colors.gray400, textAlign: 'center', paddingVertical: 12 },
  userItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 10 },
  userAvatar: {
    width: 34, height: 34, borderRadius: 99,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center', alignItems: 'center',
  },
  userAvatarText: { fontSize: Typography.xs, fontWeight: '700', color: Colors.primary },
  userInfo: { flex: 1 },
  userName: { fontSize: Typography.sm, fontWeight: '600', color: Colors.gray900 },
  userEmail: { fontSize: Typography.xs, color: Colors.gray400 },
  userMeta: { fontSize: Typography.xs, color: Colors.gray400 },
  roleBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 99 },
  roleBadgeText: { fontSize: 10, fontWeight: '600', color: Colors.gray700 },
  timeAgo: { fontSize: 10, color: Colors.gray400 },
  funnelGrid: { flexDirection: 'row', gap: 8 },
  funnelBox: { flex: 1, borderRadius: Radius.lg, padding: 12, alignItems: 'center' },
  funnelCount: { fontSize: Typography.xl, fontWeight: '700' },
  funnelLabel: { fontSize: Typography.xs, marginTop: 2 },
  toolbar: { padding: Spacing[4], paddingBottom: 0 },
  searchInput: {
    borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.lg,
    paddingHorizontal: 12, paddingVertical: 10,
    fontSize: Typography.sm, color: Colors.gray900,
    backgroundColor: Colors.white,
  },
  filters: { paddingHorizontal: Spacing[4], paddingVertical: Spacing[3], gap: 8 },
  filterChip: {
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: Radius.full,
    borderWidth: 1, borderColor: Colors.border,
  },
  filterChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterText: { fontSize: Typography.xs, color: Colors.gray500 },
  filterTextActive: { color: Colors.white, fontWeight: '600' },
  list: { padding: Spacing[4] },
  cardTop: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  cardBottom: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  activeBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99 },
  activeBadgeText: { fontSize: Typography.xs, fontWeight: '600' },
  deactivateBtn: { marginLeft: 'auto' as any, backgroundColor: Colors.dangerLight, paddingHorizontal: 10, paddingVertical: 5, borderRadius: Radius.md },
  deactivateBtnText: { fontSize: Typography.xs, color: Colors.danger, fontWeight: '600' },
  reactivateBtn: { marginLeft: 'auto' as any, backgroundColor: Colors.successLight, paddingHorizontal: 10, paddingVertical: 5, borderRadius: Radius.md },
  reactivateBtnText: { fontSize: Typography.xs, color: Colors.success, fontWeight: '600' },
  jobLogo: {
    width: 40, height: 40, borderRadius: 10,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  jobLogoText: { fontSize: 16, fontWeight: '700', color: Colors.primary },
  jobInfo: { flex: 1 },
  jobTitle: { fontSize: Typography.sm, fontWeight: '700', color: Colors.gray900 },
  jobMeta: { fontSize: Typography.xs, color: Colors.gray500, marginTop: 2 },
  jobStats: { fontSize: Typography.xs, color: Colors.gray400, marginTop: 2 },
  jobBadges: { gap: 4, alignItems: 'flex-end' },
  jobDate: { fontSize: Typography.xs, color: Colors.gray400, flex: 1 },
  closeBtn: { backgroundColor: Colors.dangerLight, paddingHorizontal: 10, paddingVertical: 5, borderRadius: Radius.md },
  closeBtnText: { fontSize: Typography.xs, color: Colors.danger, fontWeight: '600' },
});
