// ============================================
// AutoApply — Company Recommendation Engine
// ============================================

import { COMPANY_DATABASE, CompanyData } from '../constants/mockCompanies';
import { UserProfile, TrackedCompany } from '../types';

export function getRecommendedCompanies(
  profile: UserProfile | null,
  trackedCompanyIds: string[]
): (CompanyData & { matchScore: number })[] {
  if (!profile) return [];

  const userRoles = profile.desiredRoles.map(r => r.toLowerCase());
  const userTags = [
    ...userRoles,
    profile.experienceLevel,
    ...profile.jobType,
  ];

  // Parse LinkedIn text for additional context
  const linkedInLower = (profile.linkedInProfileText || '').toLowerCase();

  const scored = COMPANY_DATABASE
    .filter(company => !trackedCompanyIds.includes(company.id))
    .map(company => {
      let score = 0;

      // Role match (highest weight)
      company.commonRoles.forEach(role => {
        userRoles.forEach(userRole => {
          if (role.toLowerCase().includes(userRole) || userRole.includes(role.toLowerCase())) {
            score += 25;
          }
        });
      });

      // Tag match
      company.tags.forEach(tag => {
        if (userTags.some(ut => ut.includes(tag.toLowerCase()) || tag.toLowerCase().includes(ut))) {
          score += 10;
        }
      });

      // LinkedIn keyword match
      if (linkedInLower) {
        if (linkedInLower.includes(company.name.toLowerCase())) score += 15;
        company.tags.forEach(tag => {
          if (linkedInLower.includes(tag.toLowerCase())) score += 5;
        });
        company.commonRoles.forEach(role => {
          if (linkedInLower.includes(role.toLowerCase())) score += 8;
        });
      }

      // Industry match
      if (company.industry === 'AI' && userRoles.some(r => r.includes('ml') || r.includes('ai') || r.includes('research'))) {
        score += 20;
      }

      // Cap at 99
      const matchScore = Math.min(Math.round(score), 99);

      return { ...company, matchScore };
    })
    .filter(c => c.matchScore > 10)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 15);

  return scored;
}

export function searchCompanies(query: string, trackedCompanyIds: string[]): CompanyData[] {
  if (!query.trim()) return [];

  const q = query.toLowerCase();

  return COMPANY_DATABASE
    .filter(company => !trackedCompanyIds.includes(company.id))
    .filter(company =>
      company.name.toLowerCase().includes(q) ||
      company.industry.toLowerCase().includes(q) ||
      company.tags.some(t => t.toLowerCase().includes(q))
    )
    .slice(0, 10);
}
