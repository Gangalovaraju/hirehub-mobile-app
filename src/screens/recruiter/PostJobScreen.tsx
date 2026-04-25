import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  TextInput, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { jobsAPI } from '../../api';
import Header from '../../components/Header';
import { Input, Button } from '../../components/UI';
import { Colors, Radius, Spacing, Typography } from '../../theme';

const WORK_TYPES = ['REMOTE', 'HYBRID', 'ONSITE'];

export default function PostJobScreen() {
  const navigation = useNavigation<any>();
  const [loading, setLoading] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [form, setForm] = useState({
    title: '', description: '', companyName: '', location: '',
    workType: 'HYBRID', salaryMin: '', salaryMax: '',
    experienceRequired: '', skills: [] as string[],
  });

  const s = (key: string) => (val: string) => setForm(f => ({ ...f, [key]: val }));

  const addSkill = () => {
    const skill = skillInput.trim();
    if (!skill) return;
    if (!form.skills.includes(skill)) {
      setForm(f => ({ ...f, skills: [...f.skills, skill] }));
    }
    setSkillInput('');
  };

  const removeSkill = (sk: string) =>
    setForm(f => ({ ...f, skills: f.skills.filter(s => s !== sk) }));

  const submit = async () => {
    if (!form.title || !form.companyName || !form.location || !form.description) {
      Alert.alert('Error', 'Title, company, location and description are required');
      return;
    }
    setLoading(true);
    try {
      await jobsAPI.post(form);
      Alert.alert('Success', 'Job posted successfully!', [
        { text: 'OK', onPress: () => navigation.navigate('Jobs') },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.error || 'Failed to post job');
    } finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Header title="Post a Job" subtitle="Fill in the details below" showBack />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Job Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Job Details</Text>
          <Input label="Job title *" value={form.title} onChangeText={s('title')} placeholder="e.g. Senior Java Developer" />
          <Input label="Company name *" value={form.companyName} onChangeText={s('companyName')} placeholder="e.g. TechCorp India" />
          <Input label="Location *" value={form.location} onChangeText={s('location')} placeholder="e.g. Hyderabad" />
          <Text style={styles.inputLabel}>Job description *</Text>
          <TextInput
            style={styles.textarea}
            multiline numberOfLines={6}
            value={form.description}
            onChangeText={s('description')}
            placeholder="Describe the role, responsibilities, and requirements..."
            placeholderTextColor={Colors.gray400}
          />
        </View>

        {/* Compensation */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Compensation & Work Type</Text>
          <View style={styles.row}>
            <View style={styles.half}>
              <Input label="Min salary (LPA)" value={form.salaryMin} onChangeText={s('salaryMin')}
                placeholder="e.g. 15" keyboardType="numeric" containerStyle={styles.noMargin} />
            </View>
            <View style={styles.half}>
              <Input label="Max salary (LPA)" value={form.salaryMax} onChangeText={s('salaryMax')}
                placeholder="e.g. 25" keyboardType="numeric" containerStyle={styles.noMargin} />
            </View>
          </View>
          <Input label="Experience required" value={form.experienceRequired} onChangeText={s('experienceRequired')}
            placeholder="e.g. 2–4 years" />
          <Text style={styles.inputLabel}>Work type</Text>
          <View style={styles.workTypeRow}>
            {WORK_TYPES.map(wt => (
              <TouchableOpacity
                key={wt}
                onPress={() => setForm(f => ({ ...f, workType: wt }))}
                style={[styles.workTypeBtn, form.workType === wt && styles.workTypeBtnActive]}
              >
                <Text style={[styles.workTypeBtnText, form.workType === wt && styles.workTypeBtnTextActive]}>
                  {wt.charAt(0) + wt.slice(1).toLowerCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Skills */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Required Skills</Text>
          <View style={styles.skillInputRow}>
            <TextInput
              style={styles.skillInput}
              placeholder="Type a skill and press Add..."
              placeholderTextColor={Colors.gray400}
              value={skillInput}
              onChangeText={setSkillInput}
              onSubmitEditing={addSkill}
              returnKeyType="done"
            />
            <TouchableOpacity onPress={addSkill} style={styles.skillAddBtn}>
              <Text style={styles.skillAddBtnText}>Add</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.skillsGrid}>
            {form.skills.map(sk => (
              <View key={sk} style={styles.skillChip}>
                <Text style={styles.skillChipText}>{sk}</Text>
                <TouchableOpacity onPress={() => removeSkill(sk)}>
                  <Text style={styles.skillRemove}>×</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        {/* Submit */}
        <View style={styles.submitRow}>
          <Button title={loading ? 'Posting…' : 'Post Job'} onPress={submit} loading={loading} style={styles.submitBtn} />
          <Button title="Cancel" onPress={() => navigation.goBack()} variant="secondary" style={styles.cancelBtn} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing[4], paddingBottom: 32 },
  section: {
    backgroundColor: Colors.white, borderRadius: Radius.xl,
    padding: Spacing[5], marginBottom: Spacing[4],
    borderWidth: 1, borderColor: Colors.borderLight,
  },
  sectionTitle: { fontSize: Typography.sm, fontWeight: '700', color: Colors.gray800, marginBottom: 14 },
  inputLabel: { fontSize: Typography.xs, color: Colors.gray500, fontWeight: '500', marginBottom: 4 },
  textarea: {
    borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.md,
    padding: 10, fontSize: Typography.sm, color: Colors.gray900,
    minHeight: 120, textAlignVertical: 'top',
  },
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  noMargin: { marginBottom: 0 },
  workTypeRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  workTypeBtn: {
    flex: 1, paddingVertical: 10, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border, alignItems: 'center',
  },
  workTypeBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  workTypeBtnText: { fontSize: Typography.sm, color: Colors.gray600 },
  workTypeBtnTextActive: { color: Colors.white, fontWeight: '600' },
  skillInputRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  skillInput: {
    flex: 1, borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.md, paddingHorizontal: 12, paddingVertical: 8,
    fontSize: Typography.sm, color: Colors.gray900,
  },
  skillAddBtn: {
    backgroundColor: Colors.primary, paddingHorizontal: 14,
    borderRadius: Radius.md, justifyContent: 'center',
  },
  skillAddBtnText: { color: Colors.white, fontSize: Typography.sm, fontWeight: '600' },
  skillsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  skillChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.primaryLight, paddingHorizontal: 10,
    paddingVertical: 5, borderRadius: Radius.full,
  },
  skillChipText: { fontSize: Typography.xs, color: Colors.primary, fontWeight: '600' },
  skillRemove: { fontSize: 16, color: Colors.primary },
  submitRow: { flexDirection: 'row', gap: 10 },
  submitBtn: { flex: 2 },
  cancelBtn: { flex: 1 },
});
