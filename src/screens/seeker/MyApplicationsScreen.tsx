import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  Modal, RefreshControl, Alert,
} from 'react-native';
import { appsAPI } from '../../api';
import API from '../../api';
import Header from '../../components/Header';
import { KpiCard, StatusBadge, Spinner, EmptyState, Button } from '../../components/UI';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../theme';

const FILTERS = ['All', 'APPLIED', 'SCREENING', 'INTERVIEW', 'OFFER', 'REJECTED'];

export default function MyApplicationsScreen() {
  const [applications, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('All');
  const [withdrawTarget, setWithdrawTarget] = useState<any>(null);

  const load = async () => {
    try {
      const { data } = await appsAPI.myApplications();
      setApps(data);
    } catch {}
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { load(); }, []);

  const handleWithdraw = async (appId: number) => {
    try {
      await API.delete(`/applications/${appId}`);
      setApps(prev => prev.filter(a => a.id !== appId));
      setWithdrawTarget(null);
      Alert.alert('Success', 'Application withdrawn');
    } catch {
      Alert.alert('Error', 'Failed to withdraw application');
    }
  };

  const filtered = filter === 'All' ? applications : applications.filter(a => a.status === filter);

  if (loading) return (
    <View style={styles.flex}>
      <Header title="My Applications" />
      <Spinner />
    </View>
  );

  return (
    <View style={styles.flex}>
      <Header title="My Applications" subtitle={`${applications.length} total`} />

      {/* Withdraw modal */}
      <Modal visible={!!withdrawTarget} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalIcon}>
              <Text style={{ fontSize: 24 }}>✕</Text>
            </View>
            <Text style={styles.modalTitle}>Withdraw application?</Text>
            <Text style={styles.modalSub}>
              This will remove your application to{' '}
              <Text style={styles.bold}>{withdrawTarget?.company}</Text>{' '}
              for <Text style={styles.bold}>{withdrawTarget?.role}</Text>.
            </Text>
            <View style={styles.modalBtns}>
              <Button title="Cancel" onPress={() => setWithdrawTarget(null)} variant="secondary" style={styles.modalBtn} />
              <Button title="Withdraw" onPress={() => handleWithdraw(withdrawTarget.id)} variant="danger" style={styles.modalBtn} />
            </View>
          </View>
        </View>
      </Modal>

      {/* KPIs */}
      <View style={styles.kpiRow}>
        <KpiCard label="Total" value={applications.length} />
        <KpiCard label="In Review" value={applications.filter(a => a.status === 'APPLIED' || a.status === 'SCREENING').length} />
        <KpiCard label="Interview" value={applications.filter(a => a.status === 'INTERVIEW').length} />
        <KpiCard label="Offer" value={applications.filter(a => a.status === 'OFFER').length} />
      </View>

      {/* Filters */}
      <FlatList
        horizontal showsHorizontalScrollIndicator={false}
        data={FILTERS}
        keyExtractor={f => f}
        contentContainerStyle={styles.filters}
        renderItem={({ item: f }) => (
          <TouchableOpacity
            onPress={() => setFilter(f)}
            style={[styles.filterChip, filter === f && styles.filterChipActive]}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f}</Text>
          </TouchableOpacity>
        )}
      />

      {filtered.length === 0 ? (
        <EmptyState icon="◷" message="No applications in this category." />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.primary} />
          }
          renderItem={({ item: app }) => (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.logo}>
                  <Text style={styles.logoText}>{app.jobCompanyName?.[0] || '?'}</Text>
                </View>
                <View style={styles.info}>
                  <Text style={styles.company} numberOfLines={1}>{app.jobCompanyName}</Text>
                  <Text style={styles.role} numberOfLines={1}>{app.jobTitle}</Text>
                  <Text style={styles.date}>
                    {app.appliedAt ? new Date(app.appliedAt).toLocaleDateString('en-IN') : '—'}
                  </Text>
                </View>
                <View style={styles.rightCol}>
                  <StatusBadge status={app.status} />
                  {app.matchScore && (
                    <View style={styles.matchBadge}>
                      <Text style={styles.matchText}>{app.matchScore}%</Text>
                    </View>
                  )}
                </View>
              </View>

              {app.recruiterNote && (
                <View style={styles.noteBox}>
                  <Text style={styles.noteLabel}>Recruiter note: </Text>
                  <Text style={styles.noteText}>{app.recruiterNote}</Text>
                </View>
              )}

              {app.status === 'APPLIED' && (
                <TouchableOpacity
                  onPress={() => setWithdrawTarget({
                    id: app.id, company: app.jobCompanyName, role: app.jobTitle,
                  })}
                  style={styles.withdrawBtn}
                >
                  <Text style={styles.withdrawText}>Withdraw</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  kpiRow: { flexDirection: 'row', paddingHorizontal: Spacing[4], paddingTop: Spacing[3], gap: 4 },
  filters: { paddingHorizontal: Spacing[4], paddingVertical: Spacing[3], gap: 8 },
  filterChip: {
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: Radius.full,
    borderWidth: 1, borderColor: Colors.border,
  },
  filterChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterText: { fontSize: Typography.xs, color: Colors.gray500 },
  filterTextActive: { color: Colors.white, fontWeight: '600' },
  list: { padding: Spacing[4] },
  card: {
    backgroundColor: Colors.white, borderRadius: Radius.xl,
    padding: Spacing[4], marginBottom: Spacing[3],
    borderWidth: 1, borderColor: Colors.borderLight, ...Shadow.sm,
  },
  cardTop: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  logo: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center', alignItems: 'center',
  },
  logoText: { fontSize: Typography.sm, fontWeight: '700', color: Colors.primary },
  info: { flex: 1 },
  company: { fontSize: Typography.sm, fontWeight: '700', color: Colors.gray900 },
  role: { fontSize: Typography.xs, color: Colors.gray600, marginTop: 1 },
  date: { fontSize: Typography.xs, color: Colors.gray400, marginTop: 2 },
  rightCol: { alignItems: 'flex-end', gap: 4 },
  matchBadge: { backgroundColor: Colors.successLight, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99 },
  matchText: { fontSize: Typography.xs, fontWeight: '700', color: Colors.success },
  noteBox: {
    flexDirection: 'row', backgroundColor: Colors.gray50,
    borderRadius: Radius.md, padding: 8, marginTop: 4,
  },
  noteLabel: { fontSize: Typography.xs, fontWeight: '600', color: Colors.gray600 },
  noteText: { flex: 1, fontSize: Typography.xs, color: Colors.gray500 },
  withdrawBtn: {
    alignSelf: 'flex-end', marginTop: 8,
    backgroundColor: Colors.dangerLight, paddingHorizontal: 12,
    paddingVertical: 5, borderRadius: Radius.md,
  },
  withdrawText: { fontSize: Typography.xs, color: Colors.danger, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: Spacing[5] },
  modalCard: {
    backgroundColor: Colors.white, borderRadius: Radius.xl,
    padding: Spacing[6], alignItems: 'center',
  },
  modalIcon: {
    width: 48, height: 48, borderRadius: 99, backgroundColor: Colors.dangerLight,
    justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  modalTitle: { fontSize: Typography.base, fontWeight: '700', color: Colors.gray900, marginBottom: 8 },
  modalSub: { fontSize: Typography.sm, color: Colors.gray500, textAlign: 'center', marginBottom: Spacing[5] },
  bold: { fontWeight: '700', color: Colors.gray700 },
  modalBtns: { flexDirection: 'row', gap: 10, width: '100%' },
  modalBtn: { flex: 1 },
});
