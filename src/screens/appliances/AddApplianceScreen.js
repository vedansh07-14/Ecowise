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
import { APPLIANCE_CATEGORIES, COMMON_BRANDS } from '../../constants/applianceCategories';
import { useAppliances } from '../../context/ApplianceContext';

export default function AddApplianceScreen({ navigation }) {
  const { addAppliance } = useAppliances();

  const [name, setName] = useState('');
  const [brand, setBrand] = useState('Samsung');
  const [category, setCategory] = useState('air_conditioner');
  const [room, setRoom] = useState('Living Room');
  const [watts, setWatts] = useState('1400');
  const [waterLiters, setWaterLiters] = useState('');
  const [starRating, setStarRating] = useState(5);
  const [imageUri, setImageUri] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const handleSave = async () => {
    const newErrors = {};
    if (!name.trim()) {
      newErrors.name = 'Please provide an appliance name (e.g. Master AC)';
    }
    if (!watts || isNaN(watts) || parseInt(watts, 10) <= 0) {
      newErrors.watts = 'Please provide a valid rated wattage in Watts';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setIsSaving(true);
      const catObj = APPLIANCE_CATEGORIES[Object.keys(APPLIANCE_CATEGORIES).find(k => APPLIANCE_CATEGORIES[k].id === category)] || {};
      await addAppliance({
        name: name.trim(),
        brand,
        category,
        room,
        powerRating: Number(watts),
        waterConsumption: waterLiters ? Number(waterLiters) : null,
        starRating,
        imageUri,
        icon: catObj.icon || 'cube-outline',
        mode: 'Eco-Saver',
        isActive: true,
      });

      Alert.alert('Appliance Added', `${name} has been added to your smart home fleet.`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to save appliance to storage.');
    } finally {
      setIsSaving(false);
    }
  };

  const isWaterAppliance =
    category === 'washing_machine' ||
    category === 'desert_cooler' ||
    category === 'dishwasher' ||
    category === 'ro_purifier';

  return (
    <ScreenContainer>
      <AppHeader
        title="Add Appliance"
        subtitle="Universal multi-brand hardware setup"
        badgeText="NEW DEVICE"
        onBack={() => navigation.goBack()}
      />

      {/* Appliance Camera / Gallery Photo Picker */}
      <ApplianceImagePicker
        imageUri={imageUri}
        onImageSelected={setImageUri}
        onImageRemoved={() => setImageUri(null)}
      />

      {/* Main Details Form */}
      <CustomTextInput
        label="Appliance Name"
        value={name}
        onChangeText={(text) => {
          setName(text);
          setErrors((prev) => ({ ...prev, name: undefined }));
        }}
        placeholder="e.g. Dual Inverter 1.5T AC"
        leftIcon="hardware-chip-outline"
        errorText={errors.name}
      />

      {/* Brand Selection */}
      <Text style={styles.groupLabel}>Manufacturer Brand</Text>
      <View style={styles.pillsWrap}>
        {COMMON_BRANDS.slice(0, 8).map((b) => {
          const isSelected = brand === b;
          return (
            <Pressable
              key={b}
              onPress={() => setBrand(b)}
              style={[
                styles.brandPill,
                isSelected && styles.brandPillActive,
              ]}
            >
              <Text
                style={[
                  styles.brandPillText,
                  isSelected && styles.brandPillTextActive,
                ]}
              >
                {b}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Category Selection */}
      <Text style={styles.groupLabel}>Appliance Category</Text>
      <View style={styles.pillsWrap}>
        {Object.values(APPLIANCE_CATEGORIES).map((cat) => {
          const isSelected = category === cat.id;
          return (
            <Pressable
              key={cat.id}
              onPress={() => {
                setCategory(cat.id);
                setWatts(String(cat.defaultWatts));
                if (cat.defaultWaterLiters) {
                  setWaterLiters(String(cat.defaultWaterLiters));
                }
              }}
              style={[
                styles.catPill,
                isSelected && styles.catPillActive,
              ]}
            >
              <Ionicons
                name={cat.icon}
                size={14}
                color={isSelected ? COLORS.textInverse : COLORS.forestDeep}
                style={styles.catIcon}
              />
              <Text
                style={[
                  styles.catPillText,
                  isSelected && styles.catPillTextActive,
                ]}
              >
                {cat.shortName}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Room Assignment */}
      <Text style={styles.groupLabel}>Room / Location</Text>
      <View style={styles.pillsWrap}>
        {['Living Room', 'Master Bed', 'Bedroom 2', 'Kitchen', 'Utility Area', 'Balcony'].map((r) => {
          const isSelected = room === r;
          return (
            <Pressable
              key={r}
              onPress={() => setRoom(r)}
              style={[
                styles.roomPill,
                isSelected && styles.roomPillActive,
              ]}
            >
              <Text
                style={[
                  styles.roomPillText,
                  isSelected && styles.roomPillTextActive,
                ]}
              >
                {r}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* BEE Star Rating */}
      <Text style={styles.groupLabel}>BEE Energy Star Rating</Text>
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
        <Text style={styles.starsCountText}>{starRating} Star Efficiency</Text>
      </View>

      {/* Power Metric */}
      <CustomTextInput
        label="Operating Power Draw"
        value={watts}
        onChangeText={(text) => {
          setWatts(text);
          setErrors((prev) => ({ ...prev, watts: undefined }));
        }}
        placeholder="e.g. 1400"
        keyboardType="numeric"
        leftIcon="flash-outline"
        suffix="Watts"
        helperText="Used to compute hourly kWh consumption and financial cost"
        errorText={errors.watts}
      />

      {/* Conditional Water Metric */}
      {isWaterAppliance && (
        <CustomTextInput
          label="Water Consumption"
          value={waterLiters}
          onChangeText={setWaterLiters}
          placeholder="e.g. 55"
          keyboardType="numeric"
          leftIcon="water-outline"
          suffix="Liters / cycle"
          helperText="Water consumption per operational run"
        />
      )}

      {/* Save Button */}
      <View style={styles.saveContainer}>
        <AppButton
          title="Save to Connected Fleet"
          icon="checkmark-circle-outline"
          variant="primary"
          size="lg"
          loading={isSaving}
          onPress={handleSave}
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
  pillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SPACING.md,
  },
  brandPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  brandPillActive: {
    backgroundColor: COLORS.forestDeep,
    borderColor: COLORS.forestDeep,
  },
  brandPillText: {
    fontSize: 12,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textSecondary,
  },
  brandPillTextActive: {
    color: COLORS.textInverse,
  },
  catPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  catPillActive: {
    backgroundColor: COLORS.forestPrimary,
    borderColor: COLORS.forestPrimary,
  },
  catIcon: {
    marginRight: 5,
  },
  catPillText: {
    fontSize: 12,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textSecondary,
  },
  catPillTextActive: {
    color: COLORS.textInverse,
  },
  roomPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  roomPillActive: {
    backgroundColor: COLORS.emerald,
    borderColor: COLORS.emerald,
  },
  roomPillText: {
    fontSize: 12,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textSecondary,
  },
  roomPillTextActive: {
    color: COLORS.textInverse,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: SPACING.md,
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
  saveContainer: {
    marginTop: SPACING.md,
    marginBottom: SPACING.xxl,
  },
});
