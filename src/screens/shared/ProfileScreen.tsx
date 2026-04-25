import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  TextInput, Alert, Switch, Image,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { updateProfileThunk, logout } from '../../store/authSlice';
import { profileAPI, authAPI, uploadAPI } from '../../api';
import Header from '../../components/Header';
import { Spinner, Button, Input, SkillChip } from '../../components/UI';
import { Colors, Radius, Spacing, Typography, Shadow } from '../../theme';

// ── Image picker (react-native-image-picker) ──────────────────
let launchImageLibrary: any = null;
try { launchImageLibrary = require('react-native-image-picker').launchImageLibrary; } catch {}

// ── Document picker (new package @react-native-documents/picker)
let docPick: any = null;
let docTypes: any = null;
let isDocCancel: any = null;
try {
  const dp = require('@react-native-documents/picker');
  docPick    = dp.pick;
  docTypes   = dp.types;
  isDocCancel = (err: any) => err?.code === 'OPERATION_CANCELED';
} catch {}

const TABS = ['Overview', 'Experience', 'Education', 'Skills', 'Resumes', 'Security'];
const PROFICIENCY = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'];

export default function ProfileScreen({ navigation }: any) {
  const dispatch = useDispatch<AppDispatch>();
  const { user, loading } = useSelector((s: RootState) => s.auth);
  const [tab, setTab] = useState('Overview');
  const [fullProfile, setFullProfile] = useState<any>(null);
  const [fetching, setFetching] = useState(true);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const refresh = useCallback(() => {
    profileAPI.getMyProfile()
      .then(({ data }) => setFullProfile(data))
      .catch(() => Alert.alert('Error', 'Failed to load profile'))
      .finally(() => setFetching(false));
  }, []);

  useEffect(() => { refresh(); }, []);

  const initials = user?.fullName?.split(' ').map((w: string) => w[0]).join('').toUpperCase() || 'U';
  const strength = fullProfile?.profile?.profileStrength || 0;

  // ── Profile photo upload ───────────────────────────────────
  const pickPhoto = async () => {
    if (!launchImageLibrary) {
      Alert.alert('Package needed', 'Run: npm install react-native-image-picker\nThen rebuild the app.');
      return;
    }
    launchImageLibrary(
      { mediaType: 'photo', quality: 0.8, maxWidth: 800, maxHeight: 800 },
      async (response: any) => {
        if (response.didCancel || response.errorCode) return;
        const asset = response.assets?.[0];
        if (!asset) return;
        setUploadingPhoto(true);
        try {
          const { data } = await uploadAPI.uploadAvatar(
            asset.uri,
            asset.fileName || 'avatar.jpg',
            asset.type || 'image/jpeg',
          );
          await dispatch(updateProfileThunk({ profilePicture: data.url || data.profilePicture }));
          Alert.alert('✓ Done', 'Profile photo updated!');
          refresh();
        } catch {
          Alert.alert('Error', 'Failed to upload photo. Check that backend is running.');
        } finally { setUploadingPhoto(false); }
      },
    );
  };

  if (fetching) return (
    <View style={styles.flex}>
      <Header title="My Profile" showBack />
      <Spinner />
    </View>
  );

  return (
    <View style={styles.flex}>
      <Header
        title="My Profile"
        subtitle="Manage your professional presence"
        showBack
        rightAction={
          <TouchableOpacity onPress={() => dispatch(logout())} style={styles.logoutBtn}>
            <Text style={styles.logoutBtnText}>Sign Out</Text>
          </TouchableOpacity>
        }
      />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Hero Card ── */}
        <View style={styles.heroCard}>
          {/* Avatar with camera button */}
          <TouchableOpacity onPress={pickPhoto} style={styles.avatarTouch} disabled={uploadingPhoto}>
            {user?.profilePicture ? (
              <Image source={{ uri: user.profilePicture }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>
            )}
            <View style={styles.editPhotoBadge}>
              <Text style={styles.editPhotoBadgeText}>{uploadingPhoto ? '⏳' : '📷'}</Text>
            </View>
          </TouchableOpacity>

          <Text style={styles.heroName}>{user?.fullName}</Text>
          <Text style={styles.heroHeadline}>{fullProfile?.profile?.headline || 'Add your headline'}</Text>
          <Text style={styles.heroMeta}>📍 {user?.location || '—'} · 📞 {user?.phone || '—'}</Text>

          {fullProfile?.profile?.openToWork && (
            <View style={styles.openBadge}>
              <Text style={styles.openBadgeText}>✓ Open to work</Text>
            </View>
          )}

          {/* Strength bar */}
          <View style={styles.strengthBox}>
            <View style={styles.strengthLabelRow}>
              <Text style={styles.strengthLabel}>Profile strength</Text>
              <Text style={styles.strengthPct}>{strength}%</Text>
            </View>
            <View style={styles.strengthTrack}>
              <View style={[
                styles.strengthFill,
                { width: `${strength}%` as any },
                strength < 40 && { backgroundColor: Colors.danger },
                strength >= 40 && strength < 70 && { backgroundColor: Colors.warning },
                strength >= 70 && { backgroundColor: Colors.success },
              ]} />
            </View>
          </View>

          {/* Quick stats */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{fullProfile?.experiences?.length || 0}</Text>
              <Text style={styles.statLabel}>Experience</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{fullProfile?.skills?.length || 0}</Text>
              <Text style={styles.statLabel}>Skills</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{fullProfile?.resumes?.length || 0}</Text>
              <Text style={styles.statLabel}>Resumes</Text>
            </View>
          </View>
        </View>

        {/* ── Tab bar ── */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
          {TABS.map(t => (
            <TouchableOpacity key={t} onPress={() => setTab(t)} style={[styles.tab, tab === t && styles.tabActive]}>
              <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.tabContent}>
          {tab === 'Overview'    && <OverviewTab data={fullProfile} user={user} onSave={(d: any) => dispatch(updateProfileThunk(d))} loading={loading} onRefresh={refresh} />}
          {tab === 'Experience'  && <ExperienceTab data={fullProfile?.experiences} onRefresh={refresh} />}
          {tab === 'Education'   && <EducationTab  data={fullProfile?.educations}  onRefresh={refresh} />}
          {tab === 'Skills'      && <SkillsTab     data={fullProfile?.skills}      onRefresh={refresh} />}
          {tab === 'Resumes'     && <ResumesTab    data={fullProfile?.resumes}     onRefresh={refresh} />}
          {tab === 'Security'    && <SecurityTab />}
        </View>
      </ScrollView>
    </View>
  );
}

// ── Overview Tab ──────────────────────────────────────────────
function OverviewTab({ data, user, onSave, loading, onRefresh }: any) {
  const [form, setForm] = useState({
    fullName: user?.fullName || '', email: user?.email || '',
    phone: user?.phone || '', location: user?.location || '',
    headline: data?.profile?.headline || '', bio: data?.profile?.bio || '',
    totalExperience: data?.profile?.totalExperience?.toString() || '',
    noticePeriod: data?.profile?.noticePeriod?.toString() || '',
    currentCtc: data?.profile?.currentCtc?.toString() || '',
    expectedCtc: data?.profile?.expectedCtc?.toString() || '',
    currentCompany: data?.profile?.currentCompany || '',
    currentTitle: data?.profile?.currentTitle || '',
    githubUrl: data?.profile?.githubUrl || '',
    linkedinUrl: data?.profile?.linkedinUrl || '',
    portfolioUrl: data?.profile?.portfolioUrl || '',
    openToWork: data?.profile?.openToWork ?? true,
  });

  const save = async () => {
    const basicFields = { fullName: form.fullName, email: form.email, phone: form.phone, location: form.location };
    const extFields = {
      headline: form.headline, bio: form.bio,
      totalExperience: form.totalExperience ? parseFloat(form.totalExperience) : undefined,
      noticePeriod: form.noticePeriod ? parseInt(form.noticePeriod) : undefined,
      currentCtc: form.currentCtc ? parseInt(form.currentCtc) : undefined,
      expectedCtc: form.expectedCtc ? parseInt(form.expectedCtc) : undefined,
      currentCompany: form.currentCompany, currentTitle: form.currentTitle,
      githubUrl: form.githubUrl, linkedinUrl: form.linkedinUrl, portfolioUrl: form.portfolioUrl,
      openToWork: form.openToWork,
    };
    try {
      await Promise.all([onSave(basicFields), profileAPI.updateExtended(extFields)]);
      Alert.alert('✓ Saved', 'Profile updated successfully!');
      onRefresh();
    } catch { Alert.alert('Error', 'Failed to save profile'); }
  };

  const s = (key: string) => (val: string) => setForm(f => ({ ...f, [key]: val }));

  return (
    <View style={styles.sectionCard}>
      <View style={styles.openToWorkRow}>
        <Text style={styles.sectionCardTitle}>Personal Information</Text>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Open to work</Text>
          <Switch value={form.openToWork} onValueChange={v => setForm(f => ({ ...f, openToWork: v }))} trackColor={{ true: Colors.primary }} />
        </View>
      </View>
      <Input label="Full name *" value={form.fullName} onChangeText={s('fullName')} />
      <Input label="Email *" value={form.email} onChangeText={s('email')} keyboardType="email-address" autoCapitalize="none" />
      <Input label="Phone" value={form.phone} onChangeText={s('phone')} keyboardType="phone-pad" />
      <Input label="Location" value={form.location} onChangeText={s('location')} />
      <Input label="Headline" value={form.headline} onChangeText={s('headline')} placeholder="e.g. Senior Software Engineer" />
      <Input label="Current title" value={form.currentTitle} onChangeText={s('currentTitle')} />
      <Input label="Current company" value={form.currentCompany} onChangeText={s('currentCompany')} />
      <Text style={styles.inputLabel}>Bio / Summary</Text>
      <TextInput
        style={styles.textarea} multiline numberOfLines={4}
        value={form.bio} onChangeText={s('bio')}
        placeholder="A brief professional summary..."
        placeholderTextColor={Colors.gray400}
      />
      <Input label="Total experience (years)" value={form.totalExperience} onChangeText={s('totalExperience')} keyboardType="numeric" />
      <Input label="Notice period (days)" value={form.noticePeriod} onChangeText={s('noticePeriod')} keyboardType="numeric" />
      <Input label="Current CTC (INR)" value={form.currentCtc} onChangeText={s('currentCtc')} keyboardType="numeric" />
      <Input label="Expected CTC (INR)" value={form.expectedCtc} onChangeText={s('expectedCtc')} keyboardType="numeric" />
      <Input label="GitHub URL" value={form.githubUrl} onChangeText={s('githubUrl')} autoCapitalize="none" />
      <Input label="LinkedIn URL" value={form.linkedinUrl} onChangeText={s('linkedinUrl')} autoCapitalize="none" />
      <Input label="Portfolio URL" value={form.portfolioUrl} onChangeText={s('portfolioUrl')} autoCapitalize="none" />
      <Button title={loading ? 'Saving…' : 'Save Changes'} onPress={save} loading={loading} style={{ marginTop: 8 }} />
    </View>
  );
}

// ── Experience Tab ────────────────────────────────────────────
function ExperienceTab({ data, onRefresh }: any) {
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ company: '', title: '', location: '', startDate: '', endDate: '', isCurrent: false, description: '' });

  const save = async () => {
    if (!form.company || !form.title || !form.startDate) {
      Alert.alert('Error', 'Company, title, and start date required'); return;
    }
    try {
      await profileAPI.addExperience({ ...form, endDate: form.isCurrent ? null : form.endDate });
      Alert.alert('✓ Added', 'Experience added successfully');
      setAdding(false);
      setForm({ company: '', title: '', location: '', startDate: '', endDate: '', isCurrent: false, description: '' });
      onRefresh();
    } catch { Alert.alert('Error', 'Failed to save'); }
  };

  const s = (key: string) => (val: string) => setForm(f => ({ ...f, [key]: val }));

  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionCardHeader}>
        <Text style={styles.sectionCardTitle}>Work Experience</Text>
        <TouchableOpacity onPress={() => setAdding(!adding)}>
          <Text style={styles.addBtn}>{adding ? 'Cancel' : '+ Add'}</Text>
        </TouchableOpacity>
      </View>
      {adding && (
        <View style={styles.addForm}>
          <Input label="Company *" value={form.company} onChangeText={s('company')} />
          <Input label="Job title *" value={form.title} onChangeText={s('title')} />
          <Input label="Location" value={form.location} onChangeText={s('location')} />
          <Input label="Start date (YYYY-MM-DD) *" value={form.startDate} onChangeText={s('startDate')} placeholder="2022-01-01" />
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Currently working here</Text>
            <Switch value={form.isCurrent} onValueChange={v => setForm(f => ({ ...f, isCurrent: v, endDate: '' }))} trackColor={{ true: Colors.primary }} />
          </View>
          {!form.isCurrent && (
            <Input label="End date (YYYY-MM-DD)" value={form.endDate} onChangeText={s('endDate')} placeholder="2024-01-01" />
          )}
          <Text style={styles.inputLabel}>Description</Text>
          <TextInput
            style={styles.textarea} multiline numberOfLines={3}
            value={form.description} onChangeText={s('description')}
            placeholder="Key responsibilities..." placeholderTextColor={Colors.gray400}
          />
          <Button title="Save Experience" onPress={save} style={{ marginTop: 8 }} />
        </View>
      )}
      {(!data || data.length === 0) && !adding && <Text style={styles.emptyText}>No experience added yet.</Text>}
      {(data || []).map((exp: any) => (
        <View key={exp.id} style={styles.expItem}>
          <View style={styles.expLogo}><Text style={styles.expLogoText}>{exp.company?.[0]}</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.expTitle}>{exp.title}</Text>
            <Text style={styles.expCompany}>{exp.company} · {exp.location}</Text>
            <Text style={styles.expDates}>{exp.startDate} — {exp.isCurrent ? 'Present' : exp.endDate}</Text>
            {exp.description && <Text style={styles.expDesc} numberOfLines={2}>{exp.description}</Text>}
          </View>
          <TouchableOpacity onPress={async () => { await profileAPI.deleteExperience(exp.id); onRefresh(); }}>
            <Text style={styles.deleteBtn}>×</Text>
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );
}

// ── Education Tab ─────────────────────────────────────────────
function EducationTab({ data, onRefresh }: any) {
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ institution: '', degree: '', field: '', startYear: '', endYear: '', grade: '' });

  const save = async () => {
    if (!form.institution || !form.degree) { Alert.alert('Error', 'Institution and degree required'); return; }
    try {
      await profileAPI.addEducation({
        ...form,
        startYear: form.startYear ? parseInt(form.startYear) : null,
        endYear: form.endYear ? parseInt(form.endYear) : null,
      });
      Alert.alert('✓ Added', 'Education added successfully');
      setAdding(false);
      setForm({ institution: '', degree: '', field: '', startYear: '', endYear: '', grade: '' });
      onRefresh();
    } catch { Alert.alert('Error', 'Failed to save'); }
  };

  const s = (key: string) => (val: string) => setForm(f => ({ ...f, [key]: val }));

  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionCardHeader}>
        <Text style={styles.sectionCardTitle}>Education</Text>
        <TouchableOpacity onPress={() => setAdding(!adding)}>
          <Text style={styles.addBtn}>{adding ? 'Cancel' : '+ Add'}</Text>
        </TouchableOpacity>
      </View>
      {adding && (
        <View style={styles.addForm}>
          <Input label="Institution *" value={form.institution} onChangeText={s('institution')} />
          <Input label="Degree *" value={form.degree} onChangeText={s('degree')} />
          <Input label="Field of study" value={form.field} onChangeText={s('field')} />
          <Input label="Grade / CGPA" value={form.grade} onChangeText={s('grade')} />
          <Input label="Start year" value={form.startYear} onChangeText={s('startYear')} keyboardType="numeric" placeholder="2020" />
          <Input label="End year" value={form.endYear} onChangeText={s('endYear')} keyboardType="numeric" placeholder="2024" />
          <Button title="Save Education" onPress={save} style={{ marginTop: 8 }} />
        </View>
      )}
      {(!data || data.length === 0) && !adding && <Text style={styles.emptyText}>No education added yet.</Text>}
      {(data || []).map((edu: any) => (
        <View key={edu.id} style={styles.expItem}>
          <Text style={{ fontSize: 24 }}>🎓</Text>
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.expTitle}>{edu.degree}{edu.field ? ` in ${edu.field}` : ''}</Text>
            <Text style={styles.expCompany}>{edu.institution}</Text>
            <Text style={styles.expDates}>{edu.startYear} — {edu.endYear || 'Present'}{edu.grade ? ` · ${edu.grade}` : ''}</Text>
          </View>
          <TouchableOpacity onPress={async () => { await profileAPI.deleteEducation(edu.id); onRefresh(); }}>
            <Text style={styles.deleteBtn}>×</Text>
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );
}

// ── Skills Tab ────────────────────────────────────────────────
function SkillsTab({ data, onRefresh }: any) {
  const [skills, setSkills] = useState<any[]>(data || []);
  const [newSkill, setNewSkill] = useState('');
  const [proficiency, setProficiency] = useState('INTERMEDIATE');

  useEffect(() => { setSkills(data || []); }, [data]);

  const addSkill = () => {
    if (!newSkill.trim()) return;
    if (skills.some((s: any) => s.skill.toLowerCase() === newSkill.toLowerCase())) {
      Alert.alert('Error', 'Skill already added'); return;
    }
    setSkills([...skills, { skill: newSkill.trim(), proficiency }]);
    setNewSkill('');
  };

  const saveSkills = async () => {
    try {
      await profileAPI.replaceSkills(skills.map((s: any) => ({ skill: s.skill, proficiency: s.proficiency })));
      Alert.alert('✓ Saved', 'Skills updated!');
      onRefresh();
    } catch { Alert.alert('Error', 'Failed to save'); }
  };

  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionCardTitle}>Skills</Text>
      <View style={styles.skillInputRow}>
        <TextInput
          style={styles.skillInput}
          placeholder="Type a skill..."
          placeholderTextColor={Colors.gray400}
          value={newSkill}
          onChangeText={setNewSkill}
          onSubmitEditing={addSkill}
        />
        <TouchableOpacity onPress={addSkill} style={styles.skillAddBtn}>
          <Text style={styles.skillAddBtnText}>Add</Text>
        </TouchableOpacity>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
        {PROFICIENCY.map(p => (
          <TouchableOpacity key={p} onPress={() => setProficiency(p)} style={[styles.profChip, proficiency === p && styles.profChipActive]}>
            <Text style={[styles.profChipText, proficiency === p && styles.profChipTextActive]}>{p}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <View style={styles.skillsGrid}>
        {skills.length === 0 && <Text style={styles.emptyText}>No skills added yet.</Text>}
        {skills.map((s: any, i: number) => (
          <SkillChip key={i} skill={s.skill} proficiency={s.proficiency} onRemove={() => setSkills(skills.filter((_: any, j: number) => j !== i))} />
        ))}
      </View>
      <Button title="Save Skills" onPress={saveSkills} style={{ marginTop: 8 }} />
    </View>
  );
}

// ── Resumes Tab ───────────────────────────────────────────────
function ResumesTab({ data, onRefresh }: any) {
  const [uploading, setUploading] = useState(false);

  const pickAndUpload = async () => {
    // Check if package is installed
    if (!docPick || !docTypes) {
      Alert.alert(
        'Setup needed',
        'Run these commands then rebuild:\n\nnpm install @react-native-documents/picker\nnpx react-native run-android',
      );
      return;
    }

    try {
      // New API: pick() returns array, take first item
      const results = await docPick({ type: [docTypes.pdf], allowMultiSelection: false });
      const file = results[0];

      if (!file) return;

      // Validate it's a PDF
      if (file.type && !file.type.includes('pdf')) {
        Alert.alert('Error', 'Only PDF files are allowed');
        return;
      }

      setUploading(true);

      // Extract filename
      const fileName = file.name || `resume_${Date.now()}.pdf`;
      const resumeName = fileName.replace(/\.pdf$/i, '');

      await uploadAPI.uploadResume(file.uri, fileName, file.type || 'application/pdf');

      Alert.alert('✓ Uploaded', `"${resumeName}" uploaded successfully!`);
      onRefresh();

    } catch (err: any) {
      // User cancelled — don't show error
      if (isDocCancel && isDocCancel(err)) return;
      if (err?.code === 'OPERATION_CANCELED') return;
      Alert.alert('Upload Failed', err?.message || 'Failed to upload resume. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const setPrimary = async (id: number) => {
    try {
      await profileAPI.setPrimaryResume(id);
      Alert.alert('✓ Updated', 'Primary resume changed');
      onRefresh();
    } catch { Alert.alert('Error', 'Failed to update'); }
  };

  const deleteResume = (id: number, name: string) => {
    Alert.alert(
      'Delete Resume',
      `Delete "${name}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive',
          onPress: async () => {
            try { await profileAPI.deleteResume(id); onRefresh(); }
            catch { Alert.alert('Error', 'Failed to delete'); }
          },
        },
      ],
    );
  };

  const formatDate = (dateStr: string) => {
    try { return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); }
    catch { return dateStr; }
  };

  const formatSize = (bytes: number) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <View style={styles.sectionCard}>
      {/* Header */}
      <View style={styles.sectionCardHeader}>
        <Text style={styles.sectionCardTitle}>My Resumes</Text>
        <TouchableOpacity
          onPress={pickAndUpload}
          style={[styles.uploadBtn, uploading && styles.uploadBtnDisabled]}
          disabled={uploading}
        >
          <Text style={styles.uploadBtnText}>
            {uploading ? '⏳ Uploading…' : '+ Upload PDF'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Info box */}
      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          📌 Upload PDF resumes. Mark one as <Text style={{ fontWeight: '700' }}>Primary</Text> — it gets auto-selected when you apply for jobs.
        </Text>
      </View>

      {/* Empty state */}
      {(!data || data.length === 0) ? (
        <View style={styles.emptyResume}>
          <Text style={styles.emptyResumeIcon}>📄</Text>
          <Text style={styles.emptyResumeTitle}>No resumes yet</Text>
          <Text style={styles.emptyResumeText}>Upload a PDF resume to apply for jobs faster</Text>
          <Button title="📎 Upload Resume" onPress={pickAndUpload} style={{ marginTop: 16, alignSelf: 'stretch' }} />
        </View>
      ) : (
        <>
          {(data || []).map((resume: any) => (
            <View key={resume.id} style={[styles.resumeItem, resume.isPrimary && styles.resumeItemPrimary]}>
              {/* Icon */}
              <View style={styles.resumeIconBox}>
                <Text style={{ fontSize: 26 }}>📄</Text>
              </View>

              {/* Info */}
              <View style={{ flex: 1 }}>
                <View style={styles.resumeNameRow}>
                  <Text style={styles.resumeName} numberOfLines={1}>{resume.name}</Text>
                  {resume.isPrimary && (
                    <View style={styles.primaryBadge}>
                      <Text style={styles.primaryBadgeText}>✓ Primary</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.resumeMeta}>
                  {resume.uploadedAt ? formatDate(resume.uploadedAt) : ''}
                  {resume.fileSize ? `  ·  ${formatSize(resume.fileSize)}` : ''}
                </Text>
                {!resume.isPrimary && (
                  <TouchableOpacity onPress={() => setPrimary(resume.id)} style={styles.setPrimaryBtn}>
                    <Text style={styles.setPrimaryText}>Set as Primary</Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* Delete */}
              <TouchableOpacity
                onPress={() => deleteResume(resume.id, resume.name)}
                style={styles.resumeDeleteBtn}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.deleteBtn}>×</Text>
              </TouchableOpacity>
            </View>
          ))}

          {/* Upload another */}
          <TouchableOpacity onPress={pickAndUpload} disabled={uploading} style={styles.uploadMoreBtn}>
            <Text style={styles.uploadMoreText}>
              {uploading ? '⏳ Uploading…' : '+ Upload another resume'}
            </Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

// ── Security Tab ──────────────────────────────────────────────
function SecurityTab() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const s = (key: string) => (val: string) => setForm(f => ({ ...f, [key]: val }));

  const submit = async () => {
    if (form.newPassword !== form.confirmPassword) { Alert.alert('Error', 'Passwords do not match'); return; }
    if (form.newPassword.length < 6) { Alert.alert('Error', 'Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await authAPI.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      Alert.alert('✓ Updated', 'Password changed successfully!');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.error || 'Failed to change password');
    } finally { setLoading(false); }
  };

  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionCardTitle}>Change Password</Text>
      <Input label="Current password" value={form.currentPassword} onChangeText={s('currentPassword')} secureTextEntry />
      <Input label="New password (min 6 chars)" value={form.newPassword} onChangeText={s('newPassword')} secureTextEntry />
      <Input label="Confirm new password" value={form.confirmPassword} onChangeText={s('confirmPassword')} secureTextEntry />
      <Button title={loading ? 'Updating…' : 'Change Password'} onPress={submit} loading={loading} style={{ marginTop: 8 }} />
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────
const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },

  heroCard: {
    backgroundColor: Colors.white, margin: Spacing[4], borderRadius: Radius.xl,
    padding: Spacing[5], borderWidth: 1, borderColor: Colors.borderLight,
    alignItems: 'center', ...Shadow.md,
  },
  avatarTouch: { position: 'relative', marginBottom: 14 },
  avatarImage: { width: 80, height: 80, borderRadius: 40, borderWidth: 3, borderColor: Colors.primaryLight },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.primaryLight, justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 30, fontWeight: '800', color: Colors.primary },
  editPhotoBadge: {
    position: 'absolute', bottom: 0, right: -2, width: 26, height: 26,
    borderRadius: 13, backgroundColor: Colors.primary,
    justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: Colors.white,
  },
  editPhotoBadgeText: { fontSize: 12 },

  heroName: { fontSize: Typography.xl, fontWeight: '800', color: Colors.gray900 },
  heroHeadline: { fontSize: Typography.sm, color: Colors.gray500, marginTop: 3, textAlign: 'center' },
  heroMeta: { fontSize: Typography.xs, color: Colors.gray400, marginTop: 4 },
  openBadge: { marginTop: 6, backgroundColor: Colors.successLight, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 99, borderWidth: 1, borderColor: '#BBF7D0' },
  openBadgeText: { fontSize: Typography.xs, color: Colors.success, fontWeight: '600' },

  strengthBox: { width: '100%', marginTop: 14, marginBottom: 12 },
  strengthLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  strengthLabel: { fontSize: Typography.xs, color: Colors.gray400 },
  strengthPct: { fontSize: Typography.xs, fontWeight: '700', color: Colors.primary },
  strengthTrack: { width: '100%', height: 6, backgroundColor: Colors.gray100, borderRadius: 99, overflow: 'hidden' },
  strengthFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 99 },

  statsRow: { flexDirection: 'row', width: '100%', marginTop: 4 },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: Typography.lg, fontWeight: '800', color: Colors.gray900 },
  statLabel: { fontSize: Typography.xs, color: Colors.gray400, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: Colors.borderLight, marginVertical: 4 },

  tabs: { paddingHorizontal: Spacing[4], paddingBottom: Spacing[2], gap: 8 },
  tab: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border },
  tabActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tabText: { fontSize: Typography.sm, color: Colors.gray600 },
  tabTextActive: { color: Colors.white, fontWeight: '600' },
  tabContent: { padding: Spacing[4], paddingBottom: 40 },

  sectionCard: { backgroundColor: Colors.white, borderRadius: Radius.xl, padding: Spacing[5], borderWidth: 1, borderColor: Colors.borderLight },
  sectionCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing[4] },
  sectionCardTitle: { fontSize: Typography.sm, fontWeight: '700', color: Colors.gray800, marginBottom: 12 },
  openToWorkRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  addBtn: { fontSize: Typography.sm, color: Colors.primary, fontWeight: '600' },
  addForm: { backgroundColor: Colors.primaryLight, borderRadius: Radius.lg, padding: Spacing[4], marginBottom: Spacing[4] },

  expItem: { flexDirection: 'row', gap: 10, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  expLogo: { width: 36, height: 36, borderRadius: 8, backgroundColor: Colors.gray100, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  expLogoText: { fontSize: Typography.sm, fontWeight: '700', color: Colors.gray600 },
  expTitle: { fontSize: Typography.sm, fontWeight: '600', color: Colors.gray900 },
  expCompany: { fontSize: Typography.xs, color: Colors.gray500, marginTop: 2 },
  expDates: { fontSize: Typography.xs, color: Colors.gray400, marginTop: 2 },
  expDesc: { fontSize: Typography.xs, color: Colors.gray600, marginTop: 4, lineHeight: 16 },
  deleteBtn: { fontSize: 22, color: Colors.gray300, paddingHorizontal: 4 },
  emptyText: { fontSize: Typography.sm, color: Colors.gray400, textAlign: 'center', paddingVertical: 16 },

  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  switchLabel: { fontSize: Typography.sm, color: Colors.gray700 },
  inputLabel: { fontSize: Typography.xs, color: Colors.gray500, fontWeight: '500', marginBottom: 4 },
  textarea: { borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.md, padding: 10, fontSize: Typography.sm, color: Colors.gray900, minHeight: 80, textAlignVertical: 'top', marginBottom: 12 },

  skillInputRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  skillInput: { flex: 1, borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.md, paddingHorizontal: 12, paddingVertical: 8, fontSize: Typography.sm, color: Colors.gray900 },
  skillAddBtn: { backgroundColor: Colors.primary, paddingHorizontal: 14, borderRadius: Radius.md, justifyContent: 'center' },
  skillAddBtnText: { color: Colors.white, fontSize: Typography.sm, fontWeight: '600' },
  profChip: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: Radius.full, borderWidth: 1, borderColor: Colors.border, marginRight: 6 },
  profChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  profChipText: { fontSize: Typography.xs, color: Colors.gray600 },
  profChipTextActive: { color: Colors.white, fontWeight: '600' },
  skillsGrid: { flexDirection: 'row', flexWrap: 'wrap' },

  // Resumes
  uploadBtn: { backgroundColor: Colors.primary, paddingHorizontal: 12, paddingVertical: 7, borderRadius: Radius.md },
  uploadBtnDisabled: { backgroundColor: Colors.gray300 },
  uploadBtnText: { color: Colors.white, fontSize: Typography.xs, fontWeight: '600' },
  infoBox: { backgroundColor: '#EFF6FF', borderRadius: Radius.md, padding: 10, marginBottom: 14 },
  infoText: { fontSize: Typography.xs, color: Colors.primary, lineHeight: 17 },
  emptyResume: { alignItems: 'center', paddingVertical: 28 },
  emptyResumeIcon: { fontSize: 44, marginBottom: 10 },
  emptyResumeTitle: { fontSize: Typography.base, fontWeight: '700', color: Colors.gray700 },
  emptyResumeText: { fontSize: Typography.xs, color: Colors.gray400, marginTop: 4, textAlign: 'center' },
  resumeItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  resumeItemPrimary: { backgroundColor: '#F0FDF4', marginHorizontal: -Spacing[5], paddingHorizontal: Spacing[5] },
  resumeIconBox: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.gray50, borderRadius: Radius.md },
  resumeNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  resumeName: { fontSize: Typography.sm, fontWeight: '600', color: Colors.gray900, flex: 1 },
  primaryBadge: { backgroundColor: Colors.successLight, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99, borderWidth: 1, borderColor: '#BBF7D0' },
  primaryBadgeText: { fontSize: 10, color: Colors.success, fontWeight: '700' },
  resumeMeta: { fontSize: Typography.xs, color: Colors.gray400, marginTop: 3 },
  setPrimaryBtn: { marginTop: 5 },
  setPrimaryText: { fontSize: Typography.xs, color: Colors.primary, fontWeight: '600' },
  resumeDeleteBtn: { padding: 4 },
  uploadMoreBtn: { marginTop: 14, alignItems: 'center', paddingVertical: 10, borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.md, borderStyle: 'dashed' },
  uploadMoreText: { fontSize: Typography.sm, color: Colors.primary, fontWeight: '600' },

  logoutBtn: { backgroundColor: Colors.dangerLight, paddingHorizontal: 10, paddingVertical: 5, borderRadius: Radius.md },
  logoutBtnText: { fontSize: Typography.xs, color: Colors.danger, fontWeight: '600' },
});