// ============================================
// AutoApply — Notification Helpers
// Local push notifications
// ============================================

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  return finalStatus === 'granted';
}

export async function sendApplicationReadyNotification(
  companyName: string,
  roleTitle: string
): Promise<void> {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🚀 Application Ready for Review',
        body: `${roleTitle} at ${companyName} — Tap to review and submit`,
        data: { type: 'application_ready' },
        sound: true,
      },
      trigger: null, // Immediately
    });
  } catch (error) {
    console.log('Notification error:', error);
  }
}

export async function sendScanCompleteNotification(count: number): Promise<void> {
  if (count === 0) return;

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🔍 Job Scan Complete',
        body: `Found ${count} new job${count > 1 ? 's' : ''} matching your profile`,
        data: { type: 'scan_complete' },
        sound: true,
      },
      trigger: null,
    });
  } catch (error) {
    console.log('Notification error:', error);
  }
}
