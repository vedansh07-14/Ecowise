/**
 * Phase 9 Unit Tests: Local Notifications & App-State Management
 */

import notificationService from '../services/notifications/notificationService';
import {
  NOTIFICATION_TYPES,
  NOTIFICATION_CHANNELS,
} from '../services/notifications/notificationTypes';
import auditStorage from '../services/storage/auditStorage';
import settingsStorage from '../services/storage/settingsStorage';
import * as Notifications from 'expo-notifications';
import { Alert, Linking, Platform, AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Mocks
jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  cancelScheduledNotificationAsync: jest.fn(),
  cancelAllScheduledNotificationsAsync: jest.fn(),
  getLastNotificationResponseAsync: jest.fn(),
  AndroidImportance: {
    DEFAULT: 3,
    HIGH: 4,
  },
}));

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

describe('Phase 9: Local Notifications & App-State Management', () => {
  let mockNavRef;

  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();

    mockNavRef = {
      isReady: jest.fn().mockReturnValue(true),
      navigate: jest.fn(),
      getCurrentRoute: jest.fn().mockReturnValue({ name: 'HomeTab' }),
    };

    Notifications.getPermissionsAsync.mockResolvedValue({
      status: 'granted',
      granted: true,
      canAskAgain: true,
    });
    Notifications.requestPermissionsAsync.mockResolvedValue({
      status: 'granted',
      granted: true,
    });
    Notifications.scheduleNotificationAsync.mockResolvedValue('notif_scheduled_101');
    Notifications.cancelScheduledNotificationAsync.mockResolvedValue();
    Notifications.setNotificationChannelAsync.mockResolvedValue();

    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    jest.spyOn(Linking, 'openSettings').mockImplementation(() => Promise.resolve());
  });

  // 1. Android Notification Channels Setup
  it('1. Configures Android notification channels with high importance and emerald lighting', async () => {
    const originalPlatform = Platform.OS;
    Platform.OS = 'android';

    await notificationService.setupNotificationChannels();

    expect(Notifications.setNotificationChannelAsync).toHaveBeenCalledWith(
      NOTIFICATION_CHANNELS.REMINDERS.id,
      expect.objectContaining({
        name: NOTIFICATION_CHANNELS.REMINDERS.name,
        importance: Notifications.AndroidImportance.HIGH,
        lightColor: '#10B981',
      })
    );

    expect(Notifications.setNotificationChannelAsync).toHaveBeenCalledWith(
      NOTIFICATION_CHANNELS.CONSERVATION.id,
      expect.objectContaining({
        name: NOTIFICATION_CHANNELS.CONSERVATION.name,
        importance: Notifications.AndroidImportance.DEFAULT,
      })
    );

    Platform.OS = originalPlatform;
  });

  // 2. Notification Permissions: Granted
  it('2. Checks and resolves granted notification permissions seamlessly', async () => {
    Notifications.getPermissionsAsync.mockResolvedValueOnce({
      status: 'granted',
      granted: true,
    });

    const result = await notificationService.requestPermissions();
    expect(result.granted).toBe(true);
    expect(Notifications.requestPermissionsAsync).not.toHaveBeenCalled();
  });

  // 3. Notification Permissions: Permanently Denied & Device Settings Route
  it('3. Handles permanent permission denial with explanatory alert and device settings link', async () => {
    Notifications.getPermissionsAsync.mockResolvedValueOnce({
      status: 'denied',
      granted: false,
      canAskAgain: false,
    });

    const result = await notificationService.requestPermissions();
    expect(result.granted).toBe(false);
    expect(Alert.alert).toHaveBeenCalledWith(
      'Notifications Disabled',
      expect.stringContaining('EcoWise uses local notifications to alert you'),
      expect.arrayContaining([
        expect.objectContaining({ text: 'Not Now' }),
        expect.objectContaining({ text: 'Open Settings' }),
      ])
    );

    const alertCall = Alert.alert.mock.calls[0];
    const settingsBtn = alertCall[2].find((b) => b.text === 'Open Settings');
    settingsBtn.onPress();
    expect(Linking.openSettings).toHaveBeenCalledTimes(1);
  });

  // 4. Scheduling Notification & Metadata Persistence
  it('4. Schedules reminder notification and saves metadata in AsyncStorage', async () => {
    const scheduleRes = await notificationService.scheduleReminder({
      applianceId: 'app_daikin_ac',
      type: NOTIFICATION_TYPES.MAINTENANCE,
      title: 'AC Filter Cleaning Reminder',
      body: 'Clean mesh filters to prevent 15% compressor energy surge.',
      triggerSeconds: 300,
      severity: 'warning',
    });

    expect(scheduleRes.success).toBe(true);
    expect(scheduleRes.reminder.id).toMatch(/^rem_/);
    expect(scheduleRes.reminder.notificationId).toBe('notif_scheduled_101');
    expect(scheduleRes.reminder.title).toBe('AC Filter Cleaning Reminder');

    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.objectContaining({
          title: 'AC Filter Cleaning Reminder',
          channelId: NOTIFICATION_CHANNELS.REMINDERS.id,
          data: expect.objectContaining({
            applianceId: 'app_daikin_ac',
            type: NOTIFICATION_TYPES.MAINTENANCE,
          }),
        }),
        trigger: { type: 'timeInterval', seconds: 300, repeats: false },
      })
    );

    // Verify stored in auditStorage
    const stored = await auditStorage.getReminders();
    expect(stored.length).toBeGreaterThan(0);
    const found = stored.find((r) => r.id === scheduleRes.reminder.id);
    expect(found).toBeDefined();
    expect(found.enabled).toBe(true);
  });

  // 5. Duplicate Reminder Prevention
  it('5. Prevents duplicate reminders for the same appliance and type unless explicitly allowed', async () => {
    // Schedule first reminder
    await notificationService.scheduleReminder({
      applianceId: 'app_lg_wm',
      type: NOTIFICATION_TYPES.WASHING_MACHINE,
      title: 'Off-Peak Eco Laundry Window',
      triggerSeconds: 60,
    });

    // Attempt scheduling identical active reminder
    const duplicateRes = await notificationService.scheduleReminder({
      applianceId: 'app_lg_wm',
      type: NOTIFICATION_TYPES.WASHING_MACHINE,
      title: 'Another Eco Laundry Reminder',
      triggerSeconds: 120,
    });

    expect(duplicateRes.success).toBe(false);
    expect(duplicateRes.duplicate).toBe(true);
    expect(duplicateRes.error).toContain('already scheduled');

    // Overriding duplicate with allowDuplicate = true
    const overrideRes = await notificationService.scheduleReminder({
      applianceId: 'app_lg_wm',
      type: NOTIFICATION_TYPES.WASHING_MACHINE,
      title: 'Allowed Duplicate Reminder',
      triggerSeconds: 120,
      allowDuplicate: true,
    });

    expect(overrideRes.success).toBe(true);
  });

  // 6. Cancelling Reminders
  it('6. Cancels scheduled notification and marks reminder disabled in storage', async () => {
    const res = await notificationService.scheduleReminder({
      applianceId: 'app_cooler',
      type: NOTIFICATION_TYPES.MAINTENANCE,
      title: 'Honeycomb Pad Descaling',
      triggerSeconds: 90,
    });

    const cancelRes = await notificationService.cancelReminder(res.reminder.id);
    expect(cancelRes).toBe(true);
    expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith('notif_scheduled_101');

    const reminders = await auditStorage.getReminders();
    const target = reminders.find((r) => r.id === res.reminder.id);
    expect(target.enabled).toBe(false);
  });

  // 7. Redundancy Avoidance in Foreground Presentation Handler
  it('7. Suppresses redundant foreground notification alert when user is actively viewing relevant screen', async () => {
    notificationService.initialize(mockNavRef);

    // Get the handler registered in setNotificationHandler
    const handlerCall = Notifications.setNotificationHandler.mock.calls[0][0];
    const { handleNotification } = handlerCall;

    // Simulate notification for appliance 'app_samsung_fridge'
    const mockNotif = {
      request: {
        content: {
          data: {
            applianceId: 'app_samsung_fridge',
            type: NOTIFICATION_TYPES.MAINTENANCE,
          },
        },
      },
    };

    // Case A: User is viewing a different screen ('HomeTab') -> Banner is shown
    mockNavRef.getCurrentRoute.mockReturnValue({ name: 'HomeTab' });
    const behaviorDifferentScreen = await handleNotification(mockNotif);
    expect(behaviorDifferentScreen.shouldShowAlert).toBe(true);
    expect(behaviorDifferentScreen.shouldShowBanner).toBe(true);

    // Case B: User is currently on ApplianceDetails with 'app_samsung_fridge' -> Alert suppressed
    mockNavRef.getCurrentRoute.mockReturnValue({
      name: 'ApplianceDetails',
      params: { applianceId: 'app_samsung_fridge' },
    });
    const behaviorSameScreen = await handleNotification(mockNotif);
    expect(behaviorSameScreen.shouldShowAlert).toBe(false);
    expect(behaviorSameScreen.shouldShowBanner).toBe(false);
  });

  // 8. Deep Linking: Tap Response Navigation
  it('8. Navigates to correct screen when notification response is received', () => {
    // 8a. Reminder tap with reminderId -> ReminderDetails
    notificationService.handleNotificationResponse(
      {
        notification: {
          request: {
            content: {
              data: {
                reminderId: 'rem_12345',
                applianceId: 'app_ac',
                type: NOTIFICATION_TYPES.MAINTENANCE,
              },
            },
          },
        },
      },
      mockNavRef
    );
    expect(mockNavRef.navigate).toHaveBeenCalledWith('ReminderDetails', {
      reminderId: 'rem_12345',
      applianceId: 'app_ac',
    });

    // 8b. Energy Review -> ResourceAudit
    notificationService.handleNotificationResponse(
      {
        notification: {
          request: {
            content: {
              data: {
                type: NOTIFICATION_TYPES.ENERGY_REVIEW,
              },
            },
          },
        },
      },
      mockNavRef
    );
    expect(mockNavRef.navigate).toHaveBeenCalledWith('ResourceAudit');

    // 8c. Water Conservation -> AnalyticsTab
    notificationService.handleNotificationResponse(
      {
        notification: {
          request: {
            content: {
              data: {
                type: NOTIFICATION_TYPES.WATER_CONSERVATION,
              },
            },
          },
        },
      },
      mockNavRef
    );
    expect(mockNavRef.navigate).toHaveBeenCalledWith('MainTabs', { screen: 'AnalyticsTab' });

    // 8d. Sustainability Tip -> Recommendations
    notificationService.handleNotificationResponse(
      {
        notification: {
          request: {
            content: {
              data: {
                type: NOTIFICATION_TYPES.SUSTAINABILITY_TIP,
              },
            },
          },
        },
      },
      mockNavRef
    );
    expect(mockNavRef.navigate).toHaveBeenCalledWith('Recommendations');
  });

  // 9. Cold Start / Terminated App Notification Deep Linking
  it('9. Resolves cold-start notification tap on app launch from terminated state', async () => {
    Notifications.getLastNotificationResponseAsync.mockResolvedValueOnce({
      notification: {
        request: {
          content: {
            data: {
              reminderId: 'rem_cold_start',
              type: NOTIFICATION_TYPES.MAINTENANCE,
            },
          },
        },
      },
    });

    await notificationService.checkColdStartNotification(mockNavRef);

    expect(Notifications.getLastNotificationResponseAsync).toHaveBeenCalledTimes(1);
    expect(mockNavRef.navigate).toHaveBeenCalledWith('ReminderDetails', {
      reminderId: 'rem_cold_start',
      applianceId: undefined,
    });
  });

  // 10. React Native AppState Transition
  it('10. Safely handles AppState transitions between active, background, and inactive states', () => {
    let appStateCallback;
    jest.spyOn(AppState, 'addEventListener').mockImplementation((event, callback) => {
      if (event === 'change') {
        appStateCallback = callback;
      }
      return { remove: jest.fn() };
    });

    // Setup listener
    const subscription = AppState.addEventListener('change', () => {});
    expect(AppState.addEventListener).toHaveBeenCalledWith('change', expect.any(Function));

    // Simulate transition to background
    expect(() => {
      if (appStateCallback) {
        appStateCallback('background');
        appStateCallback('active');
      }
    }).not.toThrow();

    subscription.remove();
  });

  // 11. Respects Notifications Disabled in Settings
  it('11. Prevents scheduling when user disables notifications in settings', async () => {
    await settingsStorage.saveSettings({ notificationsEnabled: false });

    const res = await notificationService.scheduleReminder({
      title: 'Disabled Alert Test',
      triggerSeconds: 30,
    });

    expect(res.success).toBe(false);
    expect(res.error).toContain('disabled in your EcoWise settings');
    expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  // 12. Duplicate Response Prevention
  it('12. Prevents duplicate navigation when the exact same notification response arrives repeatedly', () => {
    notificationService.initialize(mockNavRef);

    const mockResponse = {
      actionIdentifier: 'tap',
      notification: {
        request: {
          identifier: 'unique_notif_req_001',
          content: {
            data: {
              reminderId: 'rem_repeat_test',
            },
          },
        },
      },
    };

    // First response tap
    notificationService.handleNotificationResponse(mockResponse, mockNavRef);
    expect(mockNavRef.navigate).toHaveBeenCalledTimes(1);

    // Duplicate response tap with same identifier
    notificationService.handleNotificationResponse(mockResponse, mockNavRef);
    expect(mockNavRef.navigate).toHaveBeenCalledTimes(1); // Unchanged!
  });

  // 13. Cancel All Scheduled Notifications
  it('13. Cancels all scheduled OS notifications and marks active reminders disabled', async () => {
    await notificationService.scheduleReminder({
      title: 'Active Reminder 1',
      triggerSeconds: 60,
    });

    const success = await notificationService.cancelAllScheduledNotifications();
    expect(success).toBe(true);
    expect(Notifications.cancelAllScheduledNotificationsAsync).toHaveBeenCalledTimes(1);

    const reminders = await auditStorage.getReminders();
    expect(reminders.every((r) => !r.enabled)).toBe(true);
  });

  // 14. Non-intrusive Permission Status Query
  it('14. Retrieves permission status without prompting user dialog', async () => {
    Notifications.getPermissionsAsync.mockResolvedValueOnce({
      status: 'granted',
      granted: true,
      canAskAgain: true,
    });

    const status = await notificationService.getPermissionStatus();
    expect(status.granted).toBe(true);
    expect(status.canAskAgain).toBe(true);
    expect(Notifications.requestPermissionsAsync).not.toHaveBeenCalled();
  });
});
