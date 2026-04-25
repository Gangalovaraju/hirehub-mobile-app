import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  TextInput, Alert, RefreshControl,
} from 'react-native';
import { appsAPI } from '../../api';
import Header from '../../components/Header';
import { StatusBadge, Spinner, EmptyState } from '../../components/UI';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../theme';

const STATUSES = ['APPLIED', 'SCREENING', 'INTERVIEW', 'ROUND2', 'OFFER', 'REJECTED'];

export default function CandidatesScreen() {
  const [candidates, setCands] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  const load = async () => {
    try {
      const { data } = await appsAPI.allCandidates();
      setCands(data);
    } catch {}
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (appId: number, status: string) => {
    try {
      await appsAPI.updateStatus(appId, { status });
      setCands(prev => prev.map(c => c.id === appId ? { ...c, status } : c));
    } catch { Alert.alert('Error', 'Update failed'); }
  };

  const filtered = candidates
    .filter(c => filter === 'All' || c.status === filter)
    .filter(c =>
      !search ||
      c.applicantName?.toLowerCase().includes(search.toLowerCase()) ||
      c.jobTitle?.toLowerCase().includes(search.toLowerCase())
    );

  if (loading) return (
    <View style={styles.flex}>
      <Header title="Candidates" />
      <Spinner />
    </View>
  );

  return (
    <View style={styles.flex}>
      <Header title="Candidates" subtitle={`${candidates.length} applicants across all roles`} />

      {/* Search */}
      <View style={styles.searchBar}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or role..."
          placeholderTextColor={Colors.gray400}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Status Filter */}
      <FlatList
        horizontal showsHorizontalScrollIndicator={false}
        data={['All', ...STATUSES]}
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
        <EmptyState icon="◎" message="No candidates match your filter." />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.primary} />
          }
          renderItem={({ item: app }) => {
            const nextStatus = STATUSES[STATUSES.indexOf(app.status) + 1];
            return (
              <View style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {app.applicantName?.split(' ').map((w: string) => w[0]).join('') || '?'}
                    </Text>
                  </View>
                  <View style={styles.info}>
                    <Text style={styles.name} numberOfLines={1}>{app.applicantName}</Text>
                    <Text style={styles.role} numberOfLines={1}>{app.jobTitle}</Text>
                    <Text style={styles.location}>{app.applicantLocation}</Text>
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

                <Text style={styles.dateText}>
                  Applied: {app.appliedAt ? new Date(app.appliedAt).toLocaleDateString('en-IN') : '—'}
                </Text>

                <View style={styles.actions}>
                  {nextStatus && nextStatus !== 'REJECTED' && app.status !== 'OFFER' && (
                    <TouchableOpacity
                      onPress={() => updateStatus(app.id, nextStatus)}
                      style={styles.advanceBtn}
                    >
                      <Text style={styles.advanceBtnText}>Advance →</Text>
                    </TouchableOpacity>
                  )}
                  {app.status !== 'REJECTED' && (
                    <TouchableOpacity
                      onPress={() => updateStatus(app.id, 'REJECTED')}
                      style={styles.rejectBtn}
                    >
                      <Text style={styles.rejectBtnText}>Reject</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  searchBar: { padding: Spacing[4], paddingBottom: 0 },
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
  card: {
    backgroundColor: Colors.white, borderRadius: Radius.xl,
    padding: Spacing[4], marginBottom: Spacing[3],
    borderWidth: 1, borderColor: Colors.borderLight, ...Shadow.sm,
  },
  cardTop: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  avatar: {
    width: 40, height: 40, borderRadius: 99,
    backgroundColor: Colors.purpleLight,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { fontSize: Typography.sm, fontWeight: '700', color: Colors.purple },
  info: { flex: 1 },
  name: { fontSize: Typography.sm, fontWeight: '700', color: Colors.gray900 },
  role: { fontSize: Typography.xs, color: Colors.gray600, marginTop: 2 },
  location: { fontSize: Typography.xs, color: Colors.gray400 },
  rightCol: { alignItems: 'flex-end', gap: 4 },
  matchBadge: { backgroundColor: Colors.successLight, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 99 },
  matchText: { fontSize: Typography.xs, fontWeight: '700', color: Colors.success },
  dateText: { fontSize: Typography.xs, color: Colors.gray400, marginBottom: 8 },
  actions: { flexDirection: 'row', gap: 8 },
  advanceBtn: { backgroundColor: Colors.successLight, paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.md },
  advanceBtnText: { fontSize: Typography.xs, color: Colors.success, fontWeight: '600' },
  rejectBtn: { backgroundColor: Colors.dangerLight, paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.md },
  rejectBtnText: { fontSize: Typography.xs, color: Colors.danger, fontWeight: '600' },
});
