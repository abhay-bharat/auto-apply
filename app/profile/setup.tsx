// ============================================
// AutoApply — Profile Setup Wizard
// Multi-step onboarding flow
// ============================================

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  Dimensions,
  TouchableOpacity,
  Alert,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { useApp } from '../../context/AppContext';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Chip } from '../../components/ui/Chip';
import { Card } from '../../components/ui/Card';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import { ROLE_SUGGESTIONS, EXPERIENCE_LEVELS, JOB_TYPES } from '../../constants/mockCompanies';
import { UserProfile } from '../../types';

const { width } = Dimensions.get('window');
const TOTAL_STEPS = 5;

export default function ProfileSetup() {
  const { dispatch } = useApp();
  const scrollViewRef = useRef<ScrollView>(null);
  const progressAnim = useRef(new Animated.Value(0)).current;

  const [currentStep, setCurrentStep] = useState(0);

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [linkedInText, setLinkedInText] = useState('');
  const [resumeUri, setResumeUri] = useState('');
  const [resumeName, setResumeName] = useState('');
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [experienceLevel, setExperienceLevel] = useState<string>('mid');
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');
  const [jobTypes, setJobTypes] = useState<string[]>(['remote']);
  const [roleSearch, setRoleSearch] = useState('');

  const animateToStep = (step: number) => {
    setCurrentStep(step);
    Animated.spring(progressAnim, {
      toValue: step / (TOTAL_STEPS - 1),
      friction: 8,
      useNativeDriver: false,
    }).start();
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  };

  const nextStep = () => {
    if (currentStep < TOTAL_STEPS - 1) {
      animateToStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      animateToStep(currentStep - 1);
    }
  };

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

  const filteredRoles = roleSearch
    ? ROLE_SUGGESTIONS.filter(r => r.toLowerCase().includes(roleSearch.toLowerCase()))
    : ROLE_SUGGESTIONS;

  const handleComplete = () => {
    if (!name.trim() || !email.trim()) {
      Alert.alert('Missing Info', 'Please enter at least your name and email.');
      return;
    }

    const profile: UserProfile = {
      id: `user_${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      location: location.trim(),
      linkedInProfileText: linkedInText.trim(),
      resumeUri,
      resumeName,
      desiredRoles: selectedRoles,
      experienceLevel: experienceLevel as any,
      salaryRange: {
        min: parseInt(salaryMin) || 0,
        max: parseInt(salaryMax) || 0,
      },
      jobType: jobTypes as any[],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    dispatch({ type: 'SET_PROFILE', payload: profile });
    dispatch({ type: 'SET_ONBOARDED' });
    router.replace('/(tabs)');
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0: return true; // Welcome
      case 1: return name.trim().length > 0 && email.trim().length > 0;
      case 2: return true; // LinkedIn & resume are optional
      case 3: return selectedRoles.length > 0;
      case 4: return true; // Confirmation
      default: return false;
    }
  };

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Progress Bar */}
      {currentStep > 0 && (
        <View style={styles.progressContainer}>
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, { width: progressWidth }]}>
              <LinearGradient
                colors={[Colors.gradientStart, Colors.gradientEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>
          </View>
          <Text style={styles.stepIndicator}>
            {currentStep}/{TOTAL_STEPS - 1}
          </Text>
        </View>
      )}

      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Step 0: Welcome */}
        {currentStep === 0 && (
          <View style={styles.stepContainer}>
            <View style={styles.welcomeHeader}>
              <LinearGradient
                colors={[Colors.gradientStart, Colors.gradientEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.welcomeIcon}
              >
                <Text style={{ fontSize: 48 }}>⚡</Text>
              </LinearGradient>
              <Text style={styles.welcomeTitle}>Welcome to{'\n'}AutoApply</Text>
              <Text style={styles.welcomeSubtitle}>
                Set up your profile once, and we'll automatically find and apply to jobs at your dream companies.
              </Text>
            </View>

            <View style={styles.featureList}>
              {[
                { icon: 'person-circle-outline', text: 'Create your professional profile' },
                { icon: 'business-outline', text: 'Track companies you want to work at' },
                { icon: 'rocket-outline', text: 'Auto-apply with review before submit' },
                { icon: 'time-outline', text: 'Track all your applications' },
              ].map((feature, i) => (
                <View key={i} style={styles.featureItem}>
                  <View style={styles.featureIconContainer}>
                    <Ionicons name={feature.icon as any} size={24} color={Colors.primary} />
                  </View>
                  <Text style={styles.featureText}>{feature.text}</Text>
                </View>
              ))}
            </View>

            <Button
              title="Let's Get Started"
              onPress={nextStep}
              size="lg"
              fullWidth
            />
          </View>
        )}

        {/* Step 1: Basic Info */}
        {currentStep === 1 && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Basic Information</Text>
            <Text style={styles.stepSubtitle}>Tell us about yourself</Text>

            <Input
              label="Full Name"
              placeholder="John Doe"
              value={name}
              onChangeText={setName}
            />
            <Input
              label="Email"
              placeholder="john@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <Input
              label="Phone"
              placeholder="+91 98765 43210"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
            <Input
              label="Location"
              placeholder="Bangalore, India"
              value={location}
              onChangeText={setLocation}
            />
          </View>
        )}

        {/* Step 2: LinkedIn & Resume */}
        {currentStep === 2 && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>LinkedIn & Resume</Text>
            <Text style={styles.stepSubtitle}>
              Paste your LinkedIn profile and upload your resume
            </Text>

            <Input
              label="LinkedIn Profile (paste raw text)"
              placeholder="Copy your entire LinkedIn profile page and paste it here... Include your headline, experience, education, skills, etc."
              value={linkedInText}
              onChangeText={setLinkedInText}
              multiline
              style={{ minHeight: 200 }}
            />

            <Text style={styles.sectionLabel}>Resume</Text>
            <TouchableOpacity
              style={styles.uploadArea}
              onPress={pickResume}
              activeOpacity={0.7}
            >
              {resumeUri ? (
                <View style={styles.uploadedFile}>
                  <Ionicons name="document-text" size={32} color={Colors.success} />
                  <Text style={styles.uploadedFileName}>{resumeName}</Text>
                  <Text style={styles.uploadedFileAction}>Tap to change</Text>
                </View>
              ) : (
                <View style={styles.uploadPlaceholder}>
                  <Ionicons name="cloud-upload-outline" size={40} color={Colors.primary} />
                  <Text style={styles.uploadText}>Upload Resume</Text>
                  <Text style={styles.uploadSubtext}>PDF, DOC, DOCX</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Step 3: Job Preferences */}
        {currentStep === 3 && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Job Preferences</Text>
            <Text style={styles.stepSubtitle}>
              What roles are you looking for?
            </Text>

            {/* Selected roles */}
            {selectedRoles.length > 0 && (
              <View style={styles.selectedSection}>
                <Text style={styles.sectionLabel}>Selected Roles ({selectedRoles.length})</Text>
                <View style={styles.chipContainer}>
                  {selectedRoles.map(role => (
                    <Chip
                      key={role}
                      label={role}
                      selected
                      onRemove={() => toggleRole(role)}
                    />
                  ))}
                </View>
              </View>
            )}

            {/* Role search */}
            <Input
              label="Search roles"
              placeholder="Search..."
              value={roleSearch}
              onChangeText={setRoleSearch}
            />

            <View style={styles.chipContainer}>
              {filteredRoles
                .filter(r => !selectedRoles.includes(r))
                .map(role => (
                  <Chip
                    key={role}
                    label={role}
                    onPress={() => toggleRole(role)}
                  />
                ))}
            </View>

            {/* Experience Level */}
            <Text style={[styles.sectionLabel, { marginTop: Spacing['2xl'] }]}>
              Experience Level
            </Text>
            <View style={styles.optionList}>
              {EXPERIENCE_LEVELS.map(level => (
                <TouchableOpacity
                  key={level.value}
                  style={[
                    styles.optionItem,
                    experienceLevel === level.value && styles.optionItemSelected,
                  ]}
                  onPress={() => setExperienceLevel(level.value)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      experienceLevel === level.value && styles.optionTextSelected,
                    ]}
                  >
                    {level.label}
                  </Text>
                  {experienceLevel === level.value && (
                    <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </View>

            {/* Job Type */}
            <Text style={[styles.sectionLabel, { marginTop: Spacing['2xl'] }]}>
              Job Type
            </Text>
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

            {/* Salary Range */}
            <Text style={[styles.sectionLabel, { marginTop: Spacing['2xl'] }]}>
              Expected Salary (Annual, in LPA or $K)
            </Text>
            <View style={styles.salaryRow}>
              <Input
                placeholder="Min"
                value={salaryMin}
                onChangeText={setSalaryMin}
                keyboardType="numeric"
                containerStyle={{ flex: 1, marginRight: Spacing.sm }}
              />
              <Text style={styles.salaryDash}>—</Text>
              <Input
                placeholder="Max"
                value={salaryMax}
                onChangeText={setSalaryMax}
                keyboardType="numeric"
                containerStyle={{ flex: 1, marginLeft: Spacing.sm }}
              />
            </View>
          </View>
        )}

        {/* Step 4: Confirmation */}
        {currentStep === 4 && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>All Set! 🎉</Text>
            <Text style={styles.stepSubtitle}>
              Review your profile before we start finding jobs
            </Text>

            <Card style={styles.reviewCard}>
              <View style={styles.reviewRow}>
                <Text style={styles.reviewLabel}>Name</Text>
                <Text style={styles.reviewValue}>{name || 'Not set'}</Text>
              </View>
              <View style={styles.reviewRow}>
                <Text style={styles.reviewLabel}>Email</Text>
                <Text style={styles.reviewValue}>{email || 'Not set'}</Text>
              </View>
              <View style={styles.reviewRow}>
                <Text style={styles.reviewLabel}>Phone</Text>
                <Text style={styles.reviewValue}>{phone || 'Not set'}</Text>
              </View>
              <View style={styles.reviewRow}>
                <Text style={styles.reviewLabel}>Location</Text>
                <Text style={styles.reviewValue}>{location || 'Not set'}</Text>
              </View>
              <View style={styles.reviewRow}>
                <Text style={styles.reviewLabel}>LinkedIn</Text>
                <Text style={styles.reviewValue}>
                  {linkedInText ? `${linkedInText.substring(0, 50)}...` : 'Not provided'}
                </Text>
              </View>
              <View style={styles.reviewRow}>
                <Text style={styles.reviewLabel}>Resume</Text>
                <Text style={styles.reviewValue}>{resumeName || 'Not uploaded'}</Text>
              </View>
              <View style={styles.reviewRow}>
                <Text style={styles.reviewLabel}>Roles</Text>
                <Text style={styles.reviewValue}>
                  {selectedRoles.length > 0 ? selectedRoles.join(', ') : 'None selected'}
                </Text>
              </View>
              <View style={styles.reviewRow}>
                <Text style={styles.reviewLabel}>Experience</Text>
                <Text style={styles.reviewValue}>
                  {EXPERIENCE_LEVELS.find(l => l.value === experienceLevel)?.label}
                </Text>
              </View>
              <View style={[styles.reviewRow, { borderBottomWidth: 0 }]}>
                <Text style={styles.reviewLabel}>Job Type</Text>
                <Text style={styles.reviewValue}>{jobTypes.join(', ')}</Text>
              </View>
            </Card>

            <Button
              title="Start Applying ⚡"
              onPress={handleComplete}
              size="lg"
              fullWidth
              style={{ marginTop: Spacing['2xl'] }}
            />
          </View>
        )}
      </ScrollView>

      {/* Bottom Navigation */}
      {currentStep > 0 && currentStep < TOTAL_STEPS - 1 && (
        <View style={styles.bottomNav}>
          <TouchableOpacity onPress={prevStep} style={styles.backButton}>
            <Ionicons name="arrow-back" size={20} color={Colors.textSecondary} />
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>

          <Button
            title="Continue"
            onPress={nextStep}
            disabled={!canProceed()}
            icon={<Ionicons name="arrow-forward" size={18} color={Colors.textPrimary} />}
          />
        </View>
      )}

      {currentStep === TOTAL_STEPS - 1 && (
        <View style={styles.bottomNav}>
          <TouchableOpacity onPress={prevStep} style={styles.backButton}>
            <Ionicons name="arrow-back" size={20} color={Colors.textSecondary} />
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
          <View />
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing['2xl'],
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: Spacing.lg,
    gap: Spacing.md,
  },
  progressTrack: {
    flex: 1,
    height: 4,
    backgroundColor: Colors.surfaceLight,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
    overflow: 'hidden',
  },
  stepIndicator: {
    color: Colors.textMuted,
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing['2xl'],
    paddingBottom: 120,
  },
  stepContainer: {
    paddingTop: Spacing.lg,
  },
  // Welcome
  welcomeHeader: {
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 80 : 60,
    paddingBottom: Spacing['4xl'],
  },
  welcomeIcon: {
    width: 90,
    height: 90,
    borderRadius: 45,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing['3xl'],
    ...Shadows.glow,
  },
  welcomeTitle: {
    fontSize: Typography.sizes['4xl'],
    fontWeight: Typography.weights.bold,
    color: Colors.textPrimary,
    textAlign: 'center',
    lineHeight: 44,
    marginBottom: Spacing.lg,
  },
  welcomeSubtitle: {
    fontSize: Typography.sizes.lg,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 26,
    paddingHorizontal: Spacing.lg,
  },
  featureList: {
    marginBottom: Spacing['4xl'],
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  featureIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.lg,
  },
  featureText: {
    fontSize: Typography.sizes.md,
    color: Colors.textPrimary,
    fontWeight: Typography.weights.medium,
    flex: 1,
  },
  // Steps
  stepTitle: {
    fontSize: Typography.sizes['3xl'],
    fontWeight: Typography.weights.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  stepSubtitle: {
    fontSize: Typography.sizes.md,
    color: Colors.textSecondary,
    marginBottom: Spacing['3xl'],
    lineHeight: 22,
  },
  sectionLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
    marginBottom: Spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  // Upload
  uploadArea: {
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    borderRadius: BorderRadius.lg,
    padding: Spacing['3xl'],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing['2xl'],
  },
  uploadPlaceholder: {
    alignItems: 'center',
  },
  uploadText: {
    color: Colors.primary,
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
    marginTop: Spacing.md,
  },
  uploadSubtext: {
    color: Colors.textMuted,
    fontSize: Typography.sizes.sm,
    marginTop: Spacing.xs,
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
  uploadedFileAction: {
    color: Colors.textMuted,
    fontSize: Typography.sizes.sm,
    marginTop: Spacing.xs,
  },
  // Chips
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  selectedSection: {
    marginBottom: Spacing['2xl'],
  },
  // Options
  optionList: {
    gap: Spacing.sm,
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
  },
  optionItemSelected: {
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
  // Salary
  salaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  salaryDash: {
    color: Colors.textMuted,
    fontSize: Typography.sizes.xl,
    marginBottom: Spacing.lg,
  },
  // Review
  reviewCard: {
    padding: 0,
    overflow: 'hidden',
  },
  reviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  reviewLabel: {
    color: Colors.textMuted,
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
    flex: 0.35,
  },
  reviewValue: {
    color: Colors.textPrimary,
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
    flex: 0.65,
    textAlign: 'right',
  },
  // Bottom Nav
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing['2xl'],
    paddingVertical: Spacing.lg,
    paddingBottom: Platform.OS === 'ios' ? Spacing['4xl'] : Spacing.lg,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  backText: {
    color: Colors.textSecondary,
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.medium,
  },
});
