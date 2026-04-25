import React, { useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  TextInput, Alert, Modal, ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { recruiterAPI } from '../../api';
import Header from '../../components/Header';
import { Spinner, EmptyState, Button } from '../../components/UI';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../theme';
import API from '../../api';

const PROF_COLORS: Record<string, { bg: string; text: string }> = {
  BEGINNER:     { bg: Colors.gray100, text: Colors.gray600 },
  INTERMEDIATE: { bg: Colors.primaryLight, text: Colors.primary },
  ADVANCED:     { bg: Colors.successLight, text: Colors.success },
  EXPERT:       { bg: Colors.purpleLight, text: Colors.purple },
};

export default function CandidateSearchScreen() {
  const navigation = useNavigation<any>();
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [filters, setFilters] = useState({ skill: '', location: '', minExp: '', maxExp: '' });
  const [selected, setSelected] = useState<any>(null);

  const search = async () => {
    if (!filters.skill.trim() && !filters.location.trim()) {
      Alert.alert('Error', 'Enter at least a skill or location'); return;
    }
    setLoading(true);
    setSearched(true);
    try {
      const { data } = await recruiterAPI.searchCandidates({
        skill:    filters.skill    || undefined,
        location: filters.location || undefined,
        minExp:   filters.minExp   || undefined,
        maxExp:   filters.maxExp   || undefined,
      });
      setResults(data);
    } catch { Alert.alert('Error', 'Search failed'); }
    finally { setLoading(false); }
  };

  const viewProfile = async (userId: number) => {
    try {
      const { data } = await API.get(`/profile/${userId}`);
      setSelected(data);
    } catch { Alert.alert('Error', 'Could not load profile'); }
  };

  const sf = (key: string) => (val: string) => setFilters(f => ({ ...f, [key]: val }));

  return (
    <View style={styles.flex}>
      <Header title="Candidate Search" subtitle="Find talent by skills and location" />

      {/* Profile Modal */}
      <Modal visible={!!selected} transparent animationType="slide">
        {selected && (
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Candidate Profile</Text>
                <TouchableOpacity onPress={() => setSelected(null)}>
                  <Text style={styles.modalClose}>×</Text>
                </TouchableOpacity>
              </View>
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.profileIdentity}>
                  <View style={styles.bigAvatar}>
                    <Text style={styles.bigAvatarText}>
                      {selected.fullName?.split(' ').map((w: string) => w[0]).join('')}
                    </Text>
                  </View>
                  <View style={styles.profileIdentityInfo}>
                    <Text style={styles.profileName}>{selected.fullName}</Text>
                    <Text style={styles.profileHeadline}>{selected.profile?.headline || ''}</Text>
                    {selected.location && <Text style={styles.profileMeta}>📍 {selected.location}</Text>}
                  </View>
                </View>

                <View style={styles.statsGrid}>
                  {[
                    ['Experience', selected.profile?.totalExperience ? `${selected.profile.totalExperience} yrs` : '—'],
                    ['Notice', selected.profile?.noticePeriod ? `${selected.profile.noticePeriod}d` : '—'],
                    ['Current CTC', selected.profile?.currentCtc ? `₹${(selected.profile.currentCtc/100000).toFixed(1)}L` : '—'],
                    ['Expected', selected.profile?.expectedCtc ? `₹${(selected.profile.expectedCtc/100000).toFixed(1)}L` : '—'],
                  ].map(([label, val]) => (
                    <View key={label} style={styles.statBox}>
                      <Text style={styles.statLabel}>{label}</Text>
                      <Text style={styles.statVal}>{val}</Text>
                    </View>
                  ))}
                </View>

                {selected.skills?.length > 0 && (
                  <View style={styles.skillSection}>
                    <Text style={styles.skillSectionTitle}>Skills</Text>
                    <View style={styles.skillsRow}>
                      {selected.skills.map((s: any) => {
                        const col = PROF_COLORS[s.proficiency] || PROF_COLORS.INTERMEDIATE;
                        return (
                          <View key={s.id || s.skill} style={[styles.skillChip, { backgroundColor: col.bg }]}>
                            <Text style={[styles.skillChipText, { color: col.text }]}>{s.skill}</Text>
                          </View>
                        );
                      })}
                    </View>
                  </View>
                )}

                {selected.experiences?.length > 0 && (
                  <View style={styles.skillSection}>
                    <Text style={styles.skillSectionTitle}>Work Experience</Text>
                    {selected.experiences.map((exp: any) => (
                      <View key={exp.id} style={styles.expItem}>
                        <Text style={styles.expTitle}>{exp.title}</Text>
                        <Text style={styles.expCompany}>{exp.company} · {exp.location}</Text>
                        <Text style={styles.expDates}>{exp.startDate} — {exp.isCurrent ? 'Present' : exp.endDate}</Text>
                      </View>
                    ))}
                  </View>
                )}

                <View style={styles.modalActions}>
                  <Button
                    title="Send Message"
                    onPress={() => {
                      setSelected(null);
                      navigation.navigate('Messages', { userId: selected.userId });
                    }}
                  />
                </View>
              </ScrollView>
            </View>
          </View>
        )}
      </Modal>

      {/* Filters */}
      <View style={styles.filterBox}>
        <View style={styles.filterRow}>
          <TextInput
            style={[styles.filterInput, styles.flex1]}
            placeholder="Skill (e.g. React, Python, AWS)"
            placeholderTextColor={Colors.gray400}
            value={filters.skill}
            onChangeText={sf('skill')}
            returnKeyType="search"
          />
          <TextInput
            style={[styles.filterInput, styles.flex06]}
            placeholder="Location"
            placeholderTextColor={Colors.gray400}
            value={filters.location}
            onChangeText={sf('location')}
          />
        </View>
        <View style={styles.filterRow}>
          <TextInput
            style={[styles.filterInput, styles.flex1]}
            placeholder="Min exp (yrs)"
            placeholderTextColor={Colors.gray400}
            value={filters.minExp}
            onChangeText={sf('minExp')}
            keyboardType="numeric"
          />
          <TextInput
            style={[styles.filterInput, styles.flex1]}
            placeholder="Max exp (yrs)"
            placeholderTextColor={Colors.gray400}
            value={filters.maxExp}
            onChangeText={sf('maxExp')}
            keyboardType="numeric"
          />
          <TouchableOpacity onPress={search} disabled={loading} style={styles.searchBtn}>
            <Text style={styles.searchBtnText}>{loading ? '…' : 'Search'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading && <Spinner />}
      {!loading && !searched && (
        <View style={styles.emptyPrompt}>
          <Text style={styles.emptyIcon}>🧑‍💻</Text>
          <Text style={styles.emptyText}>Search by skill, location, or experience</Text>
        </View>
      )}
      {!loading && searched && results.length === 0 && (
        <EmptyState icon="🔍" message="No candidates found. Try broader search terms." />
      )}
      {!loading && results.length > 0 && (
        <FlatList
          data={results}
          keyExtractor={item => String(item.userId)}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <Text style={styles.resultCount}>{results.length} candidates found</Text>
          }
          renderItem={({ item: candidate }) => {
            const skills = (candidate.skills || []).slice(0, 4);
            return (
              <View style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {candidate.fullName?.split(' ').map((w: string) => w[0]).join('')}
                    </Text>
                  </View>
                  <View style={styles.info}>
                    <Text style={styles.name} numberOfLines={1}>{candidate.fullName}</Text>
                    <Text style={styles.headline} numberOfLines={1}>
                      {candidate.profile?.headline || candidate.profile?.currentTitle || 'No headline'}
                    </Text>
                    <View style={styles.metaRow}>
                      {candidate.location && <Text style={styles.metaItem}>📍 {candidate.location}</Text>}
                      {candidate.profile?.totalExperience && <Text style={styles.metaItem}>🏆 {candidate.profile.totalExperience} yrs</Text>}
                      {candidate.profile?.openToWork && <Text style={styles.openWork}>• Open to work</Text>}
                    </View>
                  </View>
                </View>
                {skills.length > 0 && (
                  <View style={styles.skillsRow}>
                    {skills.map((s: any) => {
                      const col = PROF_COLORS[s.proficiency] || PROF_COLORS.INTERMEDIATE;
                      return (
                        <View key={s.id || s.skill} style={[styles.skillChip, { backgroundColor: col.bg }]}>
                          <Text style={[styles.skillChipText, { color: col.text }]}>{s.skill}</Text>
                        </View>
                      );
                    })}
                  </View>
                )}
                <View style={styles.cardActions}>
                  <TouchableOpacity onPress={() => viewProfile(candidate.userId)} style={styles.viewBtn}>
                    <Text style={styles.viewBtnText}>View Profile</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => navigation.navigate('Messages', { userId: candidate.userId })}
                    style={styles.msgBtn}
                  >
                    <Text style={styles.msgBtnText}>Message</Text>
                  </TouchableOpacity>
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
  flex1: { flex: 1 },
  flex06: { flex: 0.6 },
  filterBox: {
    backgroundColor: Colors.white, padding: Spacing[4],
    borderBottomWidth: 1, borderBottomColor: Colors.borderLight, gap: 8,
  },
  filterRow: { flexDirection: 'row', gap: 8 },
  filterInput: {
    borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.md,
    paddingHorizontal: 10, paddingVertical: 8,
    fontSize: Typography.sm, color: Colors.gray900,
  },
  searchBtn: {
    backgroundColor: Colors.primary, paddingHorizontal: 14,
    borderRadius: Radius.md, justifyContent: 'center',
  },
  searchBtnText: { color: Colors.white, fontSize: Typography.sm, fontWeight: '700' },
  list: { padding: Spacing[4] },
  resultCount: { fontSize: Typography.xs, color: Colors.gray400, marginBottom: Spacing[3] },
  emptyPrompt: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: Typography.sm, color: Colors.gray400 },
  card: {
    backgroundColor: Colors.white, borderRadius: Radius.xl,
    padding: Spacing[4], marginBottom: Spacing[3],
    borderWidth: 1, borderColor: Colors.borderLight, ...Shadow.sm,
  },
  cardTop: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  avatar: {
    width: 44, height: 44, borderRadius: 99,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center', alignItems: 'center', flexShrink: 0,
  },
  avatarText: { fontSize: Typography.sm, fontWeight: '700', color: Colors.primary },
  info: { flex: 1 },
  name: { fontSize: Typography.sm, fontWeight: '700', color: Colors.gray900 },
  headline: { fontSize: Typography.xs, color: Colors.gray500, marginTop: 1 },
  metaRow: { flexDirection: 'row', gap: 10, marginTop: 3, flexWrap: 'wrap' },
  metaItem: { fontSize: Typography.xs, color: Colors.gray400 },
  openWork: { fontSize: Typography.xs, color: Colors.success, fontWeight: '600' },
  skillsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: 10 },
  skillChip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full },
  skillChipText: { fontSize: Typography.xs, fontWeight: '500' },
  cardActions: { flexDirection: 'row', gap: 8 },
  viewBtn: {
    flex: 1, paddingVertical: 8, borderRadius: Radius.md,
    borderWidth: 1, borderColor: Colors.border, alignItems: 'center',
  },
  viewBtnText: { fontSize: Typography.xs, color: Colors.gray700, fontWeight: '600' },
  msgBtn: {
    flex: 1, paddingVertical: 8, borderRadius: Radius.md,
    backgroundColor: Colors.primary, alignItems: 'center',
  },
  msgBtnText: { fontSize: Typography.xs, color: Colors.white, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: Colors.white, borderTopLeftRadius: 24,
    borderTopRightRadius: 24, maxHeight: '90%', padding: Spacing[5],
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing[4] },
  modalTitle: { fontSize: Typography.base, fontWeight: '700', color: Colors.gray900 },
  modalClose: { fontSize: 24, color: Colors.gray400 },
  profileIdentity: { flexDirection: 'row', gap: 12, marginBottom: Spacing[4] },
  bigAvatar: {
    width: 56, height: 56, borderRadius: 99,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center', alignItems: 'center',
  },
  bigAvatarText: { fontSize: 20, fontWeight: '700', color: Colors.primary },
  profileIdentityInfo: { flex: 1 },
  profileName: { fontSize: Typography.lg, fontWeight: '700', color: Colors.gray900 },
  profileHeadline: { fontSize: Typography.sm, color: Colors.gray500, marginTop: 2 },
  profileMeta: { fontSize: Typography.xs, color: Colors.gray400, marginTop: 2 },
  statsGrid: { flexDirection: 'row', gap: 8, marginBottom: Spacing[4] },
  statBox: { flex: 1, backgroundColor: Colors.gray50, borderRadius: Radius.lg, padding: 10, alignItems: 'center' },
  statLabel: { fontSize: Typography.xs, color: Colors.gray400 },
  statVal: { fontSize: Typography.sm, fontWeight: '700', color: Colors.gray800, marginTop: 2 },
  skillSection: { marginBottom: Spacing[4] },
  skillSectionTitle: { fontSize: Typography.xs, fontWeight: '600', color: Colors.gray500, marginBottom: 8 },
  expItem: { backgroundColor: Colors.gray50, borderRadius: Radius.md, padding: 10, marginBottom: 6 },
  expTitle: { fontSize: Typography.sm, fontWeight: '600', color: Colors.gray900 },
  expCompany: { fontSize: Typography.xs, color: Colors.gray500, marginTop: 2 },
  expDates: { fontSize: Typography.xs, color: Colors.gray400, marginTop: 2 },
  modalActions: { marginTop: Spacing[4], paddingBottom: Spacing[4] },
});
