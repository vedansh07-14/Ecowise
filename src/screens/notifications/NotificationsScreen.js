import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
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
import { MOCK_NOTIFICATIONS } from '../../data/mockData';

export default function NotificationsScreen({ navigation }) {
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);

  const handleNotificationPress = (item) => {
    navigation.navigate('ReminderDetails', { reminderId: item.id });
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'warning':
        return { icon: 'alert-circle', color: COLORS.solarAmber, bg: COLORS.solarAmberLight };
      case 'danger':
        return { icon: 'close-circle', color: COLORS.danger, bg: COLORS.dangerBg };
      case 'success':
        return { icon: 'checkmark-circle', color: COLORS.emerald, bg: COLORS.emeraldLight };
      case 'info':
      default:
        return { icon: 'information-circle', color: COLORS.waterBlue, bg: COLORS.waterBlueLight };
    }
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Notifications"
        subtitle="System Alerts & Maintenance Reminders"
        badgeText="ALERT LOG"
        onBack={() => navigation.goBack()}
      />

      <View style={styles.list}>
        {notifications.map((item) => {
          const sev = getSeverityIcon(item.severity);
          return (
            <Pressable
              key={item.id}
              onPress={() => handleNotificationPress(item)}
              style={({ pressed }) => [
                styles.itemCard,
                SHADOWS.card,
                !item.read && styles.unreadCard,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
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
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 10,
    marginBottom: SPACING.xxl,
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
  },
  unreadCard: {
    borderColor: 'rgba(16, 185, 129, 0.3)',
    backgroundColor: COLORS.cardBg,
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
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: COLORS.emeraldVibrant,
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
    gap: 8,
  },
  timeText: {
    fontSize: 10,
    color: COLORS.textMuted,
  },
});
