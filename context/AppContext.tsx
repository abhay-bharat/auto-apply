// ============================================
// AutoApply — Global App Context
// ============================================

import React, { createContext, useContext, useReducer, useEffect, useCallback, useRef } from 'react';
import { AppState, AppAction, PendingApplication, AppliedJob } from '../types';
import { loadState, saveState } from '../services/storage';
import { startEngine, stopEngine, manualScan } from '../services/jobEngine';
import { sendApplicationReadyNotification, sendScanCompleteNotification } from '../services/notifications';

const initialState: AppState = {
  profile: null,
  companies: [],
  pendingApplications: [],
  appliedJobs: [],
  automationActive: false,
  isOnboarded: false,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_PROFILE':
      return { ...state, profile: action.payload };

    case 'UPDATE_PROFILE':
      return {
        ...state,
        profile: state.profile ? { ...state.profile, ...action.payload, updatedAt: new Date().toISOString() } : null,
      };

    case 'ADD_COMPANY':
      return { ...state, companies: [...state.companies, action.payload] };

    case 'REMOVE_COMPANY':
      return { ...state, companies: state.companies.filter(c => c.id !== action.payload) };

    case 'TOGGLE_COMPANY_STATUS':
      return {
        ...state,
        companies: state.companies.map(c =>
          c.id === action.payload ? { ...c, status: c.status === 'active' ? 'paused' : 'active' } : c
        ),
      };

    case 'ADD_PENDING_APPLICATION':
      return {
        ...state,
        pendingApplications: [action.payload, ...state.pendingApplications],
      };

    case 'SUBMIT_APPLICATION': {
      const app = state.pendingApplications.find(a => a.id === action.payload);
      if (!app) return state;

      const appliedJob: AppliedJob = {
        id: app.id,
        companyName: app.companyName,
        companyInitial: app.companyInitial,
        roleTitle: app.roleTitle,
        jobUrl: app.jobUrl,
        appliedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'applied',
      };

      return {
        ...state,
        pendingApplications: state.pendingApplications.filter(a => a.id !== action.payload),
        appliedJobs: [appliedJob, ...state.appliedJobs],
      };
    }

    case 'SKIP_APPLICATION':
      return {
        ...state,
        pendingApplications: state.pendingApplications.filter(a => a.id !== action.payload),
      };

    case 'ADD_APPLIED_JOB':
      return { ...state, appliedJobs: [action.payload, ...state.appliedJobs] };

    case 'REMOVE_EXPIRED_JOBS': {
      const now = new Date().getTime();
      return {
        ...state,
        appliedJobs: state.appliedJobs.filter(j => new Date(j.expiresAt).getTime() > now),
      };
    }

    case 'TOGGLE_AUTOMATION':
      return { ...state, automationActive: !state.automationActive };

    case 'SET_ONBOARDED':
      return { ...state, isOnboarded: true };

    case 'LOAD_STATE':
      return { ...action.payload };

    default:
      return state;
  }
}

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  triggerManualScan: () => Promise<number>;
  isLoading: boolean;
}

const AppContext = createContext<AppContextType>({
  state: initialState,
  dispatch: () => {},
  triggerManualScan: async () => 0,
  isLoading: true,
});

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [isLoading, setIsLoading] = React.useState(true);
  const stateRef = useRef(state);

  // Keep ref in sync
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Load persisted state on mount
  useEffect(() => {
    (async () => {
      const savedState = await loadState();
      dispatch({ type: 'LOAD_STATE', payload: savedState });
      setIsLoading(false);
    })();
  }, []);

  // Save state on every change (debounced)
  useEffect(() => {
    if (isLoading) return;
    const timer = setTimeout(() => {
      saveState(state);
    }, 500);
    return () => clearTimeout(timer);
  }, [state, isLoading]);

  // Clean expired jobs on mount
  useEffect(() => {
    if (!isLoading) {
      dispatch({ type: 'REMOVE_EXPIRED_JOBS' });
    }
  }, [isLoading]);

  // Automation engine control
  useEffect(() => {
    if (isLoading) return;

    if (state.automationActive && state.companies.length > 0 && state.profile) {
      startEngine(
        (apps: PendingApplication[]) => {
          apps.forEach(app => {
            dispatch({ type: 'ADD_PENDING_APPLICATION', payload: app });
            sendApplicationReadyNotification(app.companyName, app.roleTitle);
          });
          sendScanCompleteNotification(apps.length);
        },
        () => ({
          companies: stateRef.current.companies,
          profile: stateRef.current.profile,
          pendingIds: stateRef.current.pendingApplications.map(a => a.id),
        })
      );
    } else {
      stopEngine();
    }

    return () => stopEngine();
  }, [state.automationActive, state.companies.length, isLoading]);

  const triggerManualScan = useCallback(async (): Promise<number> => {
    const apps = manualScan(
      stateRef.current.companies,
      stateRef.current.profile,
      stateRef.current.pendingApplications.map(a => a.id)
    );

    apps.forEach(app => {
      dispatch({ type: 'ADD_PENDING_APPLICATION', payload: app });
      sendApplicationReadyNotification(app.companyName, app.roleTitle);
    });

    if (apps.length > 0) {
      await sendScanCompleteNotification(apps.length);
    }

    return apps.length;
  }, []);

  return (
    <AppContext.Provider value={{ state, dispatch, triggerManualScan, isLoading }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
