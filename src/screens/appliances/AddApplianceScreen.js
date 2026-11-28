import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  ScrollView,
  Alert,
  ActivityIndicator,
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
import { useSettings } from '../../context/SettingsContext';
import { searchCatalogue, APPLIANCE_CATALOGUE } from '../../data/applianceCatalogue';
import { ocrEngine, SAMPLE_APPLIANCE_LABELS } from '../../services/ocr/ocrEngine';
import { parseApplianceLabel } from '../../services/ocr/labelParser';
import { calculateDailyEnergy, calculateEnergyCost } from '../../utils/calculations/energy';
import { calculateDailyWater } from '../../utils/calculations/water';

export default function AddApplianceScreen({ navigation }) {
  const { addAppliance } = useAppliances();
  const { settings } = useSettings();

  // Wizard state: 'specs' (Step 1) or 'usage' (Step 2)
  const [step, setStep] = useState('specs');

  // Input Pathway Mode: 'scan' | 'search' | 'manual'
  const [onboardingMode, setOnboardingMode] = useState('manual');

  // Specifications State
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('Godrej');
  const [category, setCategory] = useState('air_conditioner');
  const [model, setModel] = useState('');
  const [watts, setWatts] = useState('1250');
  const [waterLiters, setWaterLiters] = useState('');
  const [starRating, setStarRating] = useState(5);
  const [annualKwh, setAnnualKwh] = useState('');
  const [imageUri, setImageUri] = useState(null);
  const [powerRatingSource, setPowerRatingSource] = useState('manual_entry');
  const [specSource, setSpecSource] = useState({ type: 'manual' });

  // OCR state
  const [isScanning, setIsScanning] = useState(false);
  const [ocrStatusMessage, setOcrStatusMessage] = useState('');
  const [ocrConfidence, setOcrConfidence] = useState(null);
  const [showSamplePicker, setShowSamplePicker] = useState(false);

  // Catalogue Search state
  const [catalogueQuery, setCatalogueQuery] = useState('');
  const [catalogueCategoryFilter, setCatalogueCategoryFilter] = useState('All');
  const [searchResults, setSearchResults] = useState(
    APPLIANCE_CATALOGUE.slice(0, 5) // Show Godrej models upfront
  );

  // Step 2: Usage profile state
  const [room, setRoom] = useState('Living Room');
  const [operatingHours, setOperatingHours] = useState('6');
  const [acTargetTemp, setAcTargetTemp] = useState('24');
  const [washCyclesPerWeek, setWashCyclesPerWeek] = useState('4');
  const [isColdWash, setIsColdWash] = useState(true);
  const [hasVentilation, setHasVentilation] = useState(true);
  const [coolerOperatingHours, setCoolerOperatingHours] = useState('8');

  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});

  // -------------------------------------------------------------
  // CATALOGUE SEARCH LOGIC
  // -------------------------------------------------------------
  const handleCatalogueSearch = (text) => {
    setCatalogueQuery(text);
    const results = searchCatalogue(text, catalogueCategoryFilter);
    setSearchResults(results);
  };

  const handleCatalogueCategorySelect = (cat) => {
    setCatalogueCategoryFilter(cat);
    const results = searchCatalogue(catalogueQuery, cat);
    setSearchResults(results);
  };

  const handleSelectCatalogueItem = (item) => {
    setName(item.name);
    setBrand(item.brand);
    setModel(item.model);
    setCategory(item.category);
    setWatts(String(item.powerRating || 1000));
    setStarRating(item.starRating || 5);
    if (item.annualEnergyConsumption) {
      setAnnualKwh(String(item.annualEnergyConsumption));
    }
    if (item.waterConsumption) {
      setWaterLiters(String(item.waterConsumption));
    } else {
      setWaterLiters('');
    }
    setPowerRatingSource('manufacturer_catalogue');
    setSpecSource({
      type: 'catalogue',
      source: item.source,
      verificationDate: item.verificationDate,
      model: item.model,
    });
    Alert.alert(
      'Specifications Auto-Populated',
      `Loaded verified ${item.brand} ${item.model} hardware specifications from official BEE database.`
    );
  };

  // -------------------------------------------------------------
  // SMART OCR SCAN LOGIC
  // -------------------------------------------------------------
  const handleOcrCameraScan = async () => {
    try {
      setIsScanning(true);
      setOcrStatusMessage('Opening high-resolution camera...');
      const imageResult = await ocrEngine.captureLabelImage();

      if (imageResult.cancelled) {
        setIsScanning(false);
        setOcrStatusMessage('');
        return;
      }

      setImageUri(imageResult.uri);
      setOcrStatusMessage('Analyzing label image...');

      const ocrResult = await ocrEngine.recognizeTextFromImage(imageResult.uri);

      if (ocrResult.isNativeOcr && ocrResult.rawText) {
        applyParsedOcr(ocrResult.rawText);
      } else {
        // Expo Go environment: native ML Kit is not compiled into Expo Go binary
        setIsScanning(false);
        Alert.alert(
          'Hardware Photo Captured',
          'Photo saved to device storage.\n\nNote: On-device native Google ML Kit OCR requires a custom development build (npx expo run:android). In Expo Go, you can test verified sample Indian appliance labels or manually adjust recognized fields.',
          [
            { text: 'Use Test Label', onPress: () => setShowSamplePicker(true) },
            { text: 'Keep Photo & Enter Specs', style: 'cancel' },
          ]
        );
      }
    } catch (err) {
      Alert.alert('Scan Failed', err.message || 'Unable to scan label');
    } finally {
      setIsScanning(false);
      setOcrStatusMessage('');
    }
  };

  const handleOcrGalleryPick = async () => {
    try {
      setIsScanning(true);
      setOcrStatusMessage('Selecting label photo from gallery...');
      const imageResult = await ocrEngine.pickLabelImage();

      if (imageResult.cancelled) {
        setIsScanning(false);
        setOcrStatusMessage('');
        return;
      }

      setImageUri(imageResult.uri);
      const ocrResult = await ocrEngine.recognizeTextFromImage(imageResult.uri);

      if (ocrResult.isNativeOcr && ocrResult.rawText) {
        applyParsedOcr(ocrResult.rawText);
      } else {
        setIsScanning(false);
        Alert.alert(
          'Label Photo Selected',
          'Photo linked to appliance.\n\nChoose a verified Indian BEE label preset below or enter specs directly.',
          [
            { text: 'Select Label Preset', onPress: () => setShowSamplePicker(true) },
            { text: 'OK', style: 'cancel' },
          ]
        );
      }
    } catch (err) {
      Alert.alert('Gallery Selection Failed', err.message);
    } finally {
      setIsScanning(false);
      setOcrStatusMessage('');
    }
  };

  const applyParsedOcr = (rawText, labelName = 'OCR Label Scan') => {
    const parsed = parseApplianceLabel(rawText);

    if (parsed.brand) setBrand(parsed.brand);
    if (parsed.model) setModel(parsed.model);
    if (parsed.category) setCategory(parsed.category);
    if (parsed.powerRating) setWatts(String(parsed.powerRating));
    if (parsed.starRating) setStarRating(parsed.starRating);
    if (parsed.annualEnergyConsumption) setAnnualKwh(String(parsed.annualEnergyConsumption));
    if (parsed.waterConsumption) setWaterLiters(String(parsed.waterConsumption));

    const defaultTitle = `${parsed.brand || 'Smart'} ${parsed.model || 'Appliance'}`;
    setName(defaultTitle);

    setPowerRatingSource('ocr_confirmed');
    setOcrConfidence(parsed.confidence);
    setSpecSource({
      type: 'ocr',
      labelName,
      overallConfidence: parsed.confidence.overallScore,
      voltage: parsed.voltage,
      ratedCurrent: parsed.ratedCurrent,
    });

    Alert.alert(
      'Label Analyzed Successfully',
      `Extracted: ${parsed.brand || ''} ${parsed.model || ''}\nPower Draw: ${parsed.powerRating || 'Unknown'} W\nStar Rating: ${parsed.starRating || 'N/A'} Stars\nConfidence Score: ${parsed.confidence.overallScore}%`
    );
  };

  // -------------------------------------------------------------
  // VALIDATION & STEP ADVANCEMENT
  // -------------------------------------------------------------
  const validateStep1 = () => {
    const newErrors = {};
    if (!name.trim()) {
      newErrors.name = 'Please provide an appliance name (e.g. Master Bedroom AC)';
    }
    if (!watts || isNaN(watts) || parseInt(watts, 10) <= 0) {
      newErrors.watts = 'Please provide a valid rated wattage in Watts';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleProceedToUsage = () => {
    if (validateStep1()) {
      setStep('usage');
    }
  };

  // -------------------------------------------------------------
  // SAVE APPLIANCE
  // -------------------------------------------------------------
  const handleSaveAppliance = async () => {
    try {
      setIsSaving(true);
      const catObj =
        APPLIANCE_CATEGORIES[
          Object.keys(APPLIANCE_CATEGORIES).find((k) => APPLIANCE_CATEGORIES[k].id === category)
        ] || {};

      let effectiveDailyHours = Number(operatingHours) || 4;
      if (category === 'washing_machine') {
        // Average wash cycle ~0.75h * washCyclesPerWeek / 7
        effectiveDailyHours = Number(((Number(washCyclesPerWeek) || 4) * 0.75) / 7).toFixed(2);
      } else if (category === 'desert_cooler') {
        effectiveDailyHours = Number(coolerOperatingHours) || 8;
      }

      await addAppliance({
        name: name.trim(),
        brand,
        model: model.trim() || 'Standard Model',
        category,
        room,
        powerRating: Number(watts),
        operatingHours: Number(effectiveDailyHours),
        waterConsumption: waterLiters ? Number(waterLiters) : null,
        starRating,
        imageUri,
        icon: catObj.icon || 'cube-outline',
        mode: 'Eco-Saver',
        isActive: true,
        powerRatingSource,
        specSource,
        annualEnergyConsumption: annualKwh ? Number(annualKwh) : null,
        recommendedTemp: category === 'air_conditioner' ? `${acTargetTemp}°C` : null,
        hasVentilation: category === 'refrigerator' ? hasVentilation : true,
        isColdWash: category === 'washing_machine' ? isColdWash : false,
      });

      Alert.alert(
        'Appliance Added Successfully',
        `${name} has been enrolled into your EcoWise smart energy & water monitoring fleet.`,
        [{ text: 'View Fleet', onPress: () => navigation.goBack() }]
      );
    } catch (err) {
      Alert.alert('Save Error', err.message || 'Failed to save appliance');
    } finally {
      setIsSaving(false);
    }
  };

  const isWaterAppliance =
    category === 'washing_machine' ||
    category === 'desert_cooler' ||
    category === 'dishwasher' ||
    category === 'ro_purifier';

  // Instant calculation preview for Step 2
  const previewWatts = Number(watts) || 1000;
  const previewHours =
    category === 'washing_machine'
      ? ((Number(washCyclesPerWeek) || 4) * 0.75) / 7
      : category === 'desert_cooler'
      ? Number(coolerOperatingHours) || 8
      : Number(operatingHours) || 6;
  const previewDailyKwh = calculateDailyEnergy(previewWatts, previewHours);
  const previewMonthlyKwh = (previewDailyKwh * 30).toFixed(1);
  const tariff = settings?.electricityTariff || 8.5;
  const previewMonthlyCost = (calculateEnergyCost(previewDailyKwh, tariff) * 30).toFixed(0);

  const previewWaterRate = Number(waterLiters) || 0;
  const previewDailyWater =
    category === 'washing_machine'
      ? calculateDailyWater(previewWaterRate, (Number(washCyclesPerWeek) || 4) / 7)
      : calculateDailyWater(previewWaterRate, previewHours);
  const previewMonthlyWater = (previewDailyWater * 30).toFixed(0);

  return (
    <ScreenContainer>
      <AppHeader
        title="Add Appliance"
        subtitle={
          step === 'specs'
            ? 'Step 1 of 2: Hardware Specifications'
            : 'Step 2 of 2: Usage Profile & Habits'
        }
        badgeText={step === 'specs' ? 'HARDWARE SETUP' : 'USAGE HABITS'}
        onBack={() => {
          if (step === 'usage') {
            setStep('specs');
          } else {
            navigation.goBack();
          }
        }}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* STEP PROGRESS INDICATOR */}
        <View style={styles.stepperContainer}>
          <Pressable
            onPress={() => setStep('specs')}
            style={[styles.stepItem, step === 'specs' && styles.stepItemActive]}
          >
            <View style={[styles.stepBadge, step === 'specs' && styles.stepBadgeActive]}>
              <Text style={[styles.stepBadgeText, step === 'specs' && styles.stepBadgeTextActive]}>
                1
              </Text>
            </View>
            <Text style={[styles.stepLabel, step === 'specs' && styles.stepLabelActive]}>
              Specifications
            </Text>
          </Pressable>

          <View style={styles.stepConnector} />

          <Pressable
            onPress={() => validateStep1() && setStep('usage')}
            style={[styles.stepItem, step === 'usage' && styles.stepItemActive]}
          >
            <View style={[styles.stepBadge, step === 'usage' && styles.stepBadgeActive]}>
              <Text style={[styles.stepBadgeText, step === 'usage' && styles.stepBadgeTextActive]}>
                2
              </Text>
            </View>
            <Text style={[styles.stepLabel, step === 'usage' && styles.stepLabelActive]}>
              Usage Habits
            </Text>
          </Pressable>
        </View>

        {/* ========================================================= */}
        {/* STEP 1: SPECIFICATIONS & ONBOARDING METHOD                */}
        {/* ========================================================= */}
        {step === 'specs' && (
          <View>
            {/* THREE ONBOARDING METHOD TABS */}
            <Text style={styles.sectionHeading}>Choose Onboarding Method</Text>
            <View style={styles.methodSelector}>
              <Pressable
                onPress={() => setOnboardingMode('scan')}
                style={[
                  styles.methodTab,
                  onboardingMode === 'scan' && styles.methodTabActive,
                ]}
              >
                <Ionicons
                  name="scan-outline"
                  size={18}
                  color={onboardingMode === 'scan' ? COLORS.primaryGreen : COLORS.textMuted}
                />
                <Text
                  style={[
                    styles.methodTabText,
                    onboardingMode === 'scan' && styles.methodTabTextActive,
                  ]}
                >
                  Smart Scan
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setOnboardingMode('search')}
                style={[
                  styles.methodTab,
                  onboardingMode === 'search' && styles.methodTabActive,
                ]}
              >
                <Ionicons
                  name="search-outline"
                  size={18}
                  color={onboardingMode === 'search' ? COLORS.primaryGreen : COLORS.textMuted}
                />
                <Text
                  style={[
                    styles.methodTabText,
                    onboardingMode === 'search' && styles.methodTabTextActive,
                  ]}
                >
                  Smart Search
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setOnboardingMode('manual')}
                style={[
                  styles.methodTab,
                  onboardingMode === 'manual' && styles.methodTabActive,
                ]}
              >
                <Ionicons
                  name="create-outline"
                  size={18}
                  color={onboardingMode === 'manual' ? COLORS.primaryGreen : COLORS.textMuted}
                />
                <Text
                  style={[
                    styles.methodTabText,
                    onboardingMode === 'manual' && styles.methodTabTextActive,
                  ]}
                >
                  Manual Setup
                </Text>
              </Pressable>
            </View>

            {/* METHOD A: SMART SCAN INTERFACE */}
            {onboardingMode === 'scan' && (
              <View style={styles.scanCard}>
                <View style={styles.scanHeader}>
                  <Ionicons name="camera-reverse" size={24} color={COLORS.primaryGreen} />
                  <View style={{ marginLeft: 10, flex: 1 }}>
                    <Text style={styles.scanTitle}>BEE Label & Rating Plate OCR</Text>
                    <Text style={styles.scanSubtitle}>
                      Capture camera photo of the energy star label or hardware plate
                    </Text>
                  </View>
                </View>

                {isScanning ? (
                  <View style={styles.scanningBox}>
                    <ActivityIndicator size="large" color={COLORS.primaryGreen} />
                    <Text style={styles.scanningText}>{ocrStatusMessage}</Text>
                  </View>
                ) : (
                  <View style={styles.scanActionsRow}>
                    <Pressable
                      onPress={handleOcrCameraScan}
                      style={[styles.scanBtn, styles.scanBtnPrimary]}
                    >
                      <Ionicons name="camera" size={18} color={COLORS.textInverse} />
                      <Text style={styles.scanBtnTextPrimary}>Camera Scan</Text>
                    </Pressable>

                    <Pressable
                      onPress={handleOcrGalleryPick}
                      style={[styles.scanBtn, styles.scanBtnSecondary]}
                    >
                      <Ionicons name="images" size={18} color={COLORS.forestDeep} />
                      <Text style={styles.scanBtnTextSecondary}>From Gallery</Text>
                    </Pressable>
                  </View>
                )}

                {/* Sample Label Picker for Testing & Demonstration */}
                <Pressable
                  onPress={() => setShowSamplePicker(!showSamplePicker)}
                  style={styles.sampleToggleBtn}
                >
                  <Ionicons
                    name={showSamplePicker ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color={COLORS.primaryGreen}
                  />
                  <Text style={styles.sampleToggleText}>
                    {showSamplePicker
                      ? 'Hide Verified Sample Labels'
                      : 'Test with Verified Indian BEE Labels'}
                  </Text>
                </Pressable>

                {showSamplePicker && (
                  <View style={styles.samplesList}>
                    {SAMPLE_APPLIANCE_LABELS.map((sample) => (
                      <Pressable
                        key={sample.id}
                        onPress={() => {
                          applyParsedOcr(sample.rawText, sample.name);
                          setShowSamplePicker(false);
                        }}
                        style={styles.sampleCard}
                      >
                        <View style={styles.sampleIconBox}>
                          <Ionicons name="pricetag" size={16} color={COLORS.primaryGreen} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.sampleName}>{sample.name}</Text>
                          <Text style={styles.sampleBrand}>{sample.brand} • BEE Standard</Text>
                        </View>
                        <Ionicons name="arrow-forward" size={16} color={COLORS.textMuted} />
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
            )}

            {/* METHOD B: SMART SEARCH INTERFACE */}
            {onboardingMode === 'search' && (
              <View style={styles.searchContainer}>
                <CustomTextInput
                  label="Search Verified Indian Catalogue"
                  value={catalogueQuery}
                  onChangeText={handleCatalogueSearch}
                  placeholder="e.g. Godrej Eon, Daikin FTKM, Symphony"
                  leftIcon="search-outline"
                  helperText="Prioritizes official BEE verified models & Godrej appliances"
                />

                {/* Category Quick Filter */}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.filterScroll}
                >
                  {['All', 'Refrigerator', 'Air Conditioner', 'Washing Machine', 'Desert Cooler'].map(
                    (filter) => {
                      const isSelected = catalogueCategoryFilter === filter;
                      return (
                        <Pressable
                          key={filter}
                          onPress={() => handleCatalogueCategorySelect(filter)}
                          style={[
                            styles.filterPill,
                            isSelected && styles.filterPillActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.filterPillText,
                              isSelected && styles.filterPillTextActive,
                            ]}
                          >
                            {filter}
                          </Text>
                        </Pressable>
                      );
                    }
                  )}
                </ScrollView>

                {/* Results List */}
                <View style={styles.resultsList}>
                  {searchResults.map((item) => (
                    <Pressable
                      key={item.id}
                      onPress={() => handleSelectCatalogueItem(item)}
                      style={styles.catalogueCard}
                    >
                      <View style={styles.catalogueBadgeRow}>
                        <View style={styles.brandBadge}>
                          <Text style={styles.brandBadgeText}>{item.brand}</Text>
                        </View>
                        <View style={styles.starsBadge}>
                          <Ionicons name="star" size={12} color={COLORS.solarAmberVibrant} />
                          <Text style={styles.starsBadgeText}>{item.starRating}★ BEE</Text>
                        </View>
                        <View style={styles.powerBadge}>
                          <Text style={styles.powerBadgeText}>{item.powerRating}W</Text>
                        </View>
                      </View>

                      <Text style={styles.catalogueName}>{item.name}</Text>
                      <Text style={styles.catalogueModel}>Model: {item.model}</Text>

                      <View style={styles.catalogueFooter}>
                        <Text style={styles.catalogueSource}>
                          ✓ Verified {item.verificationDate} • {item.coolingType || item.washType || 'Standard'}
                        </Text>
                        <Text style={styles.useSpecLink}>Use Specs →</Text>
                      </View>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}

            {/* SOURCE BADGE */}
            <View style={styles.sourceBadgeWrap}>
              <Ionicons
                name={
                  powerRatingSource === 'ocr_confirmed'
                    ? 'scan-circle'
                    : powerRatingSource === 'manufacturer_catalogue'
                    ? 'shield-checkmark'
                    : 'pencil'
                }
                size={16}
                color={
                  powerRatingSource === 'ocr_confirmed'
                    ? COLORS.solarAmberVibrant
                    : powerRatingSource === 'manufacturer_catalogue'
                    ? COLORS.primaryGreen
                    : COLORS.forestDeep
                }
              />
              <Text style={styles.sourceBadgeLabel}>
                Specification Source:{' '}
                <Text style={styles.sourceBadgeValue}>
                  {powerRatingSource === 'ocr_confirmed'
                    ? `OCR Camera Recognition ${ocrConfidence ? `(${ocrConfidence.overallScore}% Conf)` : ''}`
                    : powerRatingSource === 'manufacturer_catalogue'
                    ? 'Verified Manufacturer Catalogue (BEE Standard)'
                    : 'Manual Hardware Entry'}
                </Text>
              </Text>
            </View>

            {/* Appliance Camera / Gallery Photo Picker */}
            <ApplianceImagePicker
              imageUri={imageUri}
              onImageSelected={setImageUri}
              onImageRemoved={() => setImageUri(null)}
            />

            {/* Appliance Name */}
            <CustomTextInput
              label="Appliance Name"
              value={name}
              onChangeText={(text) => {
                setName(text);
                setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              placeholder="e.g. Master Bedroom Inverter AC"
              leftIcon="hardware-chip-outline"
              errorText={errors.name}
            />

            {/* Brand Selection */}
            <Text style={styles.groupLabel}>Manufacturer Brand</Text>
            <View style={styles.pillsWrap}>
              {['Godrej', ...COMMON_BRANDS.filter((b) => b !== 'Godrej')].slice(0, 8).map((b) => {
                const isSelected = brand === b;
                return (
                  <Pressable
                    key={b}
                    onPress={() => setBrand(b)}
                    style={[
                      styles.brandPill,
                      isSelected && styles.brandPillActive,
                      b === 'Godrej' && styles.godrejPill,
                    ]}
                  >
                    <Text
                      style={[
                        styles.brandPillText,
                        isSelected && styles.brandPillTextActive,
                        b === 'Godrej' && styles.godrejPillText,
                      ]}
                    >
                      {b} {b === 'Godrej' ? '★' : ''}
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
              <Text style={styles.starsCountText}>{starRating} Star Energy Tier</Text>
            </View>

            {/* Power Metric */}
            <CustomTextInput
              label="Operating Power Draw"
              value={watts}
              onChangeText={(text) => {
                setWatts(text);
                setErrors((prev) => ({ ...prev, watts: undefined }));
              }}
              placeholder="e.g. 1250"
              keyboardType="numeric"
              leftIcon="flash-outline"
              suffix="Watts"
              helperText="Active wattage draw used for hourly kWh calculation"
              errorText={errors.watts}
            />

            {/* Optional Annual Energy Consumption (from BEE Label) */}
            <CustomTextInput
              label="Annual Energy Consumption (BEE Tag)"
              value={annualKwh}
              onChangeText={setAnnualKwh}
              placeholder="e.g. 202"
              keyboardType="numeric"
              leftIcon="speedometer-outline"
              suffix="kWh / year"
              helperText="Direct from Bureau of Energy Efficiency star rating tag"
            />

            {/* Conditional Water Metric */}
            {isWaterAppliance && (
              <CustomTextInput
                label="Water Consumption"
                value={waterLiters}
                onChangeText={setWaterLiters}
                placeholder="e.g. 72"
                keyboardType="numeric"
                leftIcon="water-outline"
                suffix={category === 'washing_machine' ? 'L / cycle' : 'L / hour'}
                helperText={
                  category === 'washing_machine'
                    ? 'Total water per standard wash cycle'
                    : 'Evaporative water draw per operating hour'
                }
              />
            )}

            {/* Proceed to Step 2 Button */}
            <AppButton
              title="Next: Configure Usage Profile →"
              onPress={handleProceedToUsage}
              style={{ marginTop: SPACING.md, marginBottom: SPACING.xl }}
            />
          </View>
        )}

        {/* ========================================================= */}
        {/* STEP 2: USAGE PROFILE & HABITS                            */}
        {/* ========================================================= */}
        {step === 'usage' && (
          <View>
            {/* Room Assignment */}
            <Text style={styles.groupLabel}>Room / Location</Text>
            <View style={styles.pillsWrap}>
              {['Living Room', 'Master Bed', 'Bedroom 2', 'Kitchen', 'Utility Area', 'Balcony'].map(
                (r) => {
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
                }
              )}
            </View>

            {/* APPLIANCE-SPECIFIC USAGE INPUTS */}
            {category === 'air_conditioner' && (
              <View style={styles.usageCard}>
                <View style={styles.usageCardHeader}>
                  <Ionicons name="snow-outline" size={20} color={COLORS.primaryGreen} />
                  <Text style={styles.usageCardTitle}>Air Conditioner Usage Profile</Text>
                </View>

                <CustomTextInput
                  label="Daily Operating Hours"
                  value={operatingHours}
                  onChangeText={setOperatingHours}
                  placeholder="e.g. 8"
                  keyboardType="numeric"
                  leftIcon="time-outline"
                  suffix="hours / day"
                  helperText="Typical active cooling duration"
                />

                <CustomTextInput
                  label="Thermostat Setting"
                  value={acTargetTemp}
                  onChangeText={setAcTargetTemp}
                  placeholder="e.g. 24"
                  keyboardType="numeric"
                  leftIcon="thermometer-outline"
                  suffix="°C"
                  helperText="BEE recommends 24°C. Each 1°C increase saves ~6% electricity."
                />
              </View>
            )}

            {category === 'refrigerator' && (
              <View style={styles.usageCard}>
                <View style={styles.usageCardHeader}>
                  <Ionicons name="cube-outline" size={20} color={COLORS.primaryGreen} />
                  <Text style={styles.usageCardTitle}>Refrigerator Installation & Habits</Text>
                </View>

                <Pressable
                  onPress={() => setHasVentilation(!hasVentilation)}
                  style={styles.toggleRow}
                >
                  <View style={{ flex: 1, marginRight: SPACING.md }}>
                    <Text style={styles.toggleLabel}>Adequate Back & Side Clearance</Text>
                    <Text style={styles.toggleSub}>
                      At least 10 cm space behind the condenser coils for heat dissipation.
                    </Text>
                  </View>
                  <Ionicons
                    name={hasVentilation ? 'checkbox' : 'square-outline'}
                    size={24}
                    color={hasVentilation ? COLORS.primaryGreen : COLORS.borderLight}
                  />
                </Pressable>
              </View>
            )}

            {category === 'washing_machine' && (
              <View style={styles.usageCard}>
                <View style={styles.usageCardHeader}>
                  <Ionicons name="water-outline" size={20} color={COLORS.primaryGreen} />
                  <Text style={styles.usageCardTitle}>Washing Machine Usage Habits</Text>
                </View>

                <CustomTextInput
                  label="Weekly Wash Cycles"
                  value={washCyclesPerWeek}
                  onChangeText={setWashCyclesPerWeek}
                  placeholder="e.g. 4"
                  keyboardType="numeric"
                  leftIcon="repeat-outline"
                  suffix="cycles / week"
                  helperText="How often full loads are operated per week"
                />

                <Pressable
                  onPress={() => setIsColdWash(!isColdWash)}
                  style={styles.toggleRow}
                >
                  <View style={{ flex: 1, marginRight: SPACING.md }}>
                    <Text style={styles.toggleLabel}>Eco Cold Wash Default</Text>
                    <Text style={styles.toggleSub}>
                      Washing with 20°C-30°C cold water saves up to 85% heating electricity.
                    </Text>
                  </View>
                  <Ionicons
                    name={isColdWash ? 'checkbox' : 'square-outline'}
                    size={24}
                    color={isColdWash ? COLORS.primaryGreen : COLORS.borderLight}
                  />
                </Pressable>
              </View>
            )}

            {category === 'desert_cooler' && (
              <View style={styles.usageCard}>
                <View style={styles.usageCardHeader}>
                  <Ionicons name="funnel-outline" size={20} color={COLORS.primaryGreen} />
                  <Text style={styles.usageCardTitle}>Desert Air Cooler Profile</Text>
                </View>

                <CustomTextInput
                  label="Daily Cooling Hours"
                  value={coolerOperatingHours}
                  onChangeText={setCoolerOperatingHours}
                  placeholder="e.g. 8"
                  keyboardType="numeric"
                  leftIcon="time-outline"
                  suffix="hours / day"
                  helperText="Operating duration with pump and fan active"
                />
              </View>
            )}

            {/* Generic Operating Hours for other categories */}
            {category !== 'air_conditioner' &&
              category !== 'washing_machine' &&
              category !== 'desert_cooler' &&
              category !== 'refrigerator' && (
                <CustomTextInput
                  label="Estimated Daily Usage"
                  value={operatingHours}
                  onChangeText={setOperatingHours}
                  placeholder="e.g. 3"
                  keyboardType="numeric"
                  leftIcon="time-outline"
                  suffix="hours / day"
                  helperText="Estimated daily operating duration"
                />
              )}

            {/* LIVE RESOURCE PROJECTION CARD */}
            <View style={styles.projectionCard}>
              <View style={styles.projectionHeader}>
                <Ionicons name="calculator-outline" size={18} color={COLORS.primaryGreen} />
                <Text style={styles.projectionTitle}>Automatic Consumption Forecast</Text>
              </View>

              <View style={styles.projectionGrid}>
                <View style={styles.projectionMetric}>
                  <Text style={styles.projectionVal}>{previewDailyKwh} kWh</Text>
                  <Text style={styles.projectionSub}>Daily Energy</Text>
                </View>

                <View style={styles.projectionMetric}>
                  <Text style={styles.projectionVal}>{previewMonthlyKwh} kWh</Text>
                  <Text style={styles.projectionSub}>Monthly Draw</Text>
                </View>

                <View style={styles.projectionMetric}>
                  <Text style={[styles.projectionVal, { color: COLORS.primaryGreen }]}>
                    ₹{previewMonthlyCost}
                  </Text>
                  <Text style={styles.projectionSub}>Est. Cost / mo</Text>
                </View>
              </View>

              {isWaterAppliance && (
                <View style={[styles.projectionGrid, { marginTop: SPACING.sm }]}>
                  <View style={styles.projectionMetric}>
                    <Text style={[styles.projectionVal, { color: COLORS.waterBlue }]}>
                      {previewDailyWater} L
                    </Text>
                    <Text style={styles.projectionSub}>Daily Water</Text>
                  </View>
                  <View style={styles.projectionMetric}>
                    <Text style={[styles.projectionVal, { color: COLORS.waterBlue }]}>
                      {previewMonthlyWater} L
                    </Text>
                    <Text style={styles.projectionSub}>Monthly Volume</Text>
                  </View>
                </View>
              )}
            </View>

            {/* BUTTON ROW */}
            <View style={styles.buttonRow}>
              <AppButton
                title="← Back to Specs"
                variant="outline"
                onPress={() => setStep('specs')}
                style={{ flex: 1, marginRight: SPACING.sm }}
              />
              <AppButton
                title={isSaving ? 'Enrolling...' : 'Save Appliance'}
                loading={isSaving}
                onPress={handleSaveAppliance}
                style={{ flex: 1.5 }}
              />
            </View>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 40,
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
    paddingHorizontal: SPACING.md,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
  },
  stepItemActive: {},
  stepBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  stepBadgeActive: {
    backgroundColor: COLORS.primaryGreen,
    borderColor: COLORS.primaryGreen,
  },
  stepBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  stepBadgeTextActive: {
    color: COLORS.textInverse,
  },
  stepLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  stepLabelActive: {
    color: COLORS.forestDeep,
    fontWeight: '700',
  },
  stepConnector: {
    width: 40,
    height: 2,
    backgroundColor: COLORS.borderLight,
    marginHorizontal: SPACING.sm,
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.forestDeep,
    marginBottom: SPACING.xs,
  },
  methodSelector: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceLight,
    borderRadius: BORDER_RADIUS.md,
    padding: 3,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  methodTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: BORDER_RADIUS.sm,
  },
  methodTabActive: {
    backgroundColor: COLORS.surfaceCard,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  methodTabText: {
    marginLeft: 6,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  methodTabTextActive: {
    color: COLORS.forestDeep,
    fontWeight: '700',
  },
  scanCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: SPACING.md,
  },
  scanHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  scanTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.forestDeep,
  },
  scanSubtitle: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  scanningBox: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  scanningText: {
    marginTop: SPACING.sm,
    fontSize: 12,
    color: COLORS.forestDeep,
    fontWeight: '500',
  },
  scanActionsRow: {
    flexDirection: 'row',
    marginTop: SPACING.xs,
  },
  scanBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderRadius: BORDER_RADIUS.sm,
  },
  scanBtnPrimary: {
    backgroundColor: COLORS.primaryGreen,
    marginRight: SPACING.xs,
  },
  scanBtnTextPrimary: {
    color: COLORS.textInverse,
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 6,
  },
  scanBtnSecondary: {
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginLeft: SPACING.xs,
  },
  scanBtnTextSecondary: {
    color: COLORS.forestDeep,
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
  },
  sampleToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.md,
    paddingTop: SPACING.xs,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  sampleToggleText: {
    fontSize: 12,
    color: COLORS.primaryGreen,
    fontWeight: '600',
    marginLeft: 4,
  },
  samplesList: {
    marginTop: SPACING.sm,
  },
  sampleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.sm,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: 6,
  },
  sampleIconBox: {
    marginRight: 10,
  },
  sampleName: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.forestDeep,
  },
  sampleBrand: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  searchContainer: {
    marginBottom: SPACING.md,
  },
  filterScroll: {
    paddingVertical: 4,
    marginBottom: SPACING.xs,
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginRight: 6,
  },
  filterPillActive: {
    backgroundColor: COLORS.primaryGreen,
    borderColor: COLORS.primaryGreen,
  },
  filterPillText: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  filterPillTextActive: {
    color: COLORS.textInverse,
  },
  resultsList: {
    marginTop: SPACING.xs,
  },
  catalogueCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm + 2,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: 8,
  },
  catalogueBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  brandBadge: {
    backgroundColor: COLORS.forestDeep,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 6,
  },
  brandBadgeText: {
    color: COLORS.textInverse,
    fontSize: 10,
    fontWeight: '800',
  },
  starsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 6,
  },
  starsBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#92400E',
    marginLeft: 2,
  },
  powerBadge: {
    backgroundColor: COLORS.surfaceLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  powerBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  catalogueName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.forestDeep,
    marginTop: 2,
  },
  catalogueModel: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  catalogueFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  catalogueSource: {
    fontSize: 10,
    color: COLORS.primaryGreen,
    fontWeight: '600',
  },
  useSpecLink: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primaryGreen,
  },
  sourceBadgeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceLight,
    padding: SPACING.xs + 2,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: SPACING.sm,
  },
  sourceBadgeLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginLeft: 6,
  },
  sourceBadgeValue: {
    fontWeight: '700',
    color: COLORS.forestDeep,
  },
  groupLabel: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    marginTop: SPACING.xs,
  },
  pillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginBottom: SPACING.md,
  },
  brandPill: {
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs + 1,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  brandPillActive: {
    backgroundColor: COLORS.forestDeep,
    borderColor: COLORS.forestDeep,
  },
  brandPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  brandPillTextActive: {
    color: COLORS.textInverse,
  },
  godrejPill: {
    borderColor: COLORS.primaryGreen,
  },
  godrejPillText: {
    color: COLORS.primaryGreen,
  },
  catPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  catPillActive: {
    backgroundColor: COLORS.forestDeep,
    borderColor: COLORS.forestDeep,
  },
  catIcon: {
    marginRight: 4,
  },
  catPillText: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.forestDeep,
  },
  catPillTextActive: {
    color: COLORS.textInverse,
  },
  roomPill: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  roomPillActive: {
    backgroundColor: COLORS.forestDeep,
    borderColor: COLORS.forestDeep,
  },
  roomPillText: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.forestDeep,
  },
  roomPillTextActive: {
    color: COLORS.textInverse,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  starTouch: {
    padding: 3,
  },
  starsCountText: {
    marginLeft: SPACING.sm,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.forestDeep,
  },
  usageCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: SPACING.md,
  },
  usageCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  usageCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.forestDeep,
    marginLeft: 8,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.xs,
  },
  toggleLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.forestDeep,
  },
  toggleSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  projectionCard: {
    backgroundColor: '#F0FDF4',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    marginBottom: SPACING.lg,
  },
  projectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  projectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.forestDeep,
    marginLeft: 6,
  },
  projectionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  projectionMetric: {
    flex: 1,
    alignItems: 'center',
  },
  projectionVal: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.forestDeep,
  },
  projectionSub: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  buttonRow: {
    flexDirection: 'row',
    marginBottom: SPACING.xl,
  },
});
