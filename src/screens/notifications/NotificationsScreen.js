import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  COLORS,
  TYPOGRAPHY,
  SPACING,
  BORDER_RADIUS,
  SHADOWS,
} from '../../constants/theme';
import ScreenContainer from '../../components/common/ScreenContainer';
import AppHeader from '../../components/common/AppHeader';
import StatusBadge from '../../components/common/StatusBadge';
import AppButton from '../../components/common/AppButton';
import CustomModal from '../../components/common/CustomModal';
import CustomTextInput from '../../components/common/CustomTextInput';
import { useAppliance } from '../../context/ApplianceContext';
import auditStorage from '../../services/storage/auditStorage';
import notificationService from '../../services/notifications/notificationService';
import {
  NOTIFICATION_TYPES,
  DEFAULT_REMINDER_TEMPLATES,
} from '../../services/notifications/notificationTypes';
import { MOCK_NOTIFICATIONS } from '../../data/mockData';

export default function NotificationsScreen({ navigation }) {
  const { appliances } = useAppliance();
  const [reminders, setReminders] = useState([]);
  const [filterTab, setFilterTab] = useState('all'); // 'all' | 'scheduled' | 'alerts'
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New Reminder form state
  const [selectedApplianceId, setSelectedApplianceId] = useState(
    appliances.length > 0 ? appliances[0].id : null
  );
  const [selectedType, setSelectedType] = useState(NOTIFICATION_TYPES.MAINTENANCE);
  const [reminderTitle, setReminderTitle] = useState('');
  const [reminderBody, setReminderBody] = useState('');
  const [delaySeconds, setDelaySeconds] = useState(10); // Default to 10s for immediate demo testing

  // Load reminders from storage
  const loadReminders = useCallback(async () => {
    try {
      const stored = await auditStorage.getReminders();
      setReminders(stored);
    } catch (e) {
      console.warn('Failed to load reminders:', e);
    }
  }, []);

  useEffect(() => {
    loadReminders();
    const unsubscribe = navigation.addListener('focus', () => {
      loadReminders();
    });
    return unsubscribe;
  }, [navigation, loadReminders]);

  // Handle template selection
  const handleSelectTemplate = (template) => {
    setSelectedType(template.type);
    setReminderTitle(template.title);
    setReminderBody(template.body);
  };

  // Schedule Reminder action
  const handleCreateReminder = async () => {
    if (!reminderTitle.trim()) {
      Alert.alert('Required', 'Please enter a reminder title or select a template.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await notificationService.scheduleReminder({
        applianceId: selectedApplianceId,
        type: selectedType,
        title: reminderTitle.trim(),
        body: reminderBody.trim(),
        triggerSeconds: delaySeconds,
      });

      if (!res.success) {
        if (res.duplicate) {
          Alert.alert(
            'Duplicate Reminder',
            'An active reminder for this appliance and type is already scheduled. Would you like to view existing reminders?',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'View', onPress: () => setFilterTab('scheduled') },
            ]
          );
        } else {
          Alert.alert('Scheduling Error', res.error || 'Failed to schedule notification.');
        }
        return;
      }

      Alert.alert(
        'Reminder Scheduled',
        `Notification scheduled for "${reminderTitle}". It will trigger in ${delaySeconds} seconds.`,
        [{ text: 'OK' }]
      );

      setIsModalVisible(false);
      setReminderTitle('');
      setReminderBody('');
      await loadReminders();
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Quick cancel reminder
  const handleCancelReminder = async (id) => {
    Alert.alert(
      'Cancel Reminder',
      'Are you sure you want to cancel this scheduled notification?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            await notificationService.cancelReminder(id);
            await loadReminders();
          },
        },
      ]
    );
  };

  const getSeverityStyle = (severity) => {
    switch (severity) {
      case 'warning':
        return { icon: 'alert-circle', color: COLORS.solarAmber, bg: COLORS.solarAmberLight };
      case 'danger':
        return { icon: 'close-circle', color: COLORS.danger, bg: COLORS.dangerBg };
      case 'success':
        return { icon: 'checkmark-circle', color: COLORS.emerald, bg: COLORS.emeraldLight };
      case 'info':
      default:
        return { icon: 'notifications', color: COLORS.forestMid, bg: COLORS.emeraldLight };
    }
  };

  const activeReminders = reminders.filter((r) => r.enabled);

  return (
    <ScreenContainer>
      <AppHeader
        title="Notifications"
        subtitle="System Alerts & Maintenance Reminders"
        badgeText="LOCAL NOTIFICATIONS"
        onBack={() => navigation.goBack()}
        rightIcon="add-circle"
        onRightPress={() => setIsModalVisible(true)}
      />

      {/* Action Bar */}
      <View style={styles.topActionRow}>
        <View style={styles.tabPills}>
          <Pressable
            onPress={() => setFilterTab('all')}
            style={[styles.tabPill, filterTab === 'all' && styles.tabPillActive]}
          >
            <Text style={[styles.tabPillText, filterTab === 'all' && styles.tabPillTextActive]}>
              All ({activeReminders.length + MOCK_NOTIFICATIONS.length})
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setFilterTab('scheduled')}
            style={[styles.tabPill, filterTab === 'scheduled' && styles.tabPillActive]}
          >
            <Text style={[styles.tabPillText, filterTab === 'scheduled' && styles.tabPillTextActive]}>
              Scheduled ({activeReminders.length})
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setFilterTab('alerts')}
            style={[styles.tabPill, filterTab === 'alerts' && styles.tabPillActive]}
          >
            <Text style={[styles.tabPillText, filterTab === 'alerts' && styles.tabPillTextActive]}>
              Alerts ({MOCK_NOTIFICATIONS.length})
            </Text>
          </Pressable>
        </View>

        <AppButton
          title="Schedule"
          icon="add"
          size="sm"
          variant="primary"
          onPress={() => setIsModalVisible(true)}
        />
      </View>

      {/* Scheduled Reminders Section */}
      {(filterTab === 'all' || filterTab === 'scheduled') && (
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Active Scheduled Reminders</Text>
            <StatusBadge label={`${activeReminders.length} Active`} variant="success" size="sm" />
          </View>

          {activeReminders.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="alarm-outline" size={32} color={COLORS.forestMid} />
              <Text style={styles.emptyCardTitle}>No Active Reminders</Text>
              <Text style={styles.emptyCardSub}>
                Schedule AC filter cleaning, washing machine off-peak windows, or water audits.
              </Text>
              <View style={styles.emptyAction}>
                <AppButton
                  title="Create Reminder"
                  icon="alarm"
                  size="sm"
                  variant="outline"
                  onPress={() => setIsModalVisible(true)}
                />
              </View>
            </View>
          ) : (
            activeReminders.map((item) => {
              const app = appliances.find((a) => a.id === item.applianceId);
              const sev = getSeverityStyle(item.severity);
              const schedTime = new Date(item.scheduledAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <Pressable
                  key={item.id}
                  onPress={() => navigation.navigate('ReminderDetails', { reminderId: item.id })}
                  style={({ pressed }) => [
                    styles.itemCard,
                    styles.scheduledCard,
                    SHADOWS.card,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={[styles.iconCircle, { backgroundColor: sev.bg }]}>
                    <Ionicons name="time" size={20} color={sev.color} />
                  </View>

                  <View style={styles.textCol}>
                    <View style={styles.titleRow}>
                      <Text style={styles.titleText}>{item.title}</Text>
                      <Pressable
                        onPress={() => handleCancelReminder(item.id)}
                        hitSlop={8}
                        style={styles.cancelBtn}
                      >
                        <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
                      </Pressable>
                    </View>

                    {item.body ? (
                      <Text style={styles.messageText} numberOfLines={2}>
                        {item.body}
                      </Text>
                    ) : null}

                    <View style={styles.metaRow}>
                      <Text style={styles.timeText}>Trigger: {schedTime}</Text>
                      <StatusBadge label={item.type.replace('_', ' ')} variant="neutral" size="sm" />
                      {app && (
                        <StatusBadge
                          label={app.name.split(' ')[0]}
                          variant="info"
                          size="sm"
                        />
                      )}
                    </View>
                  </View>
                </Pressable>
              );
            })
          )}
        </View>
      )}

      {/* System Alerts & Recommendations Log */}
      {(filterTab === 'all' || filterTab === 'alerts') && (
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>System Alerts & Conservation Tips</Text>
            <StatusBadge label="Efficiency Log" variant="neutral" size="sm" />
          </View>

          <View style={styles.list}>
            {MOCK_NOTIFICATIONS.map((item) => {
              const sev = getSeverityStyle(item.severity);
              return (
                <Pressable
                  key={item.id}
                  onPress={() => navigation.navigate('ReminderDetails', { reminderId: item.id })}
                  style={({ pressed }) => [
                    styles.itemCard,
                    SHADOWS.card,
                    !item.read && styles.unreadCard,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={[styles.iconCircle, { backgroundColor: sev.bg }]}>
                    <Ionicons name={sev.icon} size={20} color={sev.color} />
                  </View>

                  <View style={styles.textCol}>
                    <View style={styles.titleRow}>
                      <Text style={styles.titleText}>{item.title}</Text>
                      {!item.read && <View style={styles.unreadDot} />}
                    </View>
                    <Text style={styles.messageText} numberOfLines={2}>
                      {item.message}
                    </Text>
                    <View style={styles.metaRow}>
                      <Text style={styles.timeText}>{item.time}</Text>
                      <StatusBadge label={item.type} variant="neutral" size="sm" />
                    </View>
                  </View>

                  <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
                </Pressable>
              );
            })}
          </View>
        </View>
      )}

      {/* Modal: Schedule New Reminder */}
      <CustomModal
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        title="Schedule Reminder"
        subtitle="Set automated appliance maintenance & eco alerts"
        icon="alarm"
        primaryLabel="Schedule Reminder"
        onPrimaryPress={handleCreateReminder}
        primaryLoading={isSubmitting}
        secondaryLabel="Cancel"
        onSecondaryPress={() => setIsModalVisible(false)}
      >
        <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
          {/* Quick Pre-configured Templates */}
          <Text style={styles.modalSectionLabel}>1. Select Quick Template</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.templateScroll}>
            {DEFAULT_REMINDER_TEMPLATES.map((tmpl, idx) => (
              <Pressable
                key={idx}
                onPress={() => handleSelectTemplate(tmpl)}
                style={[
                  styles.templateChip,
                  reminderTitle === tmpl.title && styles.templateChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.templateChipText,
                    reminderTitle === tmpl.title && styles.templateChipTextActive,
                  ]}
                >
                  {tmpl.title}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* Associated Appliance */}
          {appliances.length > 0 && (
            <>
              <Text style={styles.modalSectionLabel}>2. Target Appliance</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.templateScroll}>
                {appliances.map((app) => (
                  <Pressable
                    key={app.id}
                    onPress={() => setSelectedApplianceId(app.id)}
                    style={[
                      styles.templateChip,
                      selectedApplianceId === app.id && styles.templateChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.templateChipText,
                        selectedApplianceId === app.id && styles.templateChipTextActive,
                      ]}
                    >
                      {app.name}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </>
          )}

          {/* Trigger Delay / Timing */}
          <Text style={styles.modalSectionLabel}>3. Notification Trigger Delay</Text>
          <View style={styles.delayRow}>
            {[
              { label: '10s (Demo)', sec: 10 },
              { label: '1 Day', sec: 86400 },
              { label: '7 Days', sec: 604800 },
              { label: '30 Days', sec: 2592000 },
            ].map((d) => (
              <Pressable
                key={d.sec}
                onPress={() => setDelaySeconds(d.sec)}
                style={[
                  styles.delayPill,
                  delaySeconds === d.sec && styles.delayPillActive,
                ]}
              >
                <Text
                  style={[
                    styles.delayPillText,
                    delaySeconds === d.sec && styles.delayPillTextActive,
                  ]}
                >
                  {d.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Title & Notes */}
          <Text style={styles.modalSectionLabel}>4. Reminder Details</Text>
          <CustomTextInput
            label="Reminder Title *"
            value={reminderTitle}
            onChangeText={setReminderTitle}
            placeholder="e.g. AC Filter Cleaning"
          />

          <CustomTextInput
            label="Description / Rationale"
            value={reminderBody}
            onChangeText={setReminderBody}
            placeholder="e.g. Clean filters to restore airflow efficiency"
            multiline
            numberOfLines={2}
          />
        </ScrollView>
      </CustomModal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    gap: 8,
  },
  tabPills: {
    flexDirection: 'row',
    backgroundColor: COLORS.canvas,
    borderRadius: BORDER_RADIUS.full,
    padding: 3,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  tabPill: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: BORDER_RADIUS.full,
  },
  tabPillActive: {
    backgroundColor: COLORS.cardBg,
    ...SHADOWS.card,
  },
  tabPillText: {
    fontSize: 11,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textMuted,
  },
  tabPillTextActive: {
    color: COLORS.forestMid,
  },
  sectionBlock: {
    marginBottom: SPACING.xl,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
    letterSpacing: -0.2,
  },
  emptyCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    borderStyle: 'dashed',
  },
  emptyCardTitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
    marginTop: 8,
  },
  emptyCardSub: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textTertiary,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 12,
    maxWidth: 260,
  },
  emptyAction: {
    width: '100%',
    maxWidth: 200,
  },
  list: {
    gap: 10,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    gap: 12,
    marginBottom: 8,
  },
  scheduledCard: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.emeraldVibrant,
  },
  unreadCard: {
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  pressed: {
    opacity: 0.8,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textCol: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  titleText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
    flex: 1,
    marginRight: 6,
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: COLORS.emeraldVibrant,
  },
  cancelBtn: {
    padding: 4,
  },
  messageText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textTertiary,
    lineHeight: 17,
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  timeText: {
    fontSize: 10,
    color: COLORS.textMuted,
  },
  modalScroll: {
    maxHeight: 400,
  },
  modalSectionLabel: {
    fontSize: 11,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.forestMid,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
    marginTop: 10,
  },
  templateScroll: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  templateChip: {
    backgroundColor: COLORS.canvas,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    borderRadius: BORDER_RADIUS.full,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: 8,
  },
  templateChipActive: {
    backgroundColor: COLORS.emeraldLight,
    borderColor: COLORS.emeraldVibrant,
  },
  templateChipText: {
    fontSize: 11,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textSecondary,
  },
  templateChipTextActive: {
    color: COLORS.forestPrimary,
  },
  delayRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  delayPill: {
    flex: 1,
    backgroundColor: COLORS.canvas,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: 8,
    alignItems: 'center',
  },
  delayPillActive: {
    backgroundColor: COLORS.emeraldLight,
    borderColor: COLORS.emeraldVibrant,
  },
  delayPillText: {
    fontSize: 11,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textSecondary,
  },
  delayPillTextActive: {
    color: COLORS.forestPrimary,
  },
});
