import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  RefreshControl, Alert,
} from 'react-native';
import { appsAPI } from '../../api';
import Header from '../../components/Header';
import { Spinner } from '../../components/UI';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../theme';

const STAGES = ['APPLIED', 'SCREENING', 'INTERVIEW', 'ROUND2', 'OFFER', 'REJECTED'];

const STAGE_CONFIG: Record<string, { bg: string; text: string; border: string }> = {
  APPLIED:   { bg: Colors.gray50,     text: Colors.gray600,   border: Colors.gray200 },
  SCREENING: { bg: Colors.primaryLight, text: Colors.primary, border: '#BFDBFE' },
  INTERVIEW: { bg: Colors.warningLight, text: Colors.warning, border: '#FDE68A' },
  ROUND2:    { bg: Colors.purpleLight,  text: Colors.purple,  border: '#DDD6FE' },
  OFFER:     { bg: Colors.successLight, text: Colors.success, border: '#BBF7D0' },
  REJECTED:  { bg: Colors.dangerLight,  text: Colors.danger,  border: '#FECACA' },
};

export default function PipelineScreen() {
  const [candidates, setCands] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const { data } = await appsAPI.allCandidates();
      setCands(data);
    } catch {}
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (appId: number, newStatus: string) => {
    try {
      await appsAPI.updateStatus(appId, { status: newStatus });
      setCands(prev => prev.map(c => c.id === appId ? { ...c, status: newStatus } : c));
    } catch { Alert.alert('Error', 'Update failed'); }
  };

  const byStage = (stage: string) => candidates.filter(c => c.status === stage);

  if (loading) return (
    <View style={styles.flex}>
      <Header title="Hiring Pipeline" />
      <Spinner />
    </View>
  );

  return (
    <View style={styles.flex}>
      <Header
        title="Hiring Pipeline"
        subtitle={`${candidates.length} candidates · ${byStage('OFFER').length} offers`}
      />
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.primary} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Conversion bar */}
        <View style={styles.conversionBar}>
          <Text style={styles.conversionTitle}>Stage Conversion</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.conversionRow}>
              {STAGES.filter(s => s !== 'REJECTED').map((stage, i, arr) => {
                const sc = STAGE_CONFIG[stage];
                return (
                  <React.Fragment key={stage}>
                    <View style={styles.conversionItem}>
                      <View style={[styles.conversionCount, { backgroundColor: sc.bg, borderColor: sc.border }]}>
                        <Text style={[styles.conversionCountText, { color: sc.text }]}>
                          {byStage(stage).length}
                        </Text>
                      </View>
                      <Text style={styles.conversionLabel}>{stage[0] + stage.slice(1).toLowerCase()}</Text>
                    </View>
                    {i < arr.length - 1 && <Text style={styles.arrow}>›</Text>}
                  </React.Fragment>
                );
              })}
            </View>
          </ScrollView>
        </View>

        {/* Kanban columns */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.kanban}>
          {STAGES.map(stage => {
            const cards = byStage(stage);
            const sc = STAGE_CONFIG[stage];
            return (
              <View key={stage} style={styles.column}>
                <View style={[styles.columnHeader, { backgroundColor: sc.bg, borderColor: sc.border }]}>
                  <Text style={[styles.columnTitle, { color: sc.text }]}>
                    {stage[0] + stage.slice(1).toLowerCase()}
                  </Text>
                  <View style={[styles.countBadge, { borderColor: sc.border }]}>
                    <Text style={[styles.countBadgeText, { color: sc.text }]}>{cards.length}</Text>
                  </View>
                </View>
                <View style={[styles.columnBody, { backgroundColor: sc.bg }]}>
                  {cards.map(app => {
                    const nextIdx = STAGES.indexOf(stage) + 1;
                    const canAdvance = stage !== 'OFFER' && stage !== 'REJECTED' && STAGES[nextIdx] !== 'REJECTED';
                    return (
                      <View key={app.id} style={styles.kanbanCard}>
                        <View style={styles.kanbanCardHeader}>
                          <View style={styles.kanbanAvatar}>
                            <Text style={styles.kanbanAvatarText}>
                              {app.applicantName?.split(' ').map((w: string) => w[0]).join('') || '?'}
                            </Text>
                          </View>
                          <Text style={styles.kanbanName} numberOfLines={1}>{app.applicantName}</Text>
                        </View>
                        <Text style={styles.kanbanRole} numberOfLines={1}>{app.jobTitle}</Text>
                        {app.matchScore && (
                          <View style={styles.matchBadge}>
                            <Text style={styles.matchText}>{app.matchScore}% match</Text>
                          </View>
                        )}
                        {stage !== 'OFFER' && stage !== 'REJECTED' && (
                          <View style={styles.kanbanBtns}>
                            {canAdvance && (
                              <TouchableOpacity
                                onPress={() => updateStatus(app.id, STAGES[nextIdx])}
                                style={styles.advBtn}
                              >
                                <Text style={styles.advBtnText}>Advance</Text>
                              </TouchableOpacity>
                            )}
                            <TouchableOpacity
                              onPress={() => updateStatus(app.id, 'REJECTED')}
                              style={styles.rejBtn}
                            >
                              <Text style={styles.rejBtnText}>✕</Text>
                            </TouchableOpacity>
                          </View>
                        )}
                      </View>
                    );
                  })}
                  {cards.length === 0 && (
                    <Text style={styles.emptyCol}>Empty</Text>
                  )}
                </View>
              </View>
            );
          })}
        </ScrollView>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  conversionBar: {
    backgroundColor: Colors.white, margin: Spacing[4],
    borderRadius: Radius.xl, padding: Spacing[4],
    borderWidth: 1, borderColor: Colors.borderLight,
  },
  conversionTitle: { fontSize: Typography.xs, fontWeight: '600', color: Colors.gray400, marginBottom: Spacing[3] },
  conversionRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  conversionItem: { alignItems: 'center', width: 64 },
  conversionCount: {
    width: '100%', height: 32, borderRadius: Radius.md, borderWidth: 1,
    justifyContent: 'center', alignItems: 'center',
  },
  conversionCountText: { fontSize: Typography.sm, fontWeight: '700' },
  conversionLabel: { fontSize: 10, color: Colors.gray400, marginTop: 4 },
  arrow: { fontSize: 18, color: Colors.gray300, marginBottom: 14 },
  kanban: { paddingHorizontal: Spacing[4], paddingBottom: 24, gap: 10 },
  column: { width: 160 },
  columnHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 10, paddingVertical: 8,
    borderTopLeftRadius: Radius.lg, borderTopRightRadius: Radius.lg,
    borderWidth: 1, borderBottomWidth: 0,
  },
  columnTitle: { fontSize: Typography.xs, fontWeight: '700' },
  countBadge: {
    paddingHorizontal: 6, paddingVertical: 1,
    borderRadius: 99, backgroundColor: Colors.white, borderWidth: 1,
  },
  countBadgeText: { fontSize: 10, fontWeight: '700' },
  columnBody: {
    borderWidth: 1, borderTopWidth: 0,
    borderBottomLeftRadius: Radius.lg, borderBottomRightRadius: Radius.lg,
    padding: 8, minHeight: 300, gap: 8,
  },
  kanbanCard: {
    backgroundColor: Colors.white, borderRadius: Radius.md,
    padding: 10, borderWidth: 1, borderColor: Colors.borderLight, ...Shadow.sm,
  },
  kanbanCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  kanbanAvatar: {
    width: 24, height: 24, borderRadius: 99,
    backgroundColor: Colors.purpleLight,
    justifyContent: 'center', alignItems: 'center',
  },
  kanbanAvatarText: { fontSize: 9, fontWeight: '700', color: Colors.purple },
  kanbanName: { fontSize: Typography.xs, fontWeight: '600', color: Colors.gray800, flex: 1 },
  kanbanRole: { fontSize: 10, color: Colors.gray400, marginBottom: 4 },
  matchBadge: { backgroundColor: Colors.successLight, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 99, alignSelf: 'flex-start', marginBottom: 6 },
  matchText: { fontSize: 10, fontWeight: '700', color: Colors.success },
  kanbanBtns: { flexDirection: 'row', gap: 4 },
  advBtn: { flex: 1, backgroundColor: Colors.primaryLight, paddingVertical: 5, borderRadius: 6, alignItems: 'center' },
  advBtnText: { fontSize: 10, color: Colors.primary, fontWeight: '600' },
  rejBtn: { backgroundColor: Colors.dangerLight, paddingHorizontal: 8, paddingVertical: 5, borderRadius: 6 },
  rejBtnText: { fontSize: 10, color: Colors.danger, fontWeight: '700' },
  emptyCol: { fontSize: 11, color: Colors.gray300, textAlign: 'center', paddingTop: 32 },
});
