import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  TextInput, Modal, FlatList, RefreshControl, Alert,
} from 'react-native';
import { jobsAPI, appsAPI, savedJobsAPI, profileAPI } from '../../api';
import JobCard from '../../components/JobCard';
import Header from '../../components/Header';
import { Spinner, EmptyState, Button, Input } from '../../components/UI';
import { Colors, Radius, Spacing, Typography } from '../../theme';

const WORK_TYPES = ['All', 'REMOTE', 'HYBRID', 'ONSITE'];

export default function BrowseJobsScreen({ route }: any) {
  const initKeyword = route?.params?.keyword || '';
  const initLocation = route?.params?.location || '';

  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [appliedIds, setAppliedIds] = useState(new Set<number>());
  const [savedIds, setSavedIds] = useState(new Set<number>());
  const [keyword, setKeyword] = useState(initKeyword);
  const [location, setLocation] = useState(initLocation);
  const [workType, setWorkType] = useState('All');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Apply modal
  const [applyTarget, setApplyTarget] = useState<{ jobId: number; resumes: any[] } | null>(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [selectedResumeUrl, setSelectedResumeUrl] = useState('');

  const fetchJobs = useCallback(async (p = page) => {
    setLoading(true);
    try {
      const { data } = await jobsAPI.search({
        page: p, size: 10,
        keyword: keyword || undefined,
        location: location || undefined,
        workType: workType !== 'All' ? workType : undefined,
      });
      setJobs(data.content || []);
      setTotalPages(data.totalPages || 1);
    } catch {}
    finally { setLoading(false); setRefreshing(false); }
  }, [keyword, location, workType, page]);

  useEffect(() => { fetchJobs(); }, [page, workType]);

  useEffect(() => {
    appsAPI.myApplications(true).then(({ data }) =>
      setAppliedIds(new Set(data.map((a: any) => a.jobId)))).catch(() => {});
    savedJobsAPI.list().then(({ data }) =>
      setSavedIds(new Set(data.map((s: any) => s.job?.id)))).catch(() => {});
  }, []);

  const handleSearch = () => { setPage(0); fetchJobs(0); };

  const handleApply = async (jobId: number) => {
    try {
      const { data } = await profileAPI.getMyProfile();
      const resumes = data?.resumes || [];
      const primary = resumes.find((r: any) => r.isPrimary) || resumes[0];
      setSelectedResumeUrl(primary?.url || '');
      setCoverLetter('');
      setApplyTarget({ jobId, resumes });
    } catch {
      setApplyTarget({ jobId, resumes: [] });
    }
  };

  const confirmApply = async () => {
    if (!applyTarget) return;
    try {
      await appsAPI.apply({ jobId: applyTarget.jobId, resumeUrl: selectedResumeUrl, coverLetter });
      setAppliedIds(prev => new Set([...prev, applyTarget.jobId]));
      setApplyTarget(null);
      Alert.alert('Success', 'Application submitted!');
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.error || 'Apply failed');
    }
  };

  const handleSave = async (jobId: number) => {
    if (savedIds.has(jobId)) {
      await savedJobsAPI.unsave(jobId);
      setSavedIds(prev => { const s = new Set(prev); s.delete(jobId); return s; });
    } else {
      await savedJobsAPI.save(jobId);
      setSavedIds(prev => new Set([...prev, jobId]));
    }
  };

  return (
    <View style={styles.flex}>
      <Header title="Browse Jobs" subtitle="Find your next opportunity" />

      {/* Apply Modal */}
      <Modal visible={!!applyTarget} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Confirm Application</Text>
            {applyTarget?.resumes && applyTarget.resumes.length > 0 ? (
              <View style={styles.resumeSection}>
                <Text style={styles.modalLabel}>Select resume</Text>
                {applyTarget.resumes.map((r: any) => (
                  <TouchableOpacity
                    key={r.id}
                    style={[styles.resumeOpt, selectedResumeUrl === r.url && styles.resumeOptActive]}
                    onPress={() => setSelectedResumeUrl(r.url)}
                  >
                    <Text style={styles.resumeOptText}>
                      📄 {r.name}{r.isPrimary ? ' (Primary)' : ''}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <Text style={styles.noResumeText}>
                No resume uploaded yet. Upload one from your profile.
              </Text>
            )}
            <Text style={styles.modalLabel}>Cover letter (optional)</Text>
            <TextInput
              style={styles.coverInput}
              multiline numberOfLines={4}
              placeholder="Tell the recruiter why you're a great fit…"
              placeholderTextColor={Colors.gray400}
              value={coverLetter}
              onChangeText={setCoverLetter}
            />
            <View style={styles.modalBtns}>
              <Button title="Submit" onPress={confirmApply} style={styles.modalBtn} />
              <Button title="Cancel" onPress={() => setApplyTarget(null)} variant="secondary" style={styles.modalBtn} />
            </View>
          </View>
        </View>
      </Modal>

      {/* Search bar */}
      <View style={styles.searchBar}>
        <TextInput
          style={styles.searchInput}
          placeholder="Job title, skills, company..."
          placeholderTextColor={Colors.gray400}
          value={keyword}
          onChangeText={setKeyword}
          returnKeyType="search"
          onSubmitEditing={handleSearch}
        />
        <TextInput
          style={[styles.searchInput, styles.locationInput]}
          placeholder="Location"
          placeholderTextColor={Colors.gray400}
          value={location}
          onChangeText={setLocation}
        />
        <TouchableOpacity onPress={handleSearch} style={styles.searchBtn}>
          <Text style={styles.searchBtnText}>Search</Text>
        </TouchableOpacity>
      </View>

      {/* Work type filters */}
      <ScrollView
        horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        {WORK_TYPES.map(wt => (
          <TouchableOpacity
            key={wt}
            onPress={() => { setWorkType(wt); setPage(0); }}
            style={[styles.filterChip, workType === wt && styles.filterChipActive]}
          >
            <Text style={[styles.filterText, workType === wt && styles.filterTextActive]}>
              {wt === 'All' ? 'All Types' : wt.charAt(0) + wt.slice(1).toLowerCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Jobs List */}
      {loading ? <Spinner /> : jobs.length === 0 ? (
        <EmptyState icon="⊞" message="No jobs found. Try a different search." />
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={item => String(item.id)}
          renderItem={({ item }) => (
            <JobCard
              job={item}
              applied={appliedIds.has(item.id)}
              saved={savedIds.has(item.id)}
              onApply={handleApply}
              onSave={handleSave}
            />
          )}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchJobs(); }} tintColor={Colors.primary} />
          }
          ListFooterComponent={
            <View style={styles.pagination}>
              <TouchableOpacity
                disabled={page === 0}
                onPress={() => setPage(p => p - 1)}
                style={[styles.pageBtn, page === 0 && styles.pageBtnDisabled]}
              >
                <Text style={styles.pageBtnText}>← Prev</Text>
              </TouchableOpacity>
              <Text style={styles.pageInfo}>Page {page + 1} of {totalPages}</Text>
              <TouchableOpacity
                disabled={page >= totalPages - 1}
                onPress={() => setPage(p => p + 1)}
                style={[styles.pageBtn, page >= totalPages - 1 && styles.pageBtnDisabled]}
              >
                <Text style={styles.pageBtnText}>Next →</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  searchBar: {
    flexDirection: 'row', gap: 8, padding: Spacing[4],
    backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.borderLight,
  },
  searchInput: {
    flex: 1, borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.md, paddingHorizontal: 10, paddingVertical: 8,
    fontSize: Typography.sm, color: Colors.gray900,
  },
  locationInput: { flex: 0.6 },
  searchBtn: {
    backgroundColor: Colors.primary, paddingHorizontal: 14,
    borderRadius: Radius.md, justifyContent: 'center',
  },
  searchBtnText: { color: Colors.white, fontSize: Typography.sm, fontWeight: '600' },
  filters: { paddingHorizontal: Spacing[4], paddingVertical: Spacing[3], gap: 8 },
  filterChip: {
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: Radius.full,
    borderWidth: 1, borderColor: Colors.border,
  },
  filterChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterText: { fontSize: Typography.xs, color: Colors.gray500 },
  filterTextActive: { color: Colors.white, fontWeight: '600' },
  list: { padding: Spacing[4] },
  pagination: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 16, paddingVertical: 16 },
  pageBtn: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border,
  },
  pageBtnDisabled: { opacity: 0.4 },
  pageBtnText: { fontSize: Typography.sm, color: Colors.gray700 },
  pageInfo: { fontSize: Typography.sm, color: Colors.gray400 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: Colors.white, borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl, padding: Spacing[6],
  },
  modalTitle: { fontSize: Typography.base, fontWeight: '700', color: Colors.gray900, marginBottom: Spacing[4] },
  modalLabel: { fontSize: Typography.xs, color: Colors.gray500, fontWeight: '500', marginBottom: 6 },
  resumeSection: { marginBottom: Spacing[4] },
  resumeOpt: {
    padding: 10, borderRadius: Radius.md, borderWidth: 1,
    borderColor: Colors.border, marginBottom: 6,
  },
  resumeOptActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryLight },
  resumeOptText: { fontSize: Typography.sm, color: Colors.gray700 },
  noResumeText: { fontSize: Typography.sm, color: Colors.warning, marginBottom: Spacing[4] },
  coverInput: {
    borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.md,
    padding: 10, fontSize: Typography.sm, color: Colors.gray900,
    height: 100, textAlignVertical: 'top', marginBottom: Spacing[4],
  },
  modalBtns: { flexDirection: 'row', gap: 10 },
  modalBtn: { flex: 1 },
});
