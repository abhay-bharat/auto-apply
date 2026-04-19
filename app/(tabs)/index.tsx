// ============================================
// AutoApply — Dashboard (Home Tab)
// ============================================

import React from 'react';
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
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../context/AppContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Chip';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';

export default function Dashboard() {
  const { state, dispatch, triggerManualScan } = useApp();
  const [refreshing, setRefreshing] = React.useState(false);
  const [scanning, setScanning] = React.useState(false);

  const activeCompanies = state.companies.filter(c => c.status === 'active').length;
  const pendingCount = state.pendingApplications.filter(a => a.status === 'pending').length;
  const appliedCount = state.appliedJobs.length;

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const onRefresh = async () => {
    setRefreshing(true);
    dispatch({ type: 'REMOVE_EXPIRED_JOBS' });
    setRefreshing(false);
  };

  const handleScan = async () => {
    setScanning(true);
    const count = await triggerManualScan();
    setScanning(false);
    if (count === 0) {
      // No new jobs found
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{greeting()}</Text>
          <Text style={styles.userName}>{state.profile?.name || 'User'} 👋</Text>
        </View>
        <TouchableOpacity
          style={styles.profileButton}
          onPress={() => router.push('/profile/edit')}
        >
          <LinearGradient
            colors={[Colors.gradientStart, Colors.gradientEnd]}
            style={styles.profileAvatar}
          >
            <Text style={styles.profileInitial}>
              {(state.profile?.name || 'U')[0].toUpperCase()}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Automation Status */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => dispatch({ type: 'TOGGLE_AUTOMATION' })}
      >
        <LinearGradient
          colors={state.automationActive
            ? [Colors.gradientStart, Colors.gradientEnd]
            : [Colors.surface, Colors.surfaceLight]
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.automationCard}
        >
          <View style={styles.automationLeft}>
            <View style={[styles.statusDot, state.automationActive && styles.statusDotActive]} />
            <View>
              <Text style={styles.automationTitle}>
                Automation {state.automationActive ? 'Active' : 'Paused'}
              </Text>
              <Text style={styles.automationSubtitle}>
                {state.automationActive
                  ? 'Scanning every 2 hours'
                  : 'Tap to start scanning'}
              </Text>
            </View>
          </View>
          <Ionicons
            name={state.automationActive ? 'pause-circle' : 'play-circle'}
            size={36}
            color={state.automationActive ? Colors.textPrimary : Colors.textMuted}
          />
        </LinearGradient>
      </TouchableOpacity>

      {/* Stats */}
      <View style={styles.statsRow}>
        <TouchableOpacity style={styles.statCard} onPress={() => router.push('/(tabs)/companies')}>
          <LinearGradient
            colors={['rgba(108, 99, 255, 0.1)', 'rgba(108, 99, 255, 0.05)']}
            style={styles.statGradient}
          >
            <Ionicons name="business" size={24} color={Colors.primary} />
            <Text style={styles.statValue}>{activeCompanies}</Text>
            <Text style={styles.statLabel}>Companies</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity style={styles.statCard} onPress={() => router.push('/(tabs)/applications')}>
          <LinearGradient
            colors={['rgba(255, 183, 77, 0.1)', 'rgba(255, 183, 77, 0.05)']}
            style={styles.statGradient}
          >
            <Ionicons name="document-text" size={24} color={Colors.warning} />
            <Text style={styles.statValue}>{pendingCount}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity style={styles.statCard} onPress={() => router.push('/(tabs)/history')}>
          <LinearGradient
            colors={['rgba(0, 230, 118, 0.1)', 'rgba(0, 230, 118, 0.05)']}
            style={styles.statGradient}
          >
            <Ionicons name="checkmark-circle" size={24} color={Colors.success} />
            <Text style={styles.statValue}>{appliedCount}</Text>
            <Text style={styles.statLabel}>Applied</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Quick Actions */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push('/(tabs)/companies')}
        >
          <Ionicons name="add-circle-outline" size={22} color={Colors.secondary} />
          <Text style={styles.actionText}>Add Company</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleScan}
          disabled={scanning || state.companies.length === 0}
        >
          <Ionicons name="scan-outline" size={22} color={scanning ? Colors.textMuted : Colors.primary} />
          <Text style={[styles.actionText, scanning && { color: Colors.textMuted }]}>
            {scanning ? 'Scanning...' : 'Scan Now'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push('/profile/edit')}
        >
          <Ionicons name="create-outline" size={22} color={Colors.warning} />
          <Text style={styles.actionText}>Edit Profile</Text>
        </TouchableOpacity>
      </View>

      {/* Pending Applications Preview */}
      {pendingCount > 0 && (
        <>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Pending Reviews</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/applications')}>
              <Text style={styles.seeAll}>See All →</Text>
            </TouchableOpacity>
          </View>

          {state.pendingApplications
            .filter(a => a.status === 'pending')
            .slice(0, 3)
            .map(app => (
              <TouchableOpacity
                key={app.id}
                onPress={() => router.push(`/review/${app.id}`)}
                activeOpacity={0.7}
              >
                <Card style={styles.previewCard}>
                  <View style={styles.previewHeader}>
                    <View style={styles.companyBadge}>
                      <Text style={styles.companyInitial}>{app.companyInitial}</Text>
                    </View>
                    <View style={styles.previewInfo}>
                      <Text style={styles.previewRole}>{app.roleTitle}</Text>
                      <Text style={styles.previewCompany}>{app.companyName}</Text>
                    </View>
                    <Badge label={`${app.matchScore}%`} variant={app.matchScore >= 80 ? 'success' : 'warning'} />
                  </View>
                </Card>
              </TouchableOpacity>
            ))}
        </>
      )}

      {/* Empty State */}
      {activeCompanies === 0 && (
        <Card style={styles.emptyCard}>
          <Ionicons name="business-outline" size={48} color={Colors.textMuted} />
          <Text style={styles.emptyTitle}>No Companies Tracked</Text>
          <Text style={styles.emptySubtitle}>
            Add companies you want to work at to start receiving job matches
          </Text>
          <Button
            title="Add Companies"
            onPress={() => router.push('/(tabs)/companies')}
            variant="secondary"
            size="sm"
            style={{ marginTop: Spacing.lg }}
          />
        </Card>
      )}
    </ScrollView>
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
    alignItems: 'center',
    marginBottom: Spacing['3xl'],
  },
  greeting: {
    fontSize: Typography.sizes.md,
    color: Colors.textSecondary,
    fontWeight: Typography.weights.medium,
  },
  userName: {
    fontSize: Typography.sizes['2xl'],
    color: Colors.textPrimary,
    fontWeight: Typography.weights.bold,
    marginTop: 2,
  },
  profileButton: {
    ...Shadows.md,
  },
  profileAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInitial: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    color: Colors.textPrimary,
  },
  // Automation
  automationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    marginBottom: Spacing['2xl'],
    borderWidth: 1,
    borderColor: Colors.border,
  },
  automationLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.textMuted,
  },
  statusDotActive: {
    backgroundColor: '#00E676',
  },
  automationTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semibold,
    color: Colors.textPrimary,
  },
  automationSubtitle: {
    fontSize: Typography.sizes.sm,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  // Stats
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing['3xl'],
  },
  statCard: {
    flex: 1,
  },
  statGradient: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statValue: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.bold,
    color: Colors.textPrimary,
    marginTop: Spacing.sm,
  },
  statLabel: {
    fontSize: Typography.sizes.xs,
    color: Colors.textSecondary,
    fontWeight: Typography.weights.medium,
    marginTop: 2,
  },
  // Section
  sectionTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  seeAll: {
    fontSize: Typography.sizes.sm,
    color: Colors.primary,
    fontWeight: Typography.weights.medium,
  },
  // Quick Actions
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing['3xl'],
  },
  actionButton: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  actionText: {
    fontSize: Typography.sizes.xs,
    color: Colors.textSecondary,
    fontWeight: Typography.weights.medium,
    textAlign: 'center',
  },
  // Preview
  previewCard: {
    marginBottom: Spacing.md,
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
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
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    color: Colors.primary,
  },
  previewInfo: {
    flex: 1,
  },
  previewRole: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
    color: Colors.textPrimary,
  },
  previewCompany: {
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  // Empty
  emptyCard: {
    alignItems: 'center',
    paddingVertical: Spacing['4xl'],
  },
  emptyTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semibold,
    color: Colors.textPrimary,
    marginTop: Spacing.lg,
  },
  emptySubtitle: {
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
});
