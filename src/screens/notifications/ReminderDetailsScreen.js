import React, { useState } from 'react';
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
import { MOCK_NOTIFICATIONS, MOCK_APPLIANCES } from '../../data/mockData';

export default function ReminderDetailsScreen({ route, navigation }) {
  const { reminderId } = route.params || {};

  const reminder =
    MOCK_NOTIFICATIONS.find((n) => n.id === reminderId) || MOCK_NOTIFICATIONS[0];

  const [resolved, setResolved] = useState(false);

  const relatedAppliance = reminder.applianceId
    ? MOCK_APPLIANCES.find((a) => a.id === reminder.applianceId)
    : null;

  const handleResolve = () => {
    setResolved(true);
    Alert.alert('Action Completed', `"${reminder.title}" marked as resolved.`);
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Reminder Details"
        subtitle={reminder.time}
        badgeText={reminder.type.toUpperCase()}
        onBack={() => navigation.goBack()}
      />

      <View style={[styles.detailCard, SHADOWS.card]}>
        <View style={styles.topRow}>
          <StatusBadge
            label={reminder.severity.toUpperCase()}
            variant={
              reminder.severity === 'warning'
                ? 'warning'
                : reminder.severity === 'success'
                ? 'success'
                : 'info'
            }
            showDot
          />
          <Text style={styles.timeText}>{reminder.time}</Text>
        </View>

        <Text style={styles.titleText}>{reminder.title}</Text>
        <Text style={styles.bodyText}>{reminder.message}</Text>

        {relatedAppliance && (
          <View style={styles.applianceLinkBox}>
            <View style={styles.applianceLinkHeader}>
              <Ionicons name="link-outline" size={16} color={COLORS.forestMid} />
              <Text style={styles.applianceLinkTitle}>Associated Appliance</Text>
            </View>
            <Text style={styles.applianceName}>{relatedAppliance.name}</Text>
            <Text style={styles.applianceMeta}>
              {relatedAppliance.brand} • {relatedAppliance.room}
            </Text>

            <View style={styles.viewApplianceBtn}>
              <AppButton
                title="Open Appliance Telemetry"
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
          </View>
        )}
      </View>

      <View style={styles.actionsBlock}>
        <AppButton
          title={resolved ? 'Resolved' : 'Mark as Resolved'}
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
    marginBottom: SPACING.lg,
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
  viewApplianceBtn: {
    alignItems: 'flex-start',
  },
  actionsBlock: {
    gap: 10,
    marginBottom: SPACING.xxl,
  },
});
