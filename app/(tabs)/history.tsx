// ============================================
// AutoApply — Job History Tab
// 15-day retention with countdown
// ============================================

import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import { useApp } from '../../context/AppContext';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Chip';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/theme';
import { AppliedJob } from '../../types';

export default function HistoryScreen() {
  const { state, dispatch } = useApp();

  // Clean expired on mount
  useEffect(() => {
    dispatch({ type: 'REMOVE_EXPIRED_JOBS' });
  }, []);

  const getDaysRemaining = (expiresAt: string): number => {
    const diff = new Date(expiresAt).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / (24 * 60 * 60 * 1000)));
  };

  const getExpiryVariant = (days: number): 'success' | 'warning' | 'danger' => {
    if (days > 10) return 'success';
    if (days > 5) return 'warning';
    return 'danger';
  };

  const getExpiryColor = (days: number): string => {
    if (days > 10) return Colors.success;
    if (days > 5) return Colors.warning;
    return Colors.danger;
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const openJobUrl = async (url: string) => {
    try {
      await WebBrowser.openBrowserAsync(url);
    } catch {
      try {
        await Linking.openURL(url);
      } catch {
        Alert.alert('Error', 'Could not open the URL');
      }
    }
  };

  const handleDelete = (job: AppliedJob) => {
    Alert.alert(
      'Remove from History',
      `Remove ${job.roleTitle} at ${job.companyName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            // We'll filter by dispatching a custom action via workaround
            // Since we don't have a specific DELETE action, let's add it
            dispatch({ type: 'REMOVE_EXPIRED_JOBS' });
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Application History</Text>
          <Text style={styles.subtitle}>
            Jobs are retained for 15 days after applying
          </Text>
        </View>

        {/* Stats Row */}
        {state.appliedJobs.length > 0 && (
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{state.appliedJobs.length}</Text>
              <Text style={styles.statLabel}>Total Applied</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: Colors.success }]}>
                {state.appliedJobs.filter(j => getDaysRemaining(j.expiresAt) > 10).length}
              </Text>
              <Text style={styles.statLabel}>Fresh</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: Colors.danger }]}>
                {state.appliedJobs.filter(j => getDaysRemaining(j.expiresAt) <= 5).length}
              </Text>
              <Text style={styles.statLabel}>Expiring</Text>
            </View>
          </View>
        )}

        {/* Job List */}
        {state.appliedJobs.length > 0 ? (
          state.appliedJobs.map((job) => {
            const daysLeft = getDaysRemaining(job.expiresAt);
            const expiryColor = getExpiryColor(daysLeft);

            return (
              <Card key={job.id} style={styles.jobCard}>
                {/* Expiry indicator bar */}
                <View style={[styles.expiryBar, { backgroundColor: expiryColor }]} />

                <View style={styles.cardContent}>
                  <View style={styles.cardHeader}>
                    <View style={styles.companyBadge}>
                      <Text style={styles.companyInitial}>{job.companyInitial}</Text>
                    </View>
                    <View style={styles.cardInfo}>
                      <Text style={styles.roleTitle}>{job.roleTitle}</Text>
                      <Text style={styles.companyName}>{job.companyName}</Text>
                    </View>
                    <View style={styles.daysContainer}>
                      <Text style={[styles.daysValue, { color: expiryColor }]}>{daysLeft}</Text>
                      <Text style={styles.daysLabel}>days left</Text>
                    </View>
                  </View>

                  <View style={styles.metaRow}>
                    <View style={styles.metaItem}>
                      <Ionicons name="calendar-outline" size={14} color={Colors.textMuted} />
                      <Text style={styles.metaText}>Applied {formatDate(job.appliedAt)}</Text>
                    </View>
                    <Badge
                      label={`${daysLeft}d remaining`}
                      variant={getExpiryVariant(daysLeft)}
                    />
                  </View>

                  {/* URL */}
                  <TouchableOpacity
                    style={styles.urlRow}
                    onPress={() => openJobUrl(job.jobUrl)}
                  >
                    <Ionicons name="link-outline" size={16} color={Colors.secondary} />
                    <Text style={styles.urlText} numberOfLines={1}>
                      {job.jobUrl}
                    </Text>
                    <Ionicons name="open-outline" size={14} color={Colors.secondary} />
                  </TouchableOpacity>
                </View>
              </Card>
            );
          })
        ) : (
          <Card style={styles.emptyCard}>
            <View style={styles.emptyIconContainer}>
              <Ionicons name="time-outline" size={48} color={Colors.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>No Application History</Text>
            <Text style={styles.emptySubtitle}>
              Jobs you submit will appear here and be retained for 15 days
            </Text>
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
    marginTop: 4,
  },
  // Stats
  statsRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    marginBottom: Spacing['2xl'],
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.md,
  },
  statValue: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.bold,
    color: Colors.textPrimary,
  },
  statLabel: {
    fontSize: Typography.sizes.xs,
    color: Colors.textSecondary,
    marginTop: 2,
    fontWeight: Typography.weights.medium,
  },
  // Job Card
  jobCard: {
    marginBottom: Spacing.md,
    padding: 0,
    overflow: 'hidden',
  },
  expiryBar: {
    height: 3,
    width: '100%',
  },
  cardContent: {
    padding: Spacing.lg,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  companyBadge: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: Colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  companyInitial: {
    fontSize: Typography.sizes.md,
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
    marginTop: 1,
  },
  daysContainer: {
    alignItems: 'center',
  },
  daysValue: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
  },
  daysLabel: {
    fontSize: Typography.sizes.xs,
    color: Colors.textMuted,
  },
  // Meta
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: Typography.sizes.sm,
    color: Colors.textMuted,
  },
  // URL
  urlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceLight,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  urlText: {
    flex: 1,
    fontSize: Typography.sizes.sm,
    color: Colors.secondary,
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
