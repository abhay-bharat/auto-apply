// ============================================
// AutoApply — Pending Applications Tab
// ============================================

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../../context/AppContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge, MatchScoreBadge } from '../../components/ui/Chip';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/theme';

export default function ApplicationsScreen() {
  const { state, dispatch, triggerManualScan } = useApp();
  const [scanning, setScanning] = useState(false);

  const pendingApps = state.pendingApplications.filter(a => a.status === 'pending');

  const handleScan = async () => {
    setScanning(true);
    await triggerManualScan();
    setTimeout(() => setScanning(false), 1000);
  };

  const getTimeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Pending Reviews</Text>
            <Text style={styles.subtitle}>
              {pendingApps.length} application{pendingApps.length !== 1 ? 's' : ''} ready
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.scanButton, scanning && { opacity: 0.5 }]}
            onPress={handleScan}
            disabled={scanning || state.companies.length === 0}
          >
            <Ionicons name="scan" size={20} color={Colors.secondary} />
            <Text style={styles.scanText}>{scanning ? 'Scanning...' : 'Scan'}</Text>
          </TouchableOpacity>
        </View>

        {/* Automation Toggle */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => dispatch({ type: 'TOGGLE_AUTOMATION' })}
        >
          <Card style={[styles.toggleCard, state.automationActive ? styles.toggleCardActive : undefined]}>
            <View style={styles.toggleRow}>
              <View style={styles.toggleLeft}>
                <View style={[styles.dot, state.automationActive && styles.dotActive]} />
                <Text style={styles.toggleText}>
                  Auto-Scan {state.automationActive ? 'ON' : 'OFF'}
                </Text>
              </View>
              <Text style={styles.toggleFreq}>Every 2 hours</Text>
            </View>
          </Card>
        </TouchableOpacity>

        {/* Pending Applications List */}
        {pendingApps.length > 0 ? (
          pendingApps.map((app) => (
            <TouchableOpacity
              key={app.id}
              onPress={() => router.push(`/review/${app.id}`)}
              activeOpacity={0.7}
            >
              <Card style={styles.appCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.companyBadge}>
                    <Text style={styles.companyInitial}>{app.companyInitial}</Text>
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={styles.roleTitle}>{app.roleTitle}</Text>
                    <Text style={styles.companyName}>{app.companyName}</Text>
                  </View>
                  <MatchScoreBadge score={app.matchScore} />
                </View>

                <View style={styles.detailsRow}>
                  <View style={styles.detailItem}>
                    <Ionicons name="location-outline" size={14} color={Colors.textMuted} />
                    <Text style={styles.detailText}>{app.location}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Ionicons name="briefcase-outline" size={14} color={Colors.textMuted} />
                    <Text style={styles.detailText}>{app.jobType}</Text>
                  </View>
                  {app.salaryRange && (
                    <View style={styles.detailItem}>
                      <Ionicons name="cash-outline" size={14} color={Colors.textMuted} />
                      <Text style={styles.detailText}>{app.salaryRange}</Text>
                    </View>
                  )}
                </View>

                {/* JD Summary Preview */}
                <View style={styles.summaryPreview}>
                  {app.jobSummary.slice(0, 2).map((point, i) => (
                    <View key={i} style={styles.summaryPoint}>
                      <View style={styles.bulletDot} />
                      <Text style={styles.summaryText} numberOfLines={1}>{point}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.cardFooter}>
                  <Text style={styles.timeText}>{getTimeAgo(app.foundAt)}</Text>
                  <View style={styles.reviewCta}>
                    <Text style={styles.reviewCtaText}>Review</Text>
                    <Ionicons name="arrow-forward" size={16} color={Colors.primary} />
                  </View>
                </View>
              </Card>
            </TouchableOpacity>
          ))
        ) : (
          <Card style={styles.emptyCard}>
            <View style={styles.emptyIconContainer}>
              <Ionicons name="document-text-outline" size={48} color={Colors.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>No Pending Applications</Text>
            <Text style={styles.emptySubtitle}>
              {state.companies.length === 0
                ? 'Add companies to start receiving job matches'
                : state.automationActive
                  ? 'The scanner will find new jobs every 2 hours'
                  : 'Turn on auto-scan or tap "Scan" to find jobs'}
            </Text>
            {state.companies.length > 0 && (
              <Button
                title="Scan Now"
                onPress={handleScan}
                variant="secondary"
                size="sm"
                loading={scanning}
                style={{ marginTop: Spacing.lg }}
              />
            )}
          </Card>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing['2xl'],
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing['2xl'],
  },
  title: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.bold,
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.secondaryMuted,
    borderRadius: BorderRadius.full,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    gap: 6,
  },
  scanText: {
    color: Colors.secondary,
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.semibold,
  },
  // Toggle
  toggleCard: {
    marginBottom: Spacing['2xl'],
    borderColor: Colors.border,
  },
  toggleCardActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryMuted,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.textMuted,
  },
  dotActive: {
    backgroundColor: Colors.success,
  },
  toggleText: {
    color: Colors.textPrimary,
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
  },
  toggleFreq: {
    color: Colors.textMuted,
    fontSize: Typography.sizes.sm,
  },
  // App Card
  appCard: {
    marginBottom: Spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  companyBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  companyInitial: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    color: Colors.primary,
  },
  cardInfo: {
    flex: 1,
  },
  roleTitle: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
    color: Colors.textPrimary,
  },
  companyName: {
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  detailsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.lg,
    marginBottom: Spacing.md,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    fontSize: Typography.sizes.sm,
    color: Colors.textMuted,
    textTransform: 'capitalize',
  },
  // Summary
  summaryPreview: {
    backgroundColor: Colors.surfaceLight,
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  summaryPoint: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  bulletDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.primary,
    marginRight: Spacing.sm,
  },
  summaryText: {
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
    flex: 1,
  },
  // Footer
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  timeText: {
    fontSize: Typography.sizes.xs,
    color: Colors.textMuted,
  },
  reviewCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  reviewCtaText: {
    fontSize: Typography.sizes.sm,
    color: Colors.primary,
    fontWeight: Typography.weights.semibold,
  },
  // Empty
  emptyCard: {
    alignItems: 'center',
    paddingVertical: Spacing['4xl'],
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semibold,
    color: Colors.textPrimary,
  },
  emptySubtitle: {
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: Spacing.lg,
  },
});
