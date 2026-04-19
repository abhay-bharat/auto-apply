// ============================================
// AutoApply — AsyncStorage CRUD Helpers
// ============================================

import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from '../types';

const STORAGE_KEY = '@autoapply_state';

const DEFAULT_STATE: AppState = {
  profile: null,
  companies: [],
  pendingApplications: [],
  appliedJobs: [],
  automationActive: false,
  isOnboarded: false,
};

export async function loadState(): Promise<AppState> {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEY);
    if (json) {
      return JSON.parse(json) as AppState;
    }
    return DEFAULT_STATE;
  } catch (error) {
    console.error('Failed to load state:', error);
    return DEFAULT_STATE;
  }
}

export async function saveState(state: AppState): Promise<void> {
  try {
    const json = JSON.stringify(state);
    await AsyncStorage.setItem(STORAGE_KEY, json);
  } catch (error) {
    console.error('Failed to save state:', error);
  }
}

export async function clearState(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear state:', error);
  }
}
