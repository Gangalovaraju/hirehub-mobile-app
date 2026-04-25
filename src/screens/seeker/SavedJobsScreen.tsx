import React, { useEffect, useState } from 'react';
import { View, FlatList, StyleSheet, RefreshControl, Alert } from 'react-native';
import { appsAPI, savedJobsAPI } from '../../api';
import JobCard from '../../components/JobCard';
import Header from '../../components/Header';
import { Spinner, EmptyState } from '../../components/UI';
import { Colors, Spacing } from '../../theme';

export default function SavedJobsScreen() {
  const [savedJobs, setSavedJobs] = useState<any[]>([]);
  const [appliedIds, setAppliedIds] = useState(new Set<number>());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const [savedRes, appsRes] = await Promise.all([
        savedJobsAPI.list(),
        appsAPI.myApplications(true),
      ]);
      setSavedJobs(savedRes.data || []);
      setAppliedIds(new Set((appsRes.data || []).map((a: any) => a.jobId)));
    } catch {}
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { load(); }, []);

  const handleApply = async (jobId: number) => {
    try {
      await appsAPI.apply({ jobId });
      setAppliedIds(prev => new Set([...prev, jobId]));
      Alert.alert('Success', 'Application submitted!');
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.error || 'Apply failed');
    }
  };

  const handleUnsave = async (jobId: number) => {
    try {
      await savedJobsAPI.unsave(jobId);
      setSavedJobs(prev => prev.filter(s => s.job?.id !== jobId));
    } catch {
      Alert.alert('Error', 'Failed to remove');
    }
  };

  if (loading) return (
    <View style={styles.flex}>
      <Header title="Saved Jobs" />
      <Spinner />
    </View>
  );

  return (
    <View style={styles.flex}>
      <Header
        title="Saved Jobs"
        subtitle={`${savedJobs.length} job${savedJobs.length !== 1 ? 's' : ''} saved`}
      />
      {savedJobs.length === 0 ? (
        <EmptyState
          icon="♡"
          message="No saved jobs yet. Browse jobs and tap Save to bookmark them here."
        />
      ) : (
        <FlatList
          data={savedJobs}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.primary} />
          }
          renderItem={({ item: saved }) => (
            <JobCard
              job={saved.job}
              applied={appliedIds.has(saved.job?.id)}
              saved
              onApply={handleApply}
              onSave={handleUnsave}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing[4] },
});
