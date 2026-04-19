// ============================================
// AutoApply — Profile Edit Screen
// ============================================

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { useApp } from '../../context/AppContext';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Chip } from '../../components/ui/Chip';
import { Card } from '../../components/ui/Card';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/theme';
import { ROLE_SUGGESTIONS, EXPERIENCE_LEVELS, JOB_TYPES } from '../../constants/mockCompanies';

export default function ProfileEdit() {
  const { state, dispatch } = useApp();
  const profile = state.profile;

  const [name, setName] = useState(profile?.name || '');
  const [email, setEmail] = useState(profile?.email || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [location, setLocation] = useState(profile?.location || '');
  const [linkedInText, setLinkedInText] = useState(profile?.linkedInProfileText || '');
  const [resumeUri, setResumeUri] = useState(profile?.resumeUri || '');
  const [resumeName, setResumeName] = useState(profile?.resumeName || '');
  const [selectedRoles, setSelectedRoles] = useState<string[]>(profile?.desiredRoles || []);
  const [experienceLevel, setExperienceLevel] = useState<'entry' | 'mid' | 'senior' | 'lead' | 'executive'>(profile?.experienceLevel || 'mid');
  const [jobTypes, setJobTypes] = useState<string[]>(profile?.jobType || ['remote']);

  const pickResume = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        copyToCacheDirectory: true,
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        setResumeUri(result.assets[0].uri);
        setResumeName(result.assets[0].name);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick document');
    }
  };

  const toggleRole = (role: string) => {
    setSelectedRoles(prev =>
      prev.includes(role) ? prev.filter(r => r !== role) : [...prev, role]
    );
  };

  const toggleJobType = (type: string) => {
    setJobTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const handleSave = () => {
    if (!name.trim() || !email.trim()) {
      Alert.alert('Error', 'Name and email are required');
      return;
    }

    dispatch({
      type: 'UPDATE_PROFILE',
      payload: {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        location: location.trim(),
        linkedInProfileText: linkedInText.trim(),
        resumeUri,
        resumeName,
        desiredRoles: selectedRoles,
        experienceLevel: experienceLevel as any,
        jobType: jobTypes as any[],
      },
    });

    router.back();
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
          <Ionicons name="close" size={24} color={Colors.textSecondary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <TouchableOpacity onPress={handleSave}>
          <Text style={styles.saveText}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Basic Info */}
        <Text style={styles.sectionTitle}>Basic Information</Text>
        <Input label="Full Name" value={name} onChangeText={setName} />
        <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        <Input label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <Input label="Location" value={location} onChangeText={setLocation} />

        {/* LinkedIn */}
        <Text style={styles.sectionTitle}>LinkedIn Profile</Text>
        <Input
          label="Paste your LinkedIn profile text"
          value={linkedInText}
          onChangeText={setLinkedInText}
          multiline
          style={{ minHeight: 150 }}
        />

        {/* Resume */}
        <Text style={styles.sectionTitle}>Resume</Text>
        <TouchableOpacity style={styles.uploadArea} onPress={pickResume}>
          {resumeUri ? (
            <View style={styles.uploadedFile}>
              <Ionicons name="document-text" size={28} color={Colors.success} />
              <Text style={styles.uploadedFileName}>{resumeName}</Text>
              <Text style={styles.uploadAction}>Tap to change</Text>
            </View>
          ) : (
            <View style={styles.uploadPlaceholder}>
              <Ionicons name="cloud-upload-outline" size={32} color={Colors.primary} />
              <Text style={styles.uploadText}>Upload Resume</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Roles */}
        <Text style={styles.sectionTitle}>Desired Roles</Text>
        <View style={styles.chipContainer}>
          {ROLE_SUGGESTIONS.map(role => (
            <Chip
              key={role}
              label={role}
              selected={selectedRoles.includes(role)}
              onPress={() => toggleRole(role)}
              size="sm"
            />
          ))}
        </View>

        {/* Experience */}
        <Text style={styles.sectionTitle}>Experience Level</Text>
        {EXPERIENCE_LEVELS.map(level => (
          <TouchableOpacity
            key={level.value}
            style={[styles.optionItem, experienceLevel === level.value && styles.optionSelected]}
            onPress={() => setExperienceLevel(level.value as typeof experienceLevel)}
          >
            <Text style={[styles.optionText, experienceLevel === level.value && styles.optionTextSelected]}>
              {level.label}
            </Text>
            {experienceLevel === level.value && (
              <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
            )}
          </TouchableOpacity>
        ))}

        {/* Job Type */}
        <Text style={[styles.sectionTitle, { marginTop: Spacing['2xl'] }]}>Job Type</Text>
        <View style={styles.chipContainer}>
          {JOB_TYPES.map(type => (
            <Chip
              key={type.value}
              label={type.label}
              selected={jobTypes.includes(type.value)}
              onPress={() => toggleJobType(type.value)}
            />
          ))}
        </View>

        {/* Save Button */}
        <Button
          title="Save Changes"
          onPress={handleSave}
          fullWidth
          size="lg"
          style={{ marginTop: Spacing['3xl'], marginBottom: Spacing['4xl'] }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing['2xl'],
    paddingTop: Platform.OS === 'ios' ? 56 : 36,
    paddingBottom: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semibold,
    color: Colors.textPrimary,
  },
  saveText: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
    color: Colors.primary,
  },
  content: {
    paddingHorizontal: Spacing['2xl'],
    paddingTop: Spacing['2xl'],
    paddingBottom: 100,
  },
  sectionTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
    marginTop: Spacing.lg,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  uploadArea: {
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    borderRadius: BorderRadius.lg,
    padding: Spacing['2xl'],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  uploadPlaceholder: {
    alignItems: 'center',
  },
  uploadText: {
    color: Colors.primary,
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
    marginTop: Spacing.sm,
  },
  uploadedFile: {
    alignItems: 'center',
  },
  uploadedFileName: {
    color: Colors.success,
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.medium,
    marginTop: Spacing.sm,
  },
  uploadAction: {
    color: Colors.textMuted,
    fontSize: Typography.sizes.sm,
    marginTop: 2,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.sm,
  },
  optionSelected: {
    backgroundColor: Colors.primaryMuted,
    borderColor: Colors.primary,
  },
  optionText: {
    color: Colors.textSecondary,
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.medium,
  },
  optionTextSelected: {
    color: Colors.primary,
  },
});
