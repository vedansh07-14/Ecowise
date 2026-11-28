import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  ScrollView,
  Alert,
  ActivityIndicator,
  Switch,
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

  // Specifications State (Zero Fake Data: Initialized empty, not prefilled with sample numbers)
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('Godrej');
  const [category, setCategory] = useState('air_conditioner');
  const [model, setModel] = useState('');
  const [watts, setWatts] = useState('');
  const [waterLiters, setWaterLiters] = useState('');
  const [starRating, setStarRating] = useState(null);
  const [annualKwh, setAnnualKwh] = useState('');
  const [purchaseYear, setPurchaseYear] = useState('');
  const [imageUri, setImageUri] = useState(null);
  const [powerRatingSource, setPowerRatingSource] = useState('manual_entry');
  const [specSource, setSpecSource] = useState({ type: 'manual' });

  // Category-Specific Hardware Specs
  const [kwhPerCycle, setKwhPerCycle] = useState('');
  const [cycleDuration, setCycleDuration] = useState('');
  const [washType, setWashType] = useState('front_load');
  const [loadSizeKg, setLoadSizeKg] = useState('');
  const [acType, setAcType] = useState('split');
  const [isInverter, setIsInverter] = useState(true);
  const [coolingCapacityTons, setCoolingCapacityTons] = useState('1.5');
  const [refrigeratorType, setRefrigeratorType] = useState('frost_free');
  const [tankCapacityLiters, setTankCapacityLiters] = useState('');
  const [waterLitersPerHour, setWaterLitersPerHour] = useState('');

  // OCR state
  const [isScanning, setIsScanning] = useState(false);
  const [ocrStatusMessage, setOcrStatusMessage] = useState('');
  const [ocrConfidence, setOcrConfidence] = useState(null);
  const [showSamplePicker, setShowSamplePicker] = useState(false);

  // Catalogue Search state
  const [catalogueQuery, setCatalogueQuery] = useState('');
  const [catalogueCategoryFilter, setCatalogueCategoryFilter] = useState('All');
  const [searchResults, setSearchResults] = useState(
    APPLIANCE_CATALOGUE.slice(0, 5)
  );

  // Step 2: Usage profile state (Zero Fake Data: empty strings unless entered)
  const [room, setRoom] = useState('Living Room');
  const [operatingHours, setOperatingHours] = useState('');
  const [operatingDaysPerMonth, setOperatingDaysPerMonth] = useState('30');
  const [acTargetTemp, setAcTargetTemp] = useState('24');
  const [washCyclesPerWeek, setWashCyclesPerWeek] = useState('');
  const [isColdWash, setIsColdWash] = useState(true);
  const [hasVentilation, setHasVentilation] = useState(true);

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
    setModel(item.model || '');
    setCategory(item.category);
    setWatts(item.powerRating ? String(item.powerRating) : '');
    setStarRating(item.starRating || 5);
    if (item.annualEnergyConsumption) {
      setAnnualKwh(String(item.annualEnergyConsumption));
    }
    if (item.waterConsumption) {
      setWaterLiters(String(item.waterConsumption));
      if (item.category === 'washing_machine') {
        setWaterLiters(String(item.waterConsumption));
      } else if (item.category === 'desert_cooler') {
        setWaterLitersPerHour(String(item.waterConsumption));
      }
    }
    setPowerRatingSource('manufacturer_catalogue');
    setSpecSource({
      type: 'catalogue',
      source: item.source,
      verificationDate: item.verificationDate,
      model: item.model,
    });
    Alert.alert(
      'Verified Hardware Specifications Loaded',
      `Loaded manufacturer specifications for ${item.brand} ${item.model}. You can now configure your actual usage habits.`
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
        setIsScanning(false);
        Alert.alert(
          'Hardware Photo Captured',
          'Photo saved to device storage.\n\nYou can manually enter your hardware rating plate specifications or verify against sample BEE labels.',
          [
            { text: 'Use Test Label', onPress: () => setShowSamplePicker(true) },
            { text: 'Enter Specs Manually', style: 'cancel' },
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
          'Hardware Photo Attached',
          'Image attached successfully. You can complete the specification fields manually.',
          [{ text: 'OK' }]
        );
      }
    } catch (err) {
      Alert.alert('Selection Error', err.message || 'Failed to select image');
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
      `Extracted: ${parsed.brand || ''} ${parsed.model || ''}\nPower Draw: ${parsed.powerRating || 'Unknown'} W\nStar Rating: ${parsed.starRating || 'N/A'} Stars`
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

    // Refrigerator can use annual kWh or Watts
    if (category === 'refrigerator') {
      const hasAnnual = annualKwh && !isNaN(annualKwh) && Number(annualKwh) > 0;
      const hasPower = watts && !isNaN(watts) && Number(watts) > 0;
      if (!hasAnnual && !hasPower) {
        newErrors.watts = 'Provide either BEE Annual kWh or Compressor Rated Watts';
      }
    } else if (category === 'washing_machine') {
      const hasKwhCycle = kwhPerCycle && !isNaN(kwhPerCycle) && Number(kwhPerCycle) > 0;
      const hasPower = watts && !isNaN(watts) && Number(watts) > 0;
      if (!hasKwhCycle && !hasPower) {
        newErrors.watts = 'Provide either kWh per cycle or motor power rating';
      }
    } else {
      if (!watts || isNaN(watts) || parseInt(watts, 10) <= 0) {
        newErrors.watts = 'Please provide a valid rated wattage in Watts';
      }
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

      let effectiveDailyHours = null;
      if (category === 'air_conditioner' || category === 'desert_cooler') {
        effectiveDailyHours = operatingHours ? Number(operatingHours) : null;
      } else if (category === 'washing_machine') {
        const weeklyCycles = Number(washCyclesPerWeek) || 0;
        const duration = Number(cycleDuration) || 0.75;
        effectiveDailyHours = weeklyCycles > 0 ? Number(((weeklyCycles * duration) / 7).toFixed(2)) : null;
      } else if (category === 'refrigerator') {
        effectiveDailyHours = 24;
      }

      await addAppliance({
        name: name.trim(),
        brand,
        model: model.trim() || '',
        category,
        room,
        powerRating: watts ? Number(watts) : null,
        watts: watts ? Number(watts) : null,
        operatingHours: effectiveDailyHours,
        waterConsumption: waterLiters ? Number(waterLiters) : null,
        starRating: starRating ? Number(starRating) : null,
        imageUri,
        icon: catObj.icon || 'cube-outline',
        mode: 'Eco-Saver',
        isActive: true,
        powerRatingSource,
        specSource,
        dataConfidence: powerRatingSource === 'manufacturer_catalogue' ? 'MANUFACTURER_SPECIFICATION' : 'USER_ENTERED',

        // Specific category fields
        annualEnergyConsumption: annualKwh ? Number(annualKwh) : null,
        annualKwh: annualKwh ? Number(annualKwh) : null,
        purchaseYear: purchaseYear ? Number(purchaseYear) : null,

        // Washing Machine
        kwhPerCycle: kwhPerCycle ? Number(kwhPerCycle) : null,
        waterPerCycle: waterLiters ? Number(waterLiters) : null,
        cyclesPerWeek: washCyclesPerWeek ? Number(washCyclesPerWeek) : null,
        cycleDurationHours: cycleDuration ? Number(cycleDuration) : null,
        loadSizeKg: loadSizeKg ? Number(loadSizeKg) : null,
        washType,
        isColdWash,

        // AC
        operatingDaysPerMonth: operatingDaysPerMonth ? Number(operatingDaysPerMonth) : 30,
        acType,
        isInverter,
        coolingCapacity: coolingCapacityTons ? `${coolingCapacityTons} Ton` : null,
        recommendedTemp: `${acTargetTemp}°C`,

        // Refrigerator
        refrigeratorType,
        estimatedDutyCycle: 0.40,
        hasVentilation,

        // Desert Cooler
        waterLitersPerHour: waterLitersPerHour ? Number(waterLitersPerHour) : null,
        tankCapacityLiters: tankCapacityLiters ? Number(tankCapacityLiters) : null,
      });

      Alert.alert(
        'Appliance Added Successfully',
        `${name} has been enrolled into your fleet with verified user specifications.`,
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
    category === 'desert_cooler';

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

                {/* Sample Label Picker for Testing */}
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
                  helperText="Search official BEE verified models & Godrej appliances"
                />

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

            {/* RATING PLATE LOCATION GUIDE (Helpful tip) */}
            <View style={[styles.ratingPlateGuideCard, SHADOWS.card]}>
              <View style={styles.ratingPlateHeader}>
                <Ionicons name="information-circle-outline" size={20} color={COLORS.forestMid} />
                <Text style={styles.ratingPlateTitle}>Where to Find Your Rating Plate</Text>
              </View>
              <Text style={styles.ratingPlateText}>
                {category === 'refrigerator'
                  ? '• Refrigerator: Look on the inside wall of the fresh food compartment, or on the rear metal service panel.'
                  : category === 'air_conditioner'
                  ? '• Air Conditioner: Stamped on the bottom/right edge of your indoor wall unit, or the outdoor compressor nameplate.'
                  : category === 'washing_machine'
                  ? '• Washing Machine: Inside the door opening rim (front load), under the top lid lip, or on the rear panel.'
                  : '• Desert Cooler: Look near the water filling inlet or on the rear motor casing shroud.'}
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

            {/* Category Selection */}
            <Text style={styles.groupLabel}>Appliance Category</Text>
            <View style={styles.pillsWrap}>
              {[
                { id: 'refrigerator', shortName: 'Refrigerator', icon: 'cube-outline' },
                { id: 'air_conditioner', shortName: 'Air Conditioner', icon: 'snow-outline' },
                { id: 'washing_machine', shortName: 'Washing Machine', icon: 'water-outline' },
                { id: 'desert_cooler', shortName: 'Desert Cooler', icon: 'swap-horizontal-outline' },
              ].map((cat) => {
                const isSelected = category === cat.id;
                return (
                  <Pressable
                    key={cat.id}
                    onPress={() => {
                      setCategory(cat.id);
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

            {/* Brand Selection */}
            <Text style={styles.groupLabel}>Manufacturer Brand</Text>
            <View style={styles.pillsWrap}>
              {['Godrej', 'LG', 'Samsung', 'Voltas', 'Symphony', 'Whirlpool', 'Other'].map((b) => {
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

            {/* Model & Purchase Year */}
            <View style={styles.twoColRow}>
              <View style={styles.colHalf}>
                <CustomTextInput
                  label="Model Number (Optional)"
                  value={model}
                  onChangeText={setModel}
                  placeholder="e.g. GIC 18TTC3"
                />
              </View>
              <View style={styles.colHalf}>
                <CustomTextInput
                  label="Purchase Year (Optional)"
                  value={purchaseYear}
                  onChangeText={setPurchaseYear}
                  placeholder="e.g. 2023"
                  keyboardType="numeric"
                />
              </View>
            </View>

            {/* BEE Star Rating */}
            <Text style={styles.groupLabel}>BEE Energy Star Rating</Text>
            <Text style={styles.groupSubLabel}>Official BEE star label (1 to 5 stars, optional)</Text>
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
              <Text style={styles.starsCountText}>
                {starRating ? `${starRating} Star Rating` : 'Not Specified'}
              </Text>
            </View>

            {/* CATEGORY SPECIFIC FIELDS */}

            {/* REFRIGERATOR SPECIFIC */}
            {category === 'refrigerator' && (
              <View style={styles.categorySpecsBox}>
                <Text style={styles.catSpecTitle}>Refrigerator Technical Specifications</Text>

                <CustomTextInput
                  label="Annual Electricity Consumption (Preferred)"
                  value={annualKwh}
                  onChangeText={setAnnualKwh}
                  placeholder="e.g. 210"
                  keyboardType="numeric"
                  suffix="kWh / year"
                  helperText="From the Bureau of Energy Efficiency star rating tag"
                />

                <CustomTextInput
                  label="Compressor Rated Power (If annual kWh unknown)"
                  value={watts}
                  onChangeText={(text) => {
                    setWatts(text);
                    setErrors((prev) => ({ ...prev, watts: undefined }));
                  }}
                  placeholder="e.g. 150"
                  keyboardType="numeric"
                  suffix="Watts (W)"
                  helperText="Rated wattage from rear metal plate"
                  errorText={errors.watts}
                />

                <Text style={styles.subGroupLabel}>Cooling Technology</Text>
                <View style={styles.pillsWrap}>
                  {[
                    { id: 'frost_free', label: 'Frost-Free (Auto Defrost)' },
                    { id: 'direct_cool', label: 'Direct Cool (Single Door)' },
                  ].map((item) => (
                    <Pressable
                      key={item.id}
                      onPress={() => setRefrigeratorType(item.id)}
                      style={[styles.smallPill, refrigeratorType === item.id && styles.smallPillActive]}
                    >
                      <Text style={[styles.smallPillText, refrigeratorType === item.id && styles.smallPillTextActive]}>
                        {item.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <View style={styles.dutyCycleNotice}>
                  <Ionicons name="information-circle-outline" size={15} color={COLORS.forestMid} />
                  <Text style={styles.dutyCycleText}>
                    EcoWise estimates refrigerator power using your BEE annual tag, or a disclosed 40% compressor duty-cycle model. Rated power is never multiplied continuously by 24h.
                  </Text>
                </View>
              </View>
            )}

            {/* AIR CONDITIONER SPECIFIC */}
            {category === 'air_conditioner' && (
              <View style={styles.categorySpecsBox}>
                <Text style={styles.catSpecTitle}>Air Conditioner Technical Specifications</Text>

                <CustomTextInput
                  label="Rated Power Consumption"
                  value={watts}
                  onChangeText={(text) => {
                    setWatts(text);
                    setErrors((prev) => ({ ...prev, watts: undefined }));
                  }}
                  placeholder="e.g. 1400"
                  keyboardType="numeric"
                  suffix="Watts (W)"
                  helperText="Full cooling load power draw in Watts"
                  errorText={errors.watts}
                />

                <Text style={styles.subGroupLabel}>Compressor Type</Text>
                <View style={styles.pillsWrap}>
                  {[
                    { label: 'Inverter (Variable Speed)', val: true },
                    { label: 'Non-Inverter (Fixed Speed)', val: false },
                  ].map((item) => (
                    <Pressable
                      key={item.label}
                      onPress={() => setIsInverter(item.val)}
                      style={[styles.smallPill, isInverter === item.val && styles.smallPillActive]}
                    >
                      <Text style={[styles.smallPillText, isInverter === item.val && styles.smallPillTextActive]}>
                        {item.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <Text style={styles.subGroupLabel}>Capacity</Text>
                <View style={styles.pillsWrap}>
                  {['1.0', '1.5', '2.0'].map((ton) => (
                    <Pressable
                      key={ton}
                      onPress={() => setCoolingCapacityTons(ton)}
                      style={[styles.smallPill, coolingCapacityTons === ton && styles.smallPillActive]}
                    >
                      <Text style={[styles.smallPillText, coolingCapacityTons === ton && styles.smallPillTextActive]}>
                        {ton} Ton
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}

            {/* WASHING MACHINE SPECIFIC */}
            {category === 'washing_machine' && (
              <View style={styles.categorySpecsBox}>
                <Text style={styles.catSpecTitle}>Washing Machine Technical Specifications</Text>

                <CustomTextInput
                  label="Electricity Consumed per Cycle (If known)"
                  value={kwhPerCycle}
                  onChangeText={setKwhPerCycle}
                  placeholder="e.g. 0.85"
                  keyboardType="numeric"
                  suffix="kWh / cycle"
                  helperText="Energy per normal cotton wash cycle"
                />

                <CustomTextInput
                  label="Or Motor Power Rating"
                  value={watts}
                  onChangeText={(text) => {
                    setWatts(text);
                    setErrors((prev) => ({ ...prev, watts: undefined }));
                  }}
                  placeholder="e.g. 450"
                  keyboardType="numeric"
                  suffix="Watts (W)"
                  helperText="Used if kWh per cycle is unavailable"
                  errorText={errors.watts}
                />

                <CustomTextInput
                  label="Water Consumed per Cycle"
                  value={waterLiters}
                  onChangeText={setWaterLiters}
                  placeholder="e.g. 55"
                  keyboardType="numeric"
                  suffix="Litres / cycle"
                  helperText="Normal wash volume in Litres"
                />

                <Text style={styles.subGroupLabel}>Machine Architecture</Text>
                <View style={styles.pillsWrap}>
                  {[
                    { id: 'front_load', label: 'Front Load (40-60L)' },
                    { id: 'top_load', label: 'Top Load (70-95L)' },
                    { id: 'semi_auto', label: 'Semi-Automatic' },
                  ].map((item) => (
                    <Pressable
                      key={item.id}
                      onPress={() => setWashType(item.id)}
                      style={[styles.smallPill, washType === item.id && styles.smallPillActive]}
                    >
                      <Text style={[styles.smallPillText, washType === item.id && styles.smallPillTextActive]}>
                        {item.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}

            {/* DESERT AIR COOLER SPECIFIC */}
            {category === 'desert_cooler' && (
              <View style={styles.categorySpecsBox}>
                <Text style={styles.catSpecTitle}>Desert Air Cooler Specifications</Text>

                <CustomTextInput
                  label="Total Rated Power (Fan + Pump)"
                  value={watts}
                  onChangeText={(text) => {
                    setWatts(text);
                    setErrors((prev) => ({ ...prev, watts: undefined }));
                  }}
                  placeholder="e.g. 190"
                  keyboardType="numeric"
                  suffix="Watts (W)"
                  helperText="Total power draw of axial fan motor and submersible pump"
                  errorText={errors.watts}
                />

                <CustomTextInput
                  label="Water Consumption Rate (Optional)"
                  value={waterLitersPerHour}
                  onChangeText={setWaterLitersPerHour}
                  placeholder="e.g. 8"
                  keyboardType="numeric"
                  suffix="Litres / hour"
                  helperText="If unknown, leave empty. Water tracking will be marked as unavailable without inventing fake rates."
                />

                <CustomTextInput
                  label="Water Tank Capacity (Optional)"
                  value={tankCapacityLiters}
                  onChangeText={setTankCapacityLiters}
                  placeholder="e.g. 50"
                  keyboardType="numeric"
                  suffix="Litres (L)"
                />
              </View>
            )}

            {/* Proceed to Step 2 Button */}
            <AppButton
              title="Next: Configure Operating Usage →"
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
                  <Text style={styles.usageCardTitle}>Air Conditioner Usage Habits</Text>
                </View>

                <CustomTextInput
                  label="Daily Operating Hours"
                  value={operatingHours}
                  onChangeText={setOperatingHours}
                  placeholder="e.g. 8"
                  keyboardType="numeric"
                  suffix="hours / day"
                  helperText="Actual daily runtime. Do not assume fixed hours."
                />

                <CustomTextInput
                  label="Operating Days per Month"
                  value={operatingDaysPerMonth}
                  onChangeText={setOperatingDaysPerMonth}
                  placeholder="e.g. 30"
                  keyboardType="numeric"
                  suffix="days / month"
                />

                <CustomTextInput
                  label="Thermostat Setting"
                  value={acTargetTemp}
                  onChangeText={setAcTargetTemp}
                  placeholder="e.g. 24"
                  keyboardType="numeric"
                  suffix="°C"
                  helperText="BEE recommends 24°C standard."
                />
              </View>
            )}

            {category === 'washing_machine' && (
              <View style={styles.usageCard}>
                <View style={styles.usageCardHeader}>
                  <Ionicons name="water-outline" size={20} color={COLORS.primaryGreen} />
                  <Text style={styles.usageCardTitle}>Washing Machine Usage Habits</Text>
                </View>

                <CustomTextInput
                  label="Average Wash Cycles per Week"
                  value={washCyclesPerWeek}
                  onChangeText={setWashCyclesPerWeek}
                  placeholder="e.g. 4"
                  keyboardType="numeric"
                  suffix="cycles / week"
                  helperText="Actual laundry frequency. Do not assume fixed cycles."
                />

                <CustomTextInput
                  label="Average Cycle Duration (Optional)"
                  value={cycleDuration}
                  onChangeText={setCycleDuration}
                  placeholder="e.g. 1.0"
                  keyboardType="numeric"
                  suffix="hours / cycle"
                />

                <Pressable
                  onPress={() => setIsColdWash(!isColdWash)}
                  style={styles.toggleRow}
                >
                  <View style={{ flex: 1, marginRight: SPACING.md }}>
                    <Text style={styles.toggleLabel}>Cold Water Wash Program</Text>
                    <Text style={styles.toggleSub}>
                      Avoids internal heating element load, saving up to 80% electricity per load.
                    </Text>
                  </View>
                  <Ionicons
                    name={isColdWash ? 'checkmark-circle' : 'ellipse-outline'}
                    size={24}
                    color={isColdWash ? COLORS.primaryGreen : COLORS.textMuted}
                  />
                </Pressable>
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
                    name={hasVentilation ? 'checkmark-circle' : 'ellipse-outline'}
                    size={24}
                    color={hasVentilation ? COLORS.primaryGreen : COLORS.textMuted}
                  />
                </Pressable>
              </View>
            )}

            {category === 'desert_cooler' && (
              <View style={styles.usageCard}>
                <View style={styles.usageCardHeader}>
                  <Ionicons name="swap-horizontal-outline" size={20} color={COLORS.primaryGreen} />
                  <Text style={styles.usageCardTitle}>Desert Cooler Usage Habits</Text>
                </View>

                <CustomTextInput
                  label="Daily Operating Hours"
                  value={operatingHours}
                  onChangeText={setOperatingHours}
                  placeholder="e.g. 8"
                  keyboardType="numeric"
                  suffix="hours / day"
                />

                <CustomTextInput
                  label="Operating Days per Month"
                  value={operatingDaysPerMonth}
                  onChangeText={setOperatingDaysPerMonth}
                  placeholder="e.g. 30"
                  keyboardType="numeric"
                  suffix="days / month"
                />
              </View>
            )}

            {/* Save Button */}
            <AppButton
              title={isSaving ? 'Enrolling Appliance...' : 'Save Appliance to Fleet'}
              onPress={handleSaveAppliance}
              disabled={isSaving}
              style={{ marginTop: SPACING.lg, marginBottom: SPACING.xl }}
            />
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
    paddingHorizontal: SPACING.sm,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    opacity: 0.5,
  },
  stepItemActive: {
    opacity: 1,
  },
  stepBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  stepBadgeActive: {
    backgroundColor: COLORS.primaryGreen,
  },
  stepBadgeText: {
    fontSize: 12,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textMuted,
  },
  stepBadgeTextActive: {
    color: COLORS.textInverse,
  },
  stepLabel: {
    fontSize: 13,
    fontWeight: TYPOGRAPHY.weights.semiBold,
    color: COLORS.textMuted,
  },
  stepLabelActive: {
    color: COLORS.forestDeep,
    fontWeight: TYPOGRAPHY.weights.bold,
  },
  stepConnector: {
    width: 30,
    height: 2,
    backgroundColor: COLORS.borderLight,
    marginHorizontal: 12,
  },
  sectionHeading: {
    fontSize: TYPOGRAPHY.sizes.sm + 1,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  methodSelector: {
    flexDirection: 'row',
    backgroundColor: COLORS.borderLight,
    borderRadius: BORDER_RADIUS.md,
    padding: 3,
    marginBottom: SPACING.md,
  },
  methodTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.md - 2,
    gap: 6,
  },
  methodTabActive: {
    backgroundColor: COLORS.cardBg,
    ...SHADOWS.card,
  },
  methodTabText: {
    fontSize: 12,
    fontWeight: TYPOGRAPHY.weights.medium,
    color: COLORS.textMuted,
  },
  methodTabTextActive: {
    color: COLORS.primaryGreen,
    fontWeight: TYPOGRAPHY.weights.bold,
  },
  scanCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.md,
  },
  scanHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  scanTitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
  },
  scanSubtitle: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  scanningBox: {
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  scanningText: {
    fontSize: 12,
    color: COLORS.forestMid,
    fontWeight: TYPOGRAPHY.weights.medium,
  },
  scanActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: SPACING.xs,
  },
  scanBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: BORDER_RADIUS.md,
    gap: 6,
  },
  scanBtnPrimary: {
    backgroundColor: COLORS.primaryGreen,
  },
  scanBtnTextPrimary: {
    color: COLORS.textInverse,
    fontSize: 12,
    fontWeight: TYPOGRAPHY.weights.bold,
  },
  scanBtnSecondary: {
    backgroundColor: COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  scanBtnTextSecondary: {
    color: COLORS.forestDeep,
    fontSize: 12,
    fontWeight: TYPOGRAPHY.weights.bold,
  },
  sampleToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    gap: 4,
  },
  sampleToggleText: {
    fontSize: 11,
    color: COLORS.primaryGreen,
    fontWeight: TYPOGRAPHY.weights.semiBold,
  },
  samplesList: {
    marginTop: 8,
    gap: 6,
  },
  sampleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundSecondary,
    padding: 8,
    borderRadius: BORDER_RADIUS.md,
    gap: 8,
  },
  sampleIconBox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.emeraldLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sampleName: {
    fontSize: 11,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
  },
  sampleBrand: {
    fontSize: 10,
    color: COLORS.textMuted,
  },
  searchContainer: {
    marginBottom: SPACING.md,
  },
  filterScroll: {
    gap: 6,
    paddingBottom: SPACING.xs,
  },
  filterPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  filterPillActive: {
    backgroundColor: COLORS.primaryGreen,
    borderColor: COLORS.primaryGreen,
  },
  filterPillText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: TYPOGRAPHY.weights.medium,
  },
  filterPillTextActive: {
    color: COLORS.textInverse,
    fontWeight: TYPOGRAPHY.weights.bold,
  },
  resultsList: {
    gap: 8,
    marginTop: 8,
  },
  catalogueCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm + 2,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  catalogueBadgeRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 4,
  },
  brandBadge: {
    backgroundColor: COLORS.emeraldLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  brandBadgeText: {
    fontSize: 9,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.forestMid,
  },
  starsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.solarAmberLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 2,
  },
  starsBadgeText: {
    fontSize: 9,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.solarAmberVibrant,
  },
  powerBadge: {
    backgroundColor: COLORS.waterBlueLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  powerBadgeText: {
    fontSize: 9,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.waterBlue,
  },
  catalogueName: {
    fontSize: 12,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
  },
  catalogueModel: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  catalogueFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  catalogueSource: {
    fontSize: 9,
    color: COLORS.textMuted,
  },
  useSpecLink: {
    fontSize: 10,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.primaryGreen,
  },
  ratingPlateGuideCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.md,
  },
  ratingPlateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  ratingPlateTitle: {
    fontSize: TYPOGRAPHY.sizes.xs + 1,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.forestMid,
  },
  ratingPlateText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  groupLabel: {
    fontSize: TYPOGRAPHY.sizes.xs + 1,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
    marginTop: 8,
    marginBottom: 6,
  },
  pillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: SPACING.sm,
  },
  brandPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  brandPillActive: {
    backgroundColor: COLORS.primaryGreen,
    borderColor: COLORS.primaryGreen,
  },
  brandPillText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: TYPOGRAPHY.weights.medium,
  },
  brandPillTextActive: {
    color: COLORS.textInverse,
    fontWeight: TYPOGRAPHY.weights.bold,
  },
  godrejPill: {
    borderColor: COLORS.emeraldVibrant,
  },
  godrejPillText: {
    color: COLORS.emeraldGlow,
    fontWeight: TYPOGRAPHY.weights.bold,
  },
  catPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  catPillActive: {
    backgroundColor: COLORS.primaryGreen,
    borderColor: COLORS.primaryGreen,
  },
  catIcon: {
    marginRight: 6,
  },
  catPillText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: TYPOGRAPHY.weights.medium,
  },
  catPillTextActive: {
    color: COLORS.textInverse,
    fontWeight: TYPOGRAPHY.weights.bold,
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 10,
  },
  colHalf: {
    flex: 1,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: SPACING.md,
  },
  starTouch: {
    padding: 2,
  },
  starsCountText: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginLeft: 8,
    fontWeight: TYPOGRAPHY.weights.semiBold,
  },
  categorySpecsBox: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: SPACING.md,
  },
  catSpecTitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.forestMid,
    marginBottom: SPACING.sm,
  },
  subGroupLabel: {
    fontSize: 11,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
    marginTop: 6,
    marginBottom: 6,
  },
  smallPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  smallPillActive: {
    backgroundColor: COLORS.forestDeep,
    borderColor: COLORS.forestDeep,
  },
  smallPillText: {
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: TYPOGRAPHY.weights.medium,
  },
  smallPillTextActive: {
    color: COLORS.textInverse,
    fontWeight: TYPOGRAPHY.weights.bold,
  },
  dutyCycleNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.emeraldLight,
    padding: 8,
    borderRadius: BORDER_RADIUS.md,
    marginTop: 8,
  },
  dutyCycleText: {
    fontSize: 10,
    color: COLORS.forestDeep,
    lineHeight: 14,
    flex: 1,
  },
  roomPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  roomPillActive: {
    backgroundColor: COLORS.primaryGreen,
    borderColor: COLORS.primaryGreen,
  },
  roomPillText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: TYPOGRAPHY.weights.medium,
  },
  roomPillTextActive: {
    color: COLORS.textInverse,
    fontWeight: TYPOGRAPHY.weights.bold,
  },
  usageCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginVertical: SPACING.sm,
  },
  usageCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: SPACING.sm,
  },
  usageCardTitle: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    marginTop: 8,
  },
  toggleLabel: {
    fontSize: 12,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
  },
  toggleSub: {
    fontSize: 10,
    color: COLORS.textTertiary,
    marginTop: 2,
    lineHeight: 14,
  },
});
