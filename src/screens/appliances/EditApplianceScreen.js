import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  COLORS,
  TYPOGRAPHY,
  SPACING,
  BORDER_RADIUS,
} from '../../constants/theme';
import ScreenContainer from '../../components/common/ScreenContainer';
import AppHeader from '../../components/common/AppHeader';
import CustomTextInput from '../../components/common/CustomTextInput';
import AppButton from '../../components/common/AppButton';
import { MOCK_APPLIANCES } from '../../data/mockData';

export default function EditApplianceScreen({ route, navigation }) {
  const { applianceId } = route.params || {};

  const targetAppliance =
    MOCK_APPLIANCES.find((item) => item.id === applianceId) || MOCK_APPLIANCES[0];

  const [name, setName] = useState(targetAppliance.name);
  const [room, setRoom] = useState(targetAppliance.room);
  const [watts, setWatts] = useState(String(targetAppliance.watts));
  const [dailyHours, setDailyHours] = useState(String(targetAppliance.dailyUsageHours));
  const [starRating, setStarRating] = useState(targetAppliance.starRating);
  const [errors, setErrors] = useState({});

  const handleSave = () => {
    if (!name.trim()) {
      setErrors({ name: 'Name cannot be empty' });
      return;
    }
    if (!watts || isNaN(watts) || parseInt(watts, 10) <= 0) {
      setErrors({ watts: 'Watts must be a valid number' });
      return;
    }

    Alert.alert('Appliance Updated', `${name} specifications saved.`, [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  const handleDelete = () => {
    Alert.alert(
      'Remove Appliance',
      `Are you sure you want to remove ${targetAppliance.name} from your connected fleet?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Removed', `${targetAppliance.name} removed from fleet.`);
            navigation.navigate('MainTabs');
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Edit Appliance"
        subtitle={`${targetAppliance.brand} • ${targetAppliance.category}`}
        badgeText="SETTINGS"
        onBack={() => navigation.goBack()}
      />

      <CustomTextInput
        label="Appliance Name"
        value={name}
        onChangeText={(text) => {
          setName(text);
          setErrors({});
        }}
        placeholder="Appliance name"
        leftIcon="create-outline"
        errorText={errors.name}
      />

      <CustomTextInput
        label="Assigned Room"
        value={room}
        onChangeText={setRoom}
        placeholder="Room name"
        leftIcon="home-outline"
      />

      <CustomTextInput
        label="Rated Power Draw"
        value={watts}
        onChangeText={(text) => {
          setWatts(text);
          setErrors({});
        }}
        placeholder="Watts"
        keyboardType="numeric"
        leftIcon="flash-outline"
        suffix="Watts"
        errorText={errors.watts}
      />

      <CustomTextInput
        label="Average Daily Operating Hours"
        value={dailyHours}
        onChangeText={setDailyHours}
        placeholder="Hours"
        keyboardType="numeric"
        leftIcon="time-outline"
        suffix="Hours / day"
      />

      <Text style={styles.groupLabel}>BEE Star Rating</Text>
      <View style={styles.starsRow}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Pressable
            key={star}
            onPress={() => setStarRating(star)}
            style={styles.starTouch}
          >
            <Ionicons
              name={star <= starRating ? 'star' : 'star-outline'}
              size={26}
              color={star <= starRating ? COLORS.solarAmberVibrant : COLORS.borderLight}
            />
          </Pressable>
        ))}
        <Text style={styles.starsCountText}>{starRating} Star Rating</Text>
      </View>

      <View style={styles.buttonStack}>
        <AppButton
          title="Save Changes"
          icon="checkmark-outline"
          variant="primary"
          size="lg"
          onPress={handleSave}
        />

        <AppButton
          title="Remove Appliance from Fleet"
          icon="trash-outline"
          variant="danger"
          size="md"
          onPress={handleDelete}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  groupLabel: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
    marginTop: 6,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: SPACING.lg,
    backgroundColor: COLORS.cardBg,
    padding: 12,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  starTouch: {
    padding: 2,
  },
  starsCountText: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
    marginLeft: 8,
  },
  buttonStack: {
    gap: 12,
    marginTop: SPACING.md,
    marginBottom: SPACING.xxl,
  },
});
