// ============================================
// AutoApply — Application Review Screen
// Cancel / Submit with JD summary
// ============================================

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../../context/AppContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge, MatchScoreBadge } from '../../components/ui/Chip';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';

export default function ReviewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useApp();

  const application = state.pendingApplications.find(a => a.id === id);

  if (!application) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Ionicons name="document-text-outline" size={64} color={Colors.textMuted} />
        <Text style={styles.notFoundTitle}>Application Not Found</Text>
        <Text style={styles.notFoundSubtitle}>This application may have been already processed.</Text>
        <Button
          title="Go Back"
          onPress={() => router.back()}
          variant="secondary"
          style={{ marginTop: Spacing['2xl'] }}
        />
      </View>
    );
  }

  const handleSubmit = () => {
    Alert.alert(
      'Submit Application',
      `Submit your application for ${application.roleTitle} at ${application.companyName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Submit ✓',
          onPress: () => {
            dispatch({ type: 'SUBMIT_APPLICATION', payload: application.id });
            router.back();
          },
        },
      ]
    );
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancel Application',
      `Skip this application for ${application.roleTitle} at ${application.companyName}?`,
      [
        { text: 'Keep', style: 'cancel' },
        {
          text: 'Skip',
          style: 'destructive',
          onPress: () => {
            dispatch({ type: 'SKIP_APPLICATION', payload: application.id });
            router.back();
          },
        },
      ]
    );
  };

  const getMatchColor = (score: number) => {
    if (score >= 85) return Colors.success;
    if (score >= 70) return Colors.warning;
    return Colors.danger;
  };

  return (
    <View style={styles.container}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
          <Ionicons name="close" size={24} color={Colors.textSecondary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Review Application</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Company & Role Header */}
        <View style={styles.roleHeader}>
          <LinearGradient
            colors={[Colors.gradientStart, Colors.gradientEnd]}
            style={styles.companyLogo}
          >
            <Text style={styles.companyInitial}>{application.companyInitial}</Text>
          </LinearGradient>
          <Text style={styles.roleTitle}>{application.roleTitle}</Text>
          <Text style={styles.companyName}>{application.companyName}</Text>

          <View style={styles.tagsRow}>
            <Badge label={application.location} variant="info" />
            <Badge label={application.jobType} variant="primary" />
            {application.salaryRange && (
              <Badge label={application.salaryRange} variant="success" />
            )}
          </View>
        </View>

        {/* Match Score */}
        <Card style={styles.matchCard}>
          <View style={styles.matchHeader}>
            <Text style={styles.matchTitle}>Match Score</Text>
            <Text style={[styles.matchValue, { color: getMatchColor(application.matchScore) }]}>
              {application.matchScore}%
            </Text>
          </View>
          <View style={styles.matchBar}>
            <View
              style={[
                styles.matchBarFill,
                {
                  width: `${application.matchScore}%`,
                  backgroundColor: getMatchColor(application.matchScore),
                },
              ]}
            />
          </View>
          <Text style={styles.matchDescription}>
            {application.matchScore >= 85
              ? 'Excellent match! Your profile strongly aligns with this role.'
              : application.matchScore >= 70
                ? 'Good match. Your experience covers most requirements.'
                : 'Moderate match. Some skills may need development.'}
          </Text>
        </Card>

        {/* Job Description Summary */}
        <Card style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="document-text" size={20} color={Colors.primary} />
            <Text style={styles.sectionTitle}>Job Summary</Text>
          </View>
          <Text style={styles.descriptionText}>{application.jobDescription}</Text>

          <View style={styles.keyPoints}>
            <Text style={styles.keyPointsTitle}>Key Requirements</Text>
            {application.jobSummary.map((point, i) => (
              <View key={i} style={styles.summaryPoint}>
                <LinearGradient
                  colors={[Colors.gradientStart, Colors.gradientEnd]}
                  style={styles.bulletGradient}
                />
                <Text style={styles.summaryText}>{point}</Text>
              </View>
            ))}
          </View>
        </Card>

        {/* Pre-filled Application Data */}
        <Card style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="person" size={20} color={Colors.secondary} />
            <Text style={styles.sectionTitle}>Application Preview</Text>
          </View>
          <Text style={styles.previewNote}>
            The following information will be submitted:
          </Text>

          {Object.entries(application.preFilledData).map(([key, value]) => (
            <View key={key} style={styles.fieldRow}>
              <Text style={styles.fieldLabel}>{key}</Text>
              <Text style={styles.fieldValue}>{value}</Text>
            </View>
          ))}
        </Card>

        {/* Job URL */}
        <Card style={styles.urlCard}>
          <View style={styles.urlRow}>
            <Ionicons name="link" size={16} color={Colors.secondary} />
            <Text style={styles.urlText} numberOfLines={2}>{application.jobUrl}</Text>
          </View>
        </Card>

        {/* Spacer for bottom buttons */}
        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Action Buttons  — Fixed Bottom */}
      <View style={styles.actionBar}>
        <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
          <LinearGradient
            colors={[Colors.dangerMuted, 'rgba(255, 82, 82, 0.25)']}
            style={styles.actionButtonGradient}
          >
            <Ionicons name="close-circle" size={24} color={Colors.danger} />
            <Text style={styles.cancelText}>Cancel</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <LinearGradient
            colors={[Colors.gradientStart, Colors.gradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.actionButtonGradient, Shadows.lg]}
          >
            <Ionicons name="checkmark-circle" size={24} color={Colors.textPrimary} />
            <Text style={styles.submitText}>Submit</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing['3xl'],
  },
  notFoundTitle: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.semibold,
    color: Colors.textPrimary,
    marginTop: Spacing.xl,
  },
  notFoundSubtitle: {
    fontSize: Typography.sizes.md,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
    textAlign: 'center',
  },
  // Header Bar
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
  // Scroll
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing['2xl'],
    paddingTop: Spacing['2xl'],
  },
  // Role Header
  roleHeader: {
    alignItems: 'center',
    marginBottom: Spacing['2xl'],
  },
  companyLogo: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    ...Shadows.glow,
  },
  companyInitial: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.bold,
    color: Colors.textPrimary,
  },
  roleTitle: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.bold,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  companyName: {
    fontSize: Typography.sizes.lg,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
    justifyContent: 'center',
  },
  // Match
  matchCard: {
    marginBottom: Spacing.lg,
  },
  matchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  matchTitle: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
    color: Colors.textPrimary,
  },
  matchValue: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.bold,
  },
  matchBar: {
    height: 6,
    backgroundColor: Colors.surfaceLight,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  matchBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  matchDescription: {
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  // Section
  sectionCard: {
    marginBottom: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semibold,
    color: Colors.textPrimary,
  },
  descriptionText: {
    fontSize: Typography.sizes.md,
    color: Colors.textSecondary,
    lineHeight: 24,
    marginBottom: Spacing.xl,
  },
  keyPoints: {
    backgroundColor: Colors.surfaceLight,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
  },
  keyPointsTitle: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  summaryPoint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  bulletGradient: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 7,
    marginRight: Spacing.md,
  },
  summaryText: {
    flex: 1,
    fontSize: Typography.sizes.md,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  // Preview
  previewNote: {
    fontSize: Typography.sizes.sm,
    color: Colors.textMuted,
    marginBottom: Spacing.lg,
  },
  fieldRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  fieldLabel: {
    fontSize: Typography.sizes.sm,
    color: Colors.textMuted,
    fontWeight: Typography.weights.medium,
    textTransform: 'capitalize',
    flex: 0.35,
  },
  fieldValue: {
    fontSize: Typography.sizes.sm,
    color: Colors.textPrimary,
    fontWeight: Typography.weights.medium,
    flex: 0.65,
    textAlign: 'right',
  },
  // URL
  urlCard: {
    marginBottom: Spacing.lg,
  },
  urlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  urlText: {
    flex: 1,
    fontSize: Typography.sizes.sm,
    color: Colors.secondary,
  },
  // Action Bar
  actionBar: {
    flexDirection: 'row',
    paddingHorizontal: Spacing['2xl'],
    paddingTop: Spacing.lg,
    paddingBottom: Platform.OS === 'ios' ? Spacing['4xl'] : Spacing['2xl'],
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  cancelButton: {
    flex: 1,
  },
  submitButton: {
    flex: 1.5,
  },
  actionButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.lg,
    gap: Spacing.sm,
  },
  cancelText: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semibold,
    color: Colors.danger,
  },
  submitText: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semibold,
    color: Colors.textPrimary,
  },
});
