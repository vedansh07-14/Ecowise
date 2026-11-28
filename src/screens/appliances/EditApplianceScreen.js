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

  const category = (targetAppliance.category || 'air_conditioner').toLowerCase();

  const [name, setName] = useState(targetAppliance.name || '');
  const [room, setRoom] = useState(targetAppliance.room || 'Living Room');
  const [watts, setWatts] = useState(
    targetAppliance.watts || targetAppliance.powerRating ? String(targetAppliance.watts || targetAppliance.powerRating) : ''
  );
  const [dailyHours, setDailyHours] = useState(
    targetAppliance.operatingHours !== undefined && targetAppliance.operatingHours !== null
      ? String(targetAppliance.operatingHours)
      : ''
  );
  const [starRating, setStarRating] = useState(
    targetAppliance.starRating !== undefined && targetAppliance.starRating !== null
      ? Number(targetAppliance.starRating)
      : null
  );
  const [imageUri, setImageUri] = useState(targetAppliance.imageUri || null);

  // Category specific state
  const [annualKwh, setAnnualKwh] = useState(targetAppliance.annualKwh ? String(targetAppliance.annualKwh) : '');
  const [refrigeratorType, setRefrigeratorType] = useState(targetAppliance.refrigeratorType || 'frost_free');
  const [isInverter, setIsInverter] = useState(
    targetAppliance.isInverter !== undefined ? Boolean(targetAppliance.isInverter) : true
  );
  const [tonnage, setTonnage] = useState(targetAppliance.tonnage ? String(targetAppliance.tonnage) : '1.5');
  const [operatingDaysPerMonth, setOperatingDaysPerMonth] = useState(
    targetAppliance.operatingDaysPerMonth ? String(targetAppliance.operatingDaysPerMonth) : '30'
  );
  const [kwhPerCycle, setKwhPerCycle] = useState(targetAppliance.kwhPerCycle ? String(targetAppliance.kwhPerCycle) : '');
  const [waterPerCycle, setWaterPerCycle] = useState(
    targetAppliance.waterPerCycle ? String(targetAppliance.waterPerCycle) : ''
  );
  const [cyclesPerWeek, setCyclesPerWeek] = useState(
    targetAppliance.cyclesPerWeek ? String(targetAppliance.cyclesPerWeek) : ''
  );
  const [washType, setWashType] = useState(targetAppliance.washType || 'front_load');
  const [waterLitersPerHour, setWaterLitersPerHour] = useState(
    targetAppliance.waterLitersPerHour ? String(targetAppliance.waterLitersPerHour) : ''
  );
  const [tankCapacityLiters, setTankCapacityLiters] = useState(
    targetAppliance.tankCapacityLiters ? String(targetAppliance.tankCapacityLiters) : ''
  );

  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const handleSave = async () => {
    if (!name.trim()) {
      setErrors({ name: 'Name cannot be empty' });
      return;
    }

    try {
      setIsSaving(true);
      const updates = {
        name: name.trim(),
        room: room.trim(),
        powerRating: watts ? Number(watts) : null,
        watts: watts ? Number(watts) : null,
        operatingHours: dailyHours ? Number(dailyHours) : null,
        starRating,
        imageUri,
      };

      if (category === 'refrigerator') {
        updates.annualKwh = annualKwh ? Number(annualKwh) : null;
        updates.refrigeratorType = refrigeratorType;
      } else if (category === 'air_conditioner') {
        updates.isInverter = Boolean(isInverter);
        updates.tonnage = tonnage ? Number(tonnage) : 1.5;
        updates.operatingDaysPerMonth = operatingDaysPerMonth ? Number(operatingDaysPerMonth) : 30;
      } else if (category === 'washing_machine') {
        updates.kwhPerCycle = kwhPerCycle ? Number(kwhPerCycle) : null;
        updates.waterPerCycle = waterPerCycle ? Number(waterPerCycle) : null;
        updates.cyclesPerWeek = cyclesPerWeek ? Number(cyclesPerWeek) : null;
        updates.washType = washType;
      } else if (category === 'desert_cooler') {
        updates.waterLitersPerHour = waterLitersPerHour ? Number(waterLitersPerHour) : null;
        updates.tankCapacityLiters = tankCapacityLiters ? Number(tankCapacityLiters) : null;
        updates.operatingDaysPerMonth = operatingDaysPerMonth ? Number(operatingDaysPerMonth) : 30;
      }

      await editAppliance(targetAppliance.id, updates);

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
        placeholder="e.g. 1500"
        keyboardType="numeric"
        leftIcon="flash-outline"
        suffix="Watts"
        errorText={errors.watts}
      />

      <CustomTextInput
        label="Average Daily Operating Hours"
        value={dailyHours}
        onChangeText={setDailyHours}
        placeholder="Hours per day"
        keyboardType="numeric"
        leftIcon="time-outline"
        suffix="Hours / day"
      />

      {/* Category Specific Technical Details */}
      {category === 'refrigerator' && (
        <View style={styles.categoryCard}>
          <Text style={styles.categoryCardTitle}>Refrigerator Specifics</Text>
          <CustomTextInput
            label="Annual Energy Consumption (from BEE Label)"
            value={annualKwh}
            onChangeText={setAnnualKwh}
            placeholder="e.g. 210"
            keyboardType="numeric"
            leftIcon="speedometer-outline"
            suffix="kWh/yr"
          />
          <Text style={styles.subGroupLabel}>Defrost Mechanism</Text>
          <View style={styles.pillsRow}>
            {['frost_free', 'direct_cool'].map((type) => (
              <Pressable
                key={type}
                style={[
                  styles.pillOption,
                  refrigeratorType === type && styles.pillOptionSelected,
                ]}
                onPress={() => setRefrigeratorType(type)}
              >
                <Text
                  style={[
                    styles.pillOptionText,
                    refrigeratorType === type && styles.pillOptionTextSelected,
                  ]}
                >
                  {type === 'frost_free' ? 'Frost-Free' : 'Direct Cool'}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      {category === 'air_conditioner' && (
        <View style={styles.categoryCard}>
          <Text style={styles.categoryCardTitle}>Air Conditioner Specifics</Text>
          <Text style={styles.subGroupLabel}>Compressor Inverter Technology</Text>
          <View style={styles.pillsRow}>
            {[
              { label: 'Inverter (65% avg load)', val: true },
              { label: 'Non-Inverter (Fixed)', val: false },
            ].map((opt) => (
              <Pressable
                key={opt.label}
                style={[
                  styles.pillOption,
                  isInverter === opt.val && styles.pillOptionSelected,
                ]}
                onPress={() => setIsInverter(opt.val)}
              >
                <Text
                  style={[
                    styles.pillOptionText,
                    isInverter === opt.val && styles.pillOptionTextSelected,
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.subGroupLabel}>Cooling Capacity</Text>
          <View style={styles.pillsRow}>
            {['1.0', '1.5', '2.0'].map((ton) => (
              <Pressable
                key={ton}
                style={[
                  styles.pillOption,
                  tonnage === ton && styles.pillOptionSelected,
                ]}
                onPress={() => setTonnage(ton)}
              >
                <Text
                  style={[
                    styles.pillOptionText,
                    tonnage === ton && styles.pillOptionTextSelected,
                  ]}
                >
                  {ton} Ton
                </Text>
              </Pressable>
            ))}
          </View>
          <CustomTextInput
            label="Operating Days per Month"
            value={operatingDaysPerMonth}
            onChangeText={setOperatingDaysPerMonth}
            placeholder="e.g. 30"
            keyboardType="numeric"
            leftIcon="calendar-outline"
            suffix="Days/mo"
          />
        </View>
      )}

      {category === 'washing_machine' && (
        <View style={styles.categoryCard}>
          <Text style={styles.categoryCardTitle}>Washing Machine Specifics</Text>
          <CustomTextInput
            label="Energy Consumption per Cycle"
            value={kwhPerCycle}
            onChangeText={setKwhPerCycle}
            placeholder="e.g. 0.85"
            keyboardType="numeric"
            leftIcon="flash-outline"
            suffix="kWh/cycle"
          />
          <CustomTextInput
            label="Water Consumption per Cycle"
            value={waterPerCycle}
            onChangeText={setWaterPerCycle}
            placeholder="e.g. 52"
            keyboardType="numeric"
            leftIcon="water-outline"
            suffix="Liters/cycle"
          />
          <CustomTextInput
            label="Wash Cycles per Week"
            value={cyclesPerWeek}
            onChangeText={setCyclesPerWeek}
            placeholder="e.g. 4"
            keyboardType="numeric"
            leftIcon="repeat-outline"
            suffix="Cycles/wk"
          />
          <Text style={styles.subGroupLabel}>Machine Type</Text>
          <View style={styles.pillsRow}>
            {[
              { label: 'Front Load', val: 'front_load' },
              { label: 'Top Load', val: 'top_load' },
            ].map((opt) => (
              <Pressable
                key={opt.val}
                style={[
                  styles.pillOption,
                  washType === opt.val && styles.pillOptionSelected,
                ]}
                onPress={() => setWashType(opt.val)}
              >
                <Text
                  style={[
                    styles.pillOptionText,
                    washType === opt.val && styles.pillOptionTextSelected,
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      {category === 'desert_cooler' && (
        <View style={styles.categoryCard}>
          <Text style={styles.categoryCardTitle}>Desert Air Cooler Specifics</Text>
          <CustomTextInput
            label="Evaporative Water Rate (Optional)"
            value={waterLitersPerHour}
            onChangeText={setWaterLitersPerHour}
            placeholder="e.g. 6.5 (leave empty if unmeasured)"
            keyboardType="numeric"
            leftIcon="water-outline"
            suffix="L/hr"
          />
          <CustomTextInput
            label="Tank Capacity (Optional)"
            value={tankCapacityLiters}
            onChangeText={setTankCapacityLiters}
            placeholder="e.g. 55"
            keyboardType="numeric"
            leftIcon="beaker-outline"
            suffix="Liters"
          />
          <CustomTextInput
            label="Operating Days per Month"
            value={operatingDaysPerMonth}
            onChangeText={setOperatingDaysPerMonth}
            placeholder="e.g. 30"
            keyboardType="numeric"
            leftIcon="calendar-outline"
            suffix="Days/mo"
          />
        </View>
      )}

      <Text style={styles.groupLabel}>BEE Star Rating</Text>
      <View style={styles.starsRow}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Pressable
            key={star}
            onPress={() => setStarRating(starRating === star ? null : star)}
            style={styles.starTouch}
          >
            <Ionicons
              name={starRating && star <= starRating ? 'star' : 'star-outline'}
              size={26}
              color={starRating && star <= starRating ? COLORS.solarAmberVibrant : COLORS.borderLight}
            />
          </Pressable>
        ))}
        <Text style={styles.starsCountText}>{starRating ? `${starRating} Star Rating` : 'Unrated'}</Text>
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
  categoryCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.md,
  },
  categoryCardTitle: {
    fontSize: TYPOGRAPHY.sizes.xs + 1,
    fontWeight: TYPOGRAPHY.weights.heavy,
    color: COLORS.forestMid,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: SPACING.sm,
  },
  subGroupLabel: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textSecondary,
    marginBottom: 6,
    marginTop: 4,
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SPACING.md,
  },
  pillOption: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    backgroundColor: COLORS.cardBg,
  },
  pillOptionSelected: {
    backgroundColor: COLORS.forestPrimary,
    borderColor: COLORS.forestPrimary,
  },
  pillOptionText: {
    fontSize: TYPOGRAPHY.sizes.xs,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textSecondary,
  },
  pillOptionTextSelected: {
    color: COLORS.textInverse,
  },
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
