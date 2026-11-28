import * as Notifications from 'expo-notifications';
import { Platform, Alert, Linking } from 'react-native';
import auditStorage from '../storage/auditStorage';
import storageService from '../storage/storageService';
import settingsStorage from '../storage/settingsStorage';
import { STORAGE_KEYS } from '../storage/storageKeys';
import { NOTIFICATION_TYPES, NOTIFICATION_CHANNELS } from './notificationTypes';
import { getCurrentRoute } from '../../navigation/navigationRef';

class NotificationService {
  constructor() {
    this.isInitialized = false;
    this.activeNavigationRef = null;
    this.responseSubscription = null;
    this.lastProcessedResponseId = null;
  }

  /**
   * Initializes notification channels, handler, and listeners.
   */
  async initialize(navRef = null) {
    if (navRef) {
      this.activeNavigationRef = navRef;
    }

    // Configure foreground notification presentation handler
    this.configureForegroundHandler();

    // Setup Android notification channels
    await this.setupNotificationChannels();

    this.isInitialized = true;
  }

  /**
   * Configures foreground presentation handler.
   * Avoids redundant alerts when user is already viewing the target screen.
   */
  configureForegroundHandler() {
    Notifications.setNotificationHandler({
      handleNotification: async (notification) => {
        const data = notification?.request?.content?.data || {};
        const currentRoute = getCurrentRoute() || this.activeNavigationRef?.getCurrentRoute?.();

        // Check if user is currently viewing the active appliance or reminder
        const isViewingSameAppliance =
          currentRoute?.name === 'ApplianceDetails' &&
          data.applianceId &&
          currentRoute?.params?.applianceId === data.applianceId;

        const isViewingSameReminder =
          currentRoute?.name === 'ReminderDetails' &&
          data.reminderId &&
          currentRoute?.params?.reminderId === data.reminderId;

        if (isViewingSameAppliance || isViewingSameReminder) {
          // Suppress intrusive banner to avoid redundant interruptions
          return {
            shouldShowAlert: false,
            shouldShowBanner: false,
            shouldShowList: true,
            shouldPlaySound: false,
            shouldSetBadge: false,
          };
        }

        return {
          shouldShowAlert: true,
          shouldShowBanner: true,
          shouldShowList: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
        };
      },
    });
  }

  /**
   * Configures Android Notification Channels for High Importance & Standard alerts.
   */
  async setupNotificationChannels() {
    if (Platform.OS !== 'android') {
      return;
    }

    try {
      // 1. High Priority Reminders & Maintenance Channel
      await Notifications.setNotificationChannelAsync(
        NOTIFICATION_CHANNELS.REMINDERS.id,
        {
          name: NOTIFICATION_CHANNELS.REMINDERS.name,
          description: NOTIFICATION_CHANNELS.REMINDERS.description,
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: NOTIFICATION_CHANNELS.REMINDERS.vibrationPattern,
          lightColor: NOTIFICATION_CHANNELS.REMINDERS.lightColor,
          sound: 'default',
        }
      );

      // 2. Default Priority Conservation & Tips Channel
      await Notifications.setNotificationChannelAsync(
        NOTIFICATION_CHANNELS.CONSERVATION.id,
        {
          name: NOTIFICATION_CHANNELS.CONSERVATION.name,
          description: NOTIFICATION_CHANNELS.CONSERVATION.description,
          importance: Notifications.AndroidImportance.DEFAULT,
          vibrationPattern: NOTIFICATION_CHANNELS.CONSERVATION.vibrationPattern,
          lightColor: NOTIFICATION_CHANNELS.CONSERVATION.lightColor,
          sound: 'default',
        }
      );
    } catch (error) {
      console.warn('[NotificationService] Failed to configure Android channels:', error);
    }
  }

  /**
   * Retrieves current notification permission status without prompting the user.
   */
  async getPermissionStatus() {
    try {
      const perms = await Notifications.getPermissionsAsync();
      return {
        granted: Boolean(perms.granted || perms.status === 'granted'),
        status: perms.status,
        canAskAgain: perms.canAskAgain,
      };
    } catch (e) {
      return { granted: false, status: 'undetermined', canAskAgain: true };
    }
  }

  /**
   * Requests notification permissions with JIT rationale and Settings fallback.
   */
  async requestPermissions() {
    try {
      const existingStatus = await Notifications.getPermissionsAsync();
      if (existingStatus.granted || existingStatus.status === 'granted') {
        return { granted: true, status: 'granted' };
      }

      if (existingStatus.canAskAgain) {
        const requestStatus = await Notifications.requestPermissionsAsync({
          ios: {
            allowAlert: true,
            allowBadge: false,
            allowSound: true,
          },
        });

        if (requestStatus.granted || requestStatus.status === 'granted') {
          return { granted: true, status: 'granted' };
        }
      }

      // Permissions permanently denied or rejected
      Alert.alert(
        'Notifications Disabled',
        'EcoWise uses local notifications to alert you for AC filter cleaning, optimal off-peak laundry hours, and resource conservation reviews. You can enable them in device settings.',
        [
          { text: 'Not Now', style: 'cancel' },
          {
            text: 'Open Settings',
            onPress: () => {
              Linking.openSettings().catch(() => {});
            },
          },
        ]
      );

      return { granted: false, status: 'denied', canAskAgain: existingStatus.canAskAgain };
    } catch (error) {
      console.warn('[NotificationService] Permission request failed:', error);
      return { granted: false, error: error.message };
    }
  }

  /**
   * Checks if a duplicate reminder already exists.
   */
  async hasDuplicateReminder(applianceId, type) {
    if (!type) return false;
    const reminders = await auditStorage.getReminders();
    return reminders.some(
      (r) =>
        r.enabled &&
        r.type === type &&
        ((!applianceId && !r.applianceId) || r.applianceId === applianceId)
    );
  }

  /**
   * Schedules a local notification reminder and persists metadata.
   */
  async scheduleReminder({
    applianceId = null,
    type = NOTIFICATION_TYPES.MAINTENANCE,
    title,
    body,
    triggerSeconds = 60,
    metadata = {},
    severity = 'info',
    allowDuplicate = false,
  }) {
    if (!title || !title.trim()) {
      return { success: false, error: 'Reminder title is required.' };
    }

    // Respect user's notification preferences
    const settings = await settingsStorage.getSettings();
    if (settings && settings.notificationsEnabled === false) {
      return {
        success: false,
        error: 'Notifications are disabled in your EcoWise settings.',
      };
    }

    // Check for duplicate reminders
    if (!allowDuplicate) {
      const duplicateExists = await this.hasDuplicateReminder(applianceId, type);
      if (duplicateExists) {
        return {
          success: false,
          duplicate: true,
          error: `An active reminder for this appliance and type (${type}) is already scheduled.`,
        };
      }
    }

    // Verify permissions
    const perm = await this.requestPermissions();
    if (!perm.granted) {
      return { success: false, error: 'Notification permissions not granted.' };
    }

    const reminderId = `rem_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const channelId =
      type === NOTIFICATION_TYPES.MAINTENANCE || type === NOTIFICATION_TYPES.WASHING_MACHINE
        ? NOTIFICATION_CHANNELS.REMINDERS.id
        : NOTIFICATION_CHANNELS.CONSERVATION.id;

    const scheduledDate = new Date(Date.now() + triggerSeconds * 1000);

    let notificationId = null;
    try {
      notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: title.trim(),
          body: (body || '').trim(),
          sound: 'default',
          channelId,
          data: {
            reminderId,
            applianceId,
            type,
            severity,
            ...metadata,
          },
        },
        trigger: triggerSeconds > 0 ? { type: 'timeInterval', seconds: Math.max(1, Math.round(triggerSeconds)), repeats: false } : null,
      });
    } catch (schedError) {
      console.warn('[NotificationService] scheduleNotificationAsync failed:', schedError);
      return { success: false, error: schedError.message };
    }

    // Persist reminder model to local storage
    const reminderRecord = {
      id: reminderId,
      applianceId,
      title: title.trim(),
      body: (body || '').trim(),
      type,
      severity,
      scheduledAt: scheduledDate.toISOString(),
      notificationId,
      channelId,
      enabled: true,
      metadata,
      createdAt: new Date().toISOString(),
    };

    await auditStorage.saveReminder(reminderRecord);

    return {
      success: true,
      reminder: reminderRecord,
    };
  }

  /**
   * Cancels all scheduled OS notifications and marks active reminders as disabled in storage.
   */
  async cancelAllScheduledNotifications() {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      const reminders = await auditStorage.getReminders();
      const updated = reminders.map((r) => ({
        ...r,
        enabled: false,
        cancelledAt: new Date().toISOString(),
      }));
      await storageService.setItem(STORAGE_KEYS.REMINDERS, updated);
      return true;
    } catch (e) {
      console.warn('[NotificationService] cancelAllScheduledNotifications failed:', e);
      return false;
    }
  }

  /**
   * Cancels a scheduled reminder and marks it disabled in storage.
   */
  async cancelReminder(reminderId) {
    if (!reminderId) return false;

    const reminders = await auditStorage.getReminders();
    const target = reminders.find((r) => r.id === reminderId);

    if (target?.notificationId) {
      try {
        await Notifications.cancelScheduledNotificationAsync(target.notificationId);
      } catch (err) {
        console.warn('[NotificationService] Error cancelling notification:', err);
      }
    }

    if (target) {
      await auditStorage.saveReminder({
        ...target,
        enabled: false,
        cancelledAt: new Date().toISOString(),
      });
    }

    return true;
  }

  /**
   * Updates an existing reminder with new parameters.
   */
  async updateReminder(reminderId, updates = {}) {
    if (!reminderId) return { success: false, error: 'Reminder ID required' };

    const reminders = await auditStorage.getReminders();
    const target = reminders.find((r) => r.id === reminderId);
    if (!target) return { success: false, error: 'Reminder not found' };

    // If scheduled time or content changed, re-schedule
    let newNotificationId = target.notificationId;
    if (updates.triggerSeconds && target.notificationId) {
      try {
        await Notifications.cancelScheduledNotificationAsync(target.notificationId);
      } catch (e) {
        // Ignore cancellation error
      }

      const channelId = target.channelId || NOTIFICATION_CHANNELS.REMINDERS.id;
      newNotificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: updates.title || target.title,
          body: updates.body !== undefined ? updates.body : target.body,
          sound: 'default',
          channelId,
          data: {
            ...target.metadata,
            ...updates.metadata,
            reminderId: target.id,
            applianceId: updates.applianceId !== undefined ? updates.applianceId : target.applianceId,
            type: updates.type || target.type,
          },
        },
        trigger: { type: 'timeInterval', seconds: Math.max(1, Math.round(updates.triggerSeconds)), repeats: false },
      });
    }

    const updated = {
      ...target,
      ...updates,
      notificationId: newNotificationId,
      updatedAt: new Date().toISOString(),
    };

    await auditStorage.saveReminder(updated);
    return { success: true, reminder: updated };
  }

  /**
   * Deep links to appropriate screen based on notification response.
   */
  handleNotificationResponse(response, navRef = null) {
    if (!response?.notification?.request?.content?.data) return;

    const data = response.notification.request.content.data;
    const responseId =
      response?.notification?.request?.identifier ||
      (data.reminderId ? `${data.reminderId}_${response.actionIdentifier || 'tap'}` : null);

    // Prevent duplicate navigation from processing the same notification response more than once
    if (responseId && this.lastProcessedResponseId === responseId) {
      return;
    }
    this.lastProcessedResponseId = responseId;

    const navigator = navRef || this.activeNavigationRef;

    if (!navigator || !navigator.navigate) {
      console.warn('[NotificationService] Navigator not ready for notification deep linking.');
      return;
    }

    // 1. Direct Reminder detail route
    if (data.reminderId) {
      navigator.navigate('ReminderDetails', {
        reminderId: data.reminderId,
        applianceId: data.applianceId,
      });
      return;
    }

    // 2. Direct Appliance route
    if (data.applianceId) {
      navigator.navigate('ApplianceDetails', {
        applianceId: data.applianceId,
      });
      return;
    }

    // 3. Category / Type specific routing
    switch (data.type) {
      case NOTIFICATION_TYPES.ENERGY_REVIEW:
        navigator.navigate('ResourceAudit');
        break;
      case NOTIFICATION_TYPES.WATER_CONSERVATION:
        navigator.navigate('MainTabs', { screen: 'AnalyticsTab' });
        break;
      case NOTIFICATION_TYPES.SUSTAINABILITY_TIP:
        navigator.navigate('Recommendations');
        break;
      case NOTIFICATION_TYPES.WASHING_MACHINE:
      case NOTIFICATION_TYPES.MAINTENANCE:
      default:
        navigator.navigate('Notifications');
        break;
    }
  }

  /**
   * Checks if app was launched via notification tap from cold / terminated state.
   */
  async checkColdStartNotification(navRef = null) {
    try {
      const lastResponse = await Notifications.getLastNotificationResponseAsync();
      if (lastResponse) {
        this.handleNotificationResponse(lastResponse, navRef);
      }
    } catch (error) {
      console.warn('[NotificationService] Cold start notification check failed:', error);
    }
  }
}

export const notificationService = new NotificationService();
export default notificationService;
