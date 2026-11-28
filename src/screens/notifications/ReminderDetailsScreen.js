import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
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
import { useAppliance } from '../../context/ApplianceContext';
import auditStorage from '../../services/storage/auditStorage';
import notificationService from '../../services/notifications/notificationService';
import { MOCK_NOTIFICATIONS, MOCK_APPLIANCES } from '../../data/mockData';

export default function ReminderDetailsScreen({ route, navigation }) {
  const { reminderId, applianceId } = route.params || {};
  const { appliances } = useAppliance();

  const [reminder, setReminder] = useState(null);
  const [resolved, setResolved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadReminderData() {
      setLoading(true);
      try {
        const storedReminders = await auditStorage.getReminders();
        const found = storedReminders.find((r) => r.id === reminderId);

        if (found) {
          setReminder(found);
          setResolved(!found.enabled);
        } else {
          // Fallback to mock notifications
          const mock =
            MOCK_NOTIFICATIONS.find((n) => n.id === reminderId) || MOCK_NOTIFICATIONS[0];
          setReminder({
            id: mock.id,
            title: mock.title,
            body: mock.message,
            type: mock.type,
            severity: mock.severity,
            time: mock.time,
            applianceId: applianceId || mock.applianceId,
            enabled: true,
          });
        }
      } catch (err) {
        console.warn('Error fetching reminder:', err);
      } finally {
        setLoading(false);
      }
    }

    loadReminderData();
  }, [reminderId, applianceId]);

  if (loading || !reminder) {
    return (
      <ScreenContainer>
        <AppHeader title="Reminder Details" onBack={() => navigation.goBack()} />
      </ScreenContainer>
    );
  }

  // Find linked appliance
  const targetApplianceId = reminder.applianceId || applianceId;
  const relatedAppliance = targetApplianceId
    ? appliances.find((a) => a.id === targetApplianceId) ||
      MOCK_APPLIANCES.find((a) => a.id === targetApplianceId)
    : null;

  const handleResolve = async () => {
    await notificationService.cancelReminder(reminder.id);
    setResolved(true);
    Alert.alert('Action Completed', `"${reminder.title}" marked as resolved.`);
  };

  const formattedDate = reminder.scheduledAt
    ? new Date(reminder.scheduledAt).toLocaleString([], {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : reminder.time || 'Immediate Alert';

  return (
    <ScreenContainer>
      <AppHeader
        title="Reminder Details"
        subtitle={formattedDate}
        badgeText={(reminder.type || 'ALERT').toUpperCase()}
        onBack={() => navigation.goBack()}
      />

      <View style={[styles.detailCard, SHADOWS.card]}>
        <View style={styles.topRow}>
          <StatusBadge
            label={resolved ? 'RESOLVED' : 'ACTIVE'}
            variant={resolved ? 'neutral' : 'success'}
            showDot
          />
          <Text style={styles.timeText}>{formattedDate}</Text>
        </View>

        <Text style={styles.titleText}>{reminder.title}</Text>
        <Text style={styles.bodyText}>{reminder.body || reminder.message}</Text>

        {reminder.channelId && (
          <View style={styles.channelRow}>
            <Ionicons name="notifications-outline" size={14} color={COLORS.forestMid} />
            <Text style={styles.channelText}>Channel: {reminder.channelId}</Text>
          </View>
        )}

        {/* Linked Appliance Details */}
        {relatedAppliance && (
          <View style={styles.applianceLinkBox}>
            <View style={styles.applianceLinkHeader}>
              <Ionicons name="link-outline" size={16} color={COLORS.forestMid} />
              <Text style={styles.applianceLinkTitle}>Associated Appliance</Text>
            </View>
            <Text style={styles.applianceName}>{relatedAppliance.name}</Text>
            <Text style={styles.applianceMeta}>
              {relatedAppliance.brand} • {relatedAppliance.room || 'Fleet Asset'} •{' '}
              {relatedAppliance.powerRating || relatedAppliance.watts || 0}W
            </Text>

            <View style={styles.btnRow}>
              <View style={styles.btnFlex}>
                <AppButton
                  title="Appliance Telemetry"
                  icon="speedometer-outline"
                  variant="outline"
                  size="sm"
                  onPress={() =>
                    navigation.navigate('ApplianceDetails', {
                      applianceId: relatedAppliance.id,
                    })
                  }
                />
              </View>
              <View style={styles.btnFlex}>
                <AppButton
                  title="Run Audit"
                  icon="analytics-outline"
                  variant="outline"
                  size="sm"
                  onPress={() =>
                    navigation.navigate('ResourceAudit', {
                      applianceId: relatedAppliance.id,
                    })
                  }
                />
              </View>
            </View>
          </View>
        )}
      </View>

      <View style={styles.actionsBlock}>
        <AppButton
          title={resolved ? 'Resolved' : 'Mark as Completed'}
          icon={resolved ? 'checkmark-done' : 'checkmark-circle-outline'}
          variant={resolved ? 'secondary' : 'primary'}
          size="lg"
          onPress={handleResolve}
          disabled={resolved}
        />
        <AppButton
          title="Back to Notifications"
          variant="ghost"
          size="md"
          onPress={() => navigation.goBack()}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  detailCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.lg,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  timeText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  titleText: {
    fontSize: TYPOGRAPHY.sizes.xl,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
    letterSpacing: -0.3,
  },
  bodyText: {
    fontSize: TYPOGRAPHY.sizes.sm + 1,
    color: COLORS.textSecondary,
    lineHeight: 23,
    marginBottom: SPACING.md,
  },
  channelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: SPACING.md,
    backgroundColor: COLORS.canvas,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: BORDER_RADIUS.sm,
    alignSelf: 'flex-start',
  },
  channelText: {
    fontSize: 11,
    color: COLORS.forestMid,
    fontWeight: TYPOGRAPHY.weights.medium,
  },
  applianceLinkBox: {
    backgroundColor: COLORS.canvas,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  applianceLinkHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  applianceLinkTitle: {
    fontSize: 11,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.forestMid,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  applianceName: {
    fontSize: TYPOGRAPHY.sizes.sm + 1,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
  },
  applianceMeta: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textTertiary,
    marginTop: 2,
    marginBottom: 10,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  btnFlex: {
    flex: 1,
  },
  actionsBlock: {
    gap: 10,
    marginBottom: SPACING.xxl,
  },
});
