import AsyncStorage from '@react-native-async-storage/async-storage';
import storageService from '../services/storage/storageService';
import applianceStorage from '../services/storage/applianceStorage';
import settingsStorage from '../services/storage/settingsStorage';
import auditStorage from '../services/storage/auditStorage';
import { STORAGE_KEYS, DEFAULT_SETTINGS } from '../services/storage/storageKeys';
import { validateAppliance, createApplianceModel } from '../services/storage/models';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

describe('Phase 4: Local Data Management & AsyncStorage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  // Test 1: Add an appliance
  it('1. Adds a new appliance with normalized model and timestamps', async () => {
    const rawAppliance = {
      name: 'Godrej Edge Pro Refrigerator',
      category: 'refrigerator',
      brand: 'Godrej',
      model: 'RT EON 260',
      powerRating: 140,
      operatingHours: 24,
      waterConsumption: null,
      starRating: 4,
      room: 'Kitchen',
    };

    const added = await applianceStorage.addAppliance(rawAppliance);

    expect(added).toBeDefined();
    expect(added.id).toMatch(/^app_/);
    expect(added.name).toBe('Godrej Edge Pro Refrigerator');
    expect(added.powerRating).toBe(140);
    expect(added.operatingHours).toBe(24);
    expect(added.createdAt).toBeDefined();
    expect(added.updatedAt).toBeDefined();

    const storedRaw = await AsyncStorage.getItem(STORAGE_KEYS.APPLIANCES);
    expect(storedRaw).toBeTruthy();
    const storedList = JSON.parse(storedRaw);
    expect(storedList.some((a) => a.name === 'Godrej Edge Pro Refrigerator')).toBe(true);
    expect(storedList[0].name).toBe('Godrej Edge Pro Refrigerator');
  });

  // Test 2: Read appliance by ID
  it('2. Reads an appliance by its unique ID', async () => {
    const added = await applianceStorage.addAppliance({
      name: 'Daikin Triple Display AC',
      category: 'air_conditioner',
      brand: 'Daikin',
      model: 'FTKF50',
      powerRating: 1450,
      operatingHours: 8,
    });

    const fetched = await applianceStorage.getApplianceById(added.id);

    expect(fetched).not.toBeNull();
    expect(fetched.id).toBe(added.id);
    expect(fetched.name).toBe('Daikin Triple Display AC');
    expect(fetched.brand).toBe('Daikin');
  });

  // Test 3: Edit an appliance
  it('3. Edits an existing appliance and updates timestamp', async () => {
    const original = await applianceStorage.addAppliance({
      name: 'Havells Air Cooler',
      category: 'desert_cooler',
      brand: 'Havells',
      powerRating: 190,
      operatingHours: 6,
      waterConsumption: 35,
    });

    // Update operating hours and water consumption
    const updated = await applianceStorage.editAppliance(original.id, {
      operatingHours: 10,
      waterConsumption: 50,
      room: 'Balcony',
    });

    expect(updated.operatingHours).toBe(10);
    expect(updated.waterConsumption).toBe(50);
    expect(updated.room).toBe('Balcony');
    expect(updated.id).toBe(original.id);

    // Verify it is updated in storage
    const fetched = await applianceStorage.getApplianceById(original.id);
    expect(fetched.operatingHours).toBe(10);
    expect(fetched.waterConsumption).toBe(50);
  });

  // Test 4: Delete an appliance
  it('4. Deletes an appliance from storage', async () => {
    const initialList = await applianceStorage.getAllAppliances();
    const initialCount = initialList.length;

    const a1 = await applianceStorage.addAppliance({
      name: 'IFB Front Load Washer',
      category: 'washing_machine',
      brand: 'IFB',
      powerRating: 2000,
    });
    const a2 = await applianceStorage.addAppliance({
      name: 'Samsung Curd Frost Free Refrigerator',
      category: 'refrigerator',
      brand: 'Samsung',
      powerRating: 130,
    });

    let all = await applianceStorage.getAllAppliances();
    expect(all).toHaveLength(initialCount + 2);

    const deleted = await applianceStorage.deleteAppliance(a1.id);
    expect(deleted).toBe(true);

    all = await applianceStorage.getAllAppliances();
    expect(all).toHaveLength(initialCount + 1);
    expect(all.some((item) => item.id === a2.id)).toBe(true);

    const checkA1 = await applianceStorage.getApplianceById(a1.id);
    expect(checkA1).toBeNull();
  });

  // Test 5 & 6: App restart simulation & verify persistence
  it('5 & 6. Persists data and recovers state accurately across simulated app restart', async () => {
    // Add two appliances
    await applianceStorage.addAppliance({
      name: 'Voltas Window AC',
      category: 'air_conditioner',
      brand: 'Voltas',
      powerRating: 1600,
    });
    await applianceStorage.addAppliance({
      name: 'Kenstar Desert Cooler',
      category: 'desert_cooler',
      brand: 'Kenstar',
      powerRating: 180,
    });

    // Set last opened appliance ID
    await applianceStorage.setLastOpenedAppliance('app_last_opened_test');

    // Update settings
    await settingsStorage.saveSettings({
      electricityTariff: 9.75,
      waterTariff: 30.0,
      preferredCity: 'Mumbai',
    });

    // Simulate "App Restart": create new instances / fresh reads directly from storage
    const appliancesAfterRestart = await applianceStorage.getAllAppliances();
    expect(appliancesAfterRestart.length).toBeGreaterThanOrEqual(2);
    expect(appliancesAfterRestart.some((a) => a.brand === 'Voltas')).toBe(true);
    expect(appliancesAfterRestart.some((a) => a.brand === 'Kenstar')).toBe(true);

    const lastOpenedAfterRestart = await applianceStorage.getLastOpenedApplianceId();
    expect(lastOpenedAfterRestart).toBe('app_last_opened_test');

    const settingsAfterRestart = await settingsStorage.getSettings();
    expect(settingsAfterRestart.electricityTariff).toBe(9.75);
    expect(settingsAfterRestart.waterTariff).toBe(30.0);
    expect(settingsAfterRestart.preferredCity).toBe('Mumbai');
  });

  // Test 7 & 8: Corrupt storage value & verify graceful recovery
  it('7 & 8. Corrupts a storage value and recovers with defaults without crashing', async () => {
    // Corrupt the appliances key with invalid, malformed JSON
    await AsyncStorage.setItem(STORAGE_KEYS.APPLIANCES, 'CORRUPTED_RAW_NON_JSON_{{{[{"');

    // Reading should safely recover with the fallback default value (empty array or mock defaults)
    const appliances = await applianceStorage.getAllAppliances();
    expect(Array.isArray(appliances)).toBe(true);

    // Corrupt settings key
    await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, '{invalid_json: 1234');
    const settings = await settingsStorage.getSettings();
    expect(settings).toBeDefined();
    expect(settings.electricityTariff).toBe(DEFAULT_SETTINGS.electricityTariff);
    expect(settings.preferredCity).toBe(DEFAULT_SETTINGS.preferredCity);

    // Corrupt audits key
    await AsyncStorage.setItem(STORAGE_KEYS.AUDITS, 'null_corrupted_trash');
    const audits = await auditStorage.getAuditHistory();
    expect(Array.isArray(audits)).toBe(true);
    expect(audits).toEqual([]);
  });

  // Test 9 & 10: Clear user data & verify default restoration
  it('9 & 10. Clears all user data and restores default configuration', async () => {
    // Populate some user data
    await applianceStorage.addAppliance({
      name: 'Custom Test Appliance',
      category: 'air_conditioner',
      brand: 'TestBrand',
      powerRating: 1200,
    });
    await settingsStorage.saveSettings({ electricityTariff: 15.0 });
    await auditStorage.saveAuditRecord({ score: 92, grade: 'A+' });

    // Execute user data wipe
    await storageService.clearUserData();

    // Verify all keys are purged or restored to defaults
    const appliances = await applianceStorage.getAllAppliances();
    // In fresh mode with empty storage, returns either empty list or default seeds
    expect(Array.isArray(appliances)).toBe(true);

    const settings = await settingsStorage.getSettings();
    expect(settings.electricityTariff).toBe(DEFAULT_SETTINGS.electricityTariff);
    expect(settings.waterTariff).toBe(DEFAULT_SETTINGS.waterTariff);

    const audits = await auditStorage.getAuditHistory();
    expect(audits).toEqual([]);
  });

  // Validation tests
  describe('Input Validation & Duplicate Prevention', () => {
    it('validates appliance fields and rejects invalid inputs', () => {
      // Missing name
      const res1 = validateAppliance({ name: '', powerRating: 1000 });
      expect(res1.valid).toBe(false);
      expect(res1.errors.some((e) => e.includes('name is required'))).toBe(true);

      // Invalid negative power
      const res2 = validateAppliance({ name: 'Valid Name', powerRating: -50 });
      expect(res2.valid).toBe(false);
      expect(res2.errors.some((e) => e.includes('positive number in Watts'))).toBe(true);

      // Invalid operating hours (> 24)
      const res3 = validateAppliance({ name: 'Valid Name', powerRating: 500, operatingHours: 25 });
      expect(res3.valid).toBe(false);
      expect(res3.errors.some((e) => e.includes('between 0 and 24'))).toBe(true);

      // Valid appliance
      const res4 = validateAppliance({
        name: 'Valid Refrigerator',
        powerRating: 250,
        operatingHours: 24,
        starRating: 5,
      });
      expect(res4.valid).toBe(true);
      expect(res4.errors).toHaveLength(0);
    });

    it('prevents duplicate appliance IDs during addition', async () => {
      const fixedId = 'custom_duplicate_test_id';
      const item1 = createApplianceModel({ id: fixedId, name: 'Item 1', powerRating: 500 });
      await applianceStorage.addAppliance(item1);

      // Attempt to add another appliance with the exact same ID
      const item2 = createApplianceModel({ id: fixedId, name: 'Item 2', powerRating: 800 });
      await expect(applianceStorage.addAppliance(item2)).rejects.toThrow('Duplicate ID Error');

      const all = await applianceStorage.getAllAppliances();
      const matching = all.filter((a) => a.id === fixedId);
      // Duplicate ID should not be duplicated in the list
      expect(matching).toHaveLength(1);
    });
  });
});
