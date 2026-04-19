// ============================================
// AutoApply — Type Definitions
// ============================================

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  linkedInProfileText: string;    // Raw pasted LinkedIn profile text
  resumeUri: string;              // Local file URI
  resumeName: string;
  desiredRoles: string[];
  experienceLevel: 'entry' | 'mid' | 'senior' | 'lead' | 'executive';
  salaryRange: { min: number; max: number };
  jobType: ('remote' | 'hybrid' | 'onsite')[];
  createdAt: string;
  updatedAt: string;
}

export interface TrackedCompany {
  id: string;
  name: string;
  industry: string;
  logoInitial: string;
  careerPageUrl: string;
  roles: string[];
  status: 'active' | 'paused';
  addedAt: string;
  source: 'manual' | 'recommended';
  matchScore?: number;
}

export interface PendingApplication {
  id: string;
  companyId: string;
  companyName: string;
  companyInitial: string;
  roleTitle: string;
  location: string;
  jobUrl: string;
  jobDescription: string;
  jobSummary: string[];
  matchScore: number;
  salaryRange?: string;
  jobType: 'remote' | 'hybrid' | 'onsite';
  preFilledData: Record<string, string>;
  foundAt: string;
  status: 'pending' | 'submitted' | 'skipped';
}

export interface AppliedJob {
  id: string;
  companyName: string;
  companyInitial: string;
  roleTitle: string;
  jobUrl: string;
  appliedAt: string;
  expiresAt: string;
  status: 'applied' | 'expired';
}

export interface AppState {
  profile: UserProfile | null;
  companies: TrackedCompany[];
  pendingApplications: PendingApplication[];
  appliedJobs: AppliedJob[];
  automationActive: boolean;
  isOnboarded: boolean;
}

export type AppAction =
  | { type: 'SET_PROFILE'; payload: UserProfile }
  | { type: 'UPDATE_PROFILE'; payload: Partial<UserProfile> }
  | { type: 'ADD_COMPANY'; payload: TrackedCompany }
  | { type: 'REMOVE_COMPANY'; payload: string }
  | { type: 'TOGGLE_COMPANY_STATUS'; payload: string }
  | { type: 'ADD_PENDING_APPLICATION'; payload: PendingApplication }
  | { type: 'SUBMIT_APPLICATION'; payload: string }
  | { type: 'SKIP_APPLICATION'; payload: string }
  | { type: 'ADD_APPLIED_JOB'; payload: AppliedJob }
  | { type: 'REMOVE_EXPIRED_JOBS' }
  | { type: 'TOGGLE_AUTOMATION' }
  | { type: 'SET_ONBOARDED' }
  | { type: 'LOAD_STATE'; payload: AppState };
