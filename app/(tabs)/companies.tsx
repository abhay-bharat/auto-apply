// ============================================
// AutoApply — Companies Tab
// ============================================

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../../context/AppContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Chip, Badge, MatchScoreBadge } from '../../components/ui/Chip';
import { Input } from '../../components/ui/Input';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import { COMPANY_DATABASE, ROLE_SUGGESTIONS, CompanyData } from '../../constants/mockCompanies';
import { getRecommendedCompanies, searchCompanies } from '../../services/recommendations';
import { TrackedCompany } from '../../types';

export default function CompaniesScreen() {
  const { state, dispatch } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCompanyData, setSelectedCompanyData] = useState<CompanyData | null>(null);
  const [customCompanyName, setCustomCompanyName] = useState('');
  const [customCareerUrl, setCustomCareerUrl] = useState('');
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);

  const trackedIds = state.companies.map(c => c.id);

  const recommendations = useMemo(
    () => getRecommendedCompanies(state.profile, trackedIds),
    [state.profile, trackedIds]
  );

  const searchResults = useMemo(
    () => searchCompanies(searchQuery, trackedIds),
    [searchQuery, trackedIds]
  );

  const handleAddFromDatabase = (company: CompanyData) => {
    setSelectedCompanyData(company);
    setSelectedRoles(company.commonRoles.slice(0, 3));
    setShowAddModal(true);
  };

  const handleAddCustom = () => {
    setSelectedCompanyData(null);
    setCustomCompanyName('');
    setCustomCareerUrl('');
    setSelectedRoles([]);
    setShowAddModal(true);
  };

  const confirmAdd = () => {
    const name = selectedCompanyData?.name || customCompanyName.trim();
    if (!name) {
      Alert.alert('Error', 'Please enter a company name');
      return;
    }
    if (selectedRoles.length === 0) {
      Alert.alert('Error', 'Please select at least one role');
      return;
    }

    const newCompany: TrackedCompany = {
      id: selectedCompanyData?.id || `custom_${Date.now()}`,
      name,
      industry: selectedCompanyData?.industry || 'Custom',
      logoInitial: name[0].toUpperCase(),
      careerPageUrl: selectedCompanyData?.careerPageUrl || customCareerUrl,
      roles: selectedRoles,
      status: 'active',
      addedAt: new Date().toISOString(),
      source: selectedCompanyData ? 'recommended' : 'manual',
    };

    dispatch({ type: 'ADD_COMPANY', payload: newCompany });
    setShowAddModal(false);
    setSelectedCompanyData(null);
  };

  const toggleRole = (role: string) => {
    setSelectedRoles(prev =>
      prev.includes(role) ? prev.filter(r => r !== role) : [...prev, role]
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
          <Text style={styles.title}>Companies</Text>
          <TouchableOpacity style={styles.addButton} onPress={handleAddCustom}>
            <Ionicons name="add" size={24} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search companies..."
            placeholderTextColor={Colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={Colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Search Results */}
        {searchQuery.length > 0 && searchResults.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Search Results</Text>
            {searchResults.map(company => (
              <TouchableOpacity
                key={company.id}
                onPress={() => handleAddFromDatabase(company)}
                activeOpacity={0.7}
              >
                <Card style={styles.searchCard}>
                  <View style={styles.cardRow}>
                    <View style={[styles.logo, { backgroundColor: Colors.secondaryMuted }]}>
                      <Text style={[styles.logoText, { color: Colors.secondary }]}>{company.logoInitial}</Text>
                    </View>
                    <View style={styles.cardInfo}>
                      <Text style={styles.cardName}>{company.name}</Text>
                      <Text style={styles.cardIndustry}>{company.industry}</Text>
                    </View>
                    <Ionicons name="add-circle-outline" size={24} color={Colors.primary} />
                  </View>
                </Card>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* My Companies */}
        {state.companies.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              My Companies ({state.companies.length})
            </Text>
            {state.companies.map(company => (
              <Card key={company.id} style={styles.companyCard}>
                <View style={styles.cardRow}>
                  <View style={[styles.logo, company.status === 'paused' && { opacity: 0.5 }]}>
                    <Text style={styles.logoText}>{company.logoInitial}</Text>
                  </View>
                  <View style={styles.cardInfo}>
                    <View style={styles.nameRow}>
                      <Text style={styles.cardName}>{company.name}</Text>
                      <Badge
                        label={company.status}
                        variant={company.status === 'active' ? 'success' : 'warning'}
                      />
                    </View>
                    <View style={styles.rolesContainer}>
                      {company.roles.slice(0, 2).map(role => (
                        <Chip key={role} label={role} size="sm" />
                      ))}
                      {company.roles.length > 2 && (
                        <Text style={styles.moreRoles}>+{company.roles.length - 2}</Text>
                      )}
                    </View>
                  </View>
                </View>
                <View style={styles.cardActions}>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => dispatch({ type: 'TOGGLE_COMPANY_STATUS', payload: company.id })}
                  >
                    <Ionicons
                      name={company.status === 'active' ? 'pause-circle-outline' : 'play-circle-outline'}
                      size={20}
                      color={Colors.textSecondary}
                    />
                    <Text style={styles.actionBtnText}>
                      {company.status === 'active' ? 'Pause' : 'Resume'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => {
                      Alert.alert(
                        'Remove Company',
                        `Remove ${company.name} from tracking?`,
                        [
                          { text: 'Cancel', style: 'cancel' },
                          { text: 'Remove', style: 'destructive', onPress: () => dispatch({ type: 'REMOVE_COMPANY', payload: company.id }) },
                        ]
                      );
                    }}
                  >
                    <Ionicons name="trash-outline" size={18} color={Colors.danger} />
                    <Text style={[styles.actionBtnText, { color: Colors.danger }]}>Remove</Text>
                  </TouchableOpacity>
                </View>
              </Card>
            ))}
          </View>
        )}

        {/* Recommendations */}
        {!searchQuery && recommendations.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recommended for You ✨</Text>
            <Text style={styles.sectionSubtitle}>Based on your profile and preferences</Text>
            {recommendations.map(company => (
              <TouchableOpacity
                key={company.id}
                onPress={() => handleAddFromDatabase(company)}
                activeOpacity={0.7}
              >
                <Card style={styles.recoCard}>
                  <View style={styles.cardRow}>
                    <View style={[styles.logo, { backgroundColor: Colors.primaryMuted }]}>
                      <Text style={[styles.logoText, { color: Colors.primary }]}>{company.logoInitial}</Text>
                    </View>
                    <View style={styles.cardInfo}>
                      <Text style={styles.cardName}>{company.name}</Text>
                      <Text style={styles.cardIndustry}>{company.industry} — {company.description}</Text>
                    </View>
                    <MatchScoreBadge score={company.matchScore} />
                  </View>
                  <View style={styles.recoTags}>
                    {company.tags.slice(0, 4).map(tag => (
                      <Chip key={tag} label={tag} size="sm" />
                    ))}
                  </View>
                </Card>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Empty State */}
        {state.companies.length === 0 && !searchQuery && recommendations.length === 0 && (
          <Card style={styles.emptyCard}>
            <Ionicons name="business-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No Companies Yet</Text>
            <Text style={styles.emptySubtitle}>
              Search for companies or add them manually to start tracking job openings
            </Text>
          </Card>
        )}
      </ScrollView>

      {/* Add Company Modal */}
      <Modal visible={showAddModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {selectedCompanyData ? `Add ${selectedCompanyData.name}` : 'Add Company'}
              </Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Ionicons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {!selectedCompanyData && (
                <>
                  <Input
                    label="Company Name"
                    placeholder="Enter company name"
                    value={customCompanyName}
                    onChangeText={setCustomCompanyName}
                  />
                  <Input
                    label="Career Page URL (optional)"
                    placeholder="https://company.com/careers"
                    value={customCareerUrl}
                    onChangeText={setCustomCareerUrl}
                    autoCapitalize="none"
                  />
                </>
              )}

              <Text style={styles.modalSectionLabel}>Select Roles to Track</Text>
              <View style={styles.chipContainer}>
                {(selectedCompanyData?.commonRoles || ROLE_SUGGESTIONS.slice(0, 15)).map(role => (
                  <Chip
                    key={role}
                    label={role}
                    selected={selectedRoles.includes(role)}
                    onPress={() => toggleRole(role)}
                  />
                ))}
              </View>

              {/* Add more from the full list */}
              {selectedCompanyData && (
                <>
                  <Text style={[styles.modalSectionLabel, { marginTop: Spacing.lg }]}>More Roles</Text>
                  <View style={styles.chipContainer}>
                    {ROLE_SUGGESTIONS
                      .filter(r => !selectedCompanyData.commonRoles.includes(r))
                      .slice(0, 10)
                      .map(role => (
                        <Chip
                          key={role}
                          label={role}
                          selected={selectedRoles.includes(role)}
                          onPress={() => toggleRole(role)}
                        />
                      ))}
                  </View>
                </>
              )}
            </ScrollView>

            <Button
              title={`Add Company (${selectedRoles.length} roles)`}
              onPress={confirmAdd}
              fullWidth
              disabled={selectedRoles.length === 0}
              style={{ marginTop: Spacing.lg }}
            />
          </View>
        </View>
      </Modal>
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
    alignItems: 'center',
    marginBottom: Spacing['2xl'],
  },
  title: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.bold,
    color: Colors.textPrimary,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Search
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing['2xl'],
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: Typography.sizes.md,
  },
  // Section
  section: {
    marginBottom: Spacing['2xl'],
  },
  sectionTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  sectionSubtitle: {
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },
  // Cards
  searchCard: {
    marginBottom: Spacing.sm,
  },
  companyCard: {
    marginBottom: Spacing.md,
  },
  recoCard: {
    marginBottom: Spacing.md,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  logoText: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    color: Colors.primary,
  },
  cardInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  cardName: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
    color: Colors.textPrimary,
  },
  cardIndustry: {
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  rolesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: Spacing.sm,
    alignItems: 'center',
  },
  moreRoles: {
    fontSize: Typography.sizes.xs,
    color: Colors.textMuted,
    marginLeft: Spacing.xs,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.lg,
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionBtnText: {
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
    fontWeight: Typography.weights.medium,
  },
  recoTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: Spacing.md,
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
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    paddingHorizontal: Spacing['2xl'],
    paddingBottom: Platform.OS === 'ios' ? Spacing['4xl'] : Spacing['2xl'],
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    marginBottom: Spacing.xl,
  },
  modalTitle: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
    color: Colors.textPrimary,
  },
  modalSectionLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
    marginBottom: Spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
