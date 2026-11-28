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
import ApplianceImagePicker from '../../components/common/ApplianceImagePicker';
import { useAppliances } from '../../context/ApplianceContext';

export default function EditApplianceScreen({ route, navigation }) {
  const { applianceId } = route.params || {};
  const { appliances, editAppliance, deleteAppliance } = useAppliances();

  const targetAppliance =
    appliances.find((item) => item.id === applianceId) || appliances[0] || {};

  const [name, setName] = useState(targetAppliance.name || '');
  const [room, setRoom] = useState(targetAppliance.room || 'Living Room');
  const [watts, setWatts] = useState(String(targetAppliance.watts || targetAppliance.powerRating || 1000));
  const [dailyHours, setDailyHours] = useState(String(targetAppliance.operatingHours || 4));
  const [starRating, setStarRating] = useState(targetAppliance.starRating || 5);
  const [imageUri, setImageUri] = useState(targetAppliance.imageUri || null);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const handleSave = async () => {
    if (!name.trim()) {
      setErrors({ name: 'Name cannot be empty' });
      return;
    }
    if (!watts || isNaN(watts) || parseInt(watts, 10) <= 0) {
      setErrors({ watts: 'Watts must be a valid number' });
      return;
    }

    try {
      setIsSaving(true);
      await editAppliance(targetAppliance.id, {
        name: name.trim(),
        room: room.trim(),
        powerRating: Number(watts),
        watts: Number(watts),
        operatingHours: Number(dailyHours || 4),
        starRating,
        imageUri,
      });

      Alert.alert('Appliance Updated', `${name} specifications saved.`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to update appliance.');
    } finally {
      setIsSaving(false);
    }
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
          onPress: async () => {
            await deleteAppliance(targetAppliance.id);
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
        subtitle={`${targetAppliance.brand || 'Brand'} • ${targetAppliance.category || 'Category'}`}
        badgeText="SETTINGS"
        onBack={() => navigation.goBack()}
      />

      {/* Appliance Image Picker */}
      <ApplianceImagePicker
        imageUri={imageUri}
        onImageSelected={setImageUri}
        onImageRemoved={() => setImageUri(null)}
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
          loading={isSaving}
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
