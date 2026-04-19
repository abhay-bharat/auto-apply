// ============================================
// AutoApply — Simulated Job Engine
// Generates mock job applications every 2 hours
// ============================================

import { PendingApplication, TrackedCompany, UserProfile } from '../types';
import { generateRandomJob } from '../constants/mockJobs';

let engineInterval: ReturnType<typeof setInterval> | null = null;

// Generate a unique ID
function generateId(): string {
  return `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Generate pending applications from tracked companies
export function generateApplications(
  companies: TrackedCompany[],
  profile: UserProfile | null,
  existingApplicationIds: string[]
): PendingApplication[] {
  if (!profile || companies.length === 0) return [];

  const activeCompanies = companies.filter(c => c.status === 'active');
  if (activeCompanies.length === 0) return [];

  const newApplications: PendingApplication[] = [];

  // Pick 1-3 random active companies
  const count = Math.min(
    Math.floor(Math.random() * 3) + 1,
    activeCompanies.length
  );

  const shuffled = [...activeCompanies].sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, count);

  for (const company of selected) {
    // Pick a random role from the company's tracked roles
    const role = company.roles[Math.floor(Math.random() * company.roles.length)];

    const jobData = generateRandomJob(
      company.id,
      company.name,
      company.logoInitial,
      role
    );

    const application: PendingApplication = {
      id: generateId(),
      ...jobData,
      preFilledData: {
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
        location: profile.location,
        resume: profile.resumeName || 'resume.pdf',
        experience: profile.experienceLevel,
      },
      foundAt: new Date().toISOString(),
      status: 'pending',
    };

    newApplications.push(application);
  }

  return newApplications;
}

// Start the engine (2-hour interval)
export function startEngine(
  onNewApplications: (apps: PendingApplication[]) => void,
  getState: () => { companies: TrackedCompany[]; profile: UserProfile | null; pendingIds: string[] }
): void {
  if (engineInterval) {
    clearInterval(engineInterval);
  }

  // Run immediately on first start
  const state = getState();
  const initialApps = generateApplications(state.companies, state.profile, state.pendingIds);
  if (initialApps.length > 0) {
    onNewApplications(initialApps);
  }

  // Then every 2 hours (7200000 ms)
  // For demo purposes, we also support a shorter interval
  const INTERVAL_MS = 2 * 60 * 60 * 1000; // 2 hours
  engineInterval = setInterval(() => {
    const currentState = getState();
    const apps = generateApplications(currentState.companies, currentState.profile, currentState.pendingIds);
    if (apps.length > 0) {
      onNewApplications(apps);
    }
  }, INTERVAL_MS);
}

// Stop the engine
export function stopEngine(): void {
  if (engineInterval) {
    clearInterval(engineInterval);
    engineInterval = null;
  }
}

// Manual scan trigger
export function manualScan(
  companies: TrackedCompany[],
  profile: UserProfile | null,
  existingIds: string[]
): PendingApplication[] {
  return generateApplications(companies, profile, existingIds);
}
