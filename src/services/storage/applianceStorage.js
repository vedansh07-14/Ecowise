import storageService from './storageService';
import { STORAGE_KEYS } from './storageKeys';
import { createApplianceModel, validateAppliance } from './models';
import { MOCK_APPLIANCES } from '../../data/mockData';

class ApplianceStorage {
  /**
   * Retrieves all appliances from AsyncStorage.
   * If storage is empty, seeds with the initial multi-brand demo fleet.
   */
  async getAllAppliances() {
    const data = await storageService.getItem(STORAGE_KEYS.APPLIANCES, null);
    if (!data || !Array.isArray(data) || data.length === 0) {
      // Seed default fleet on first run
      const seedFleet = MOCK_APPLIANCES.map((item) => createApplianceModel(item));
      await storageService.setItem(STORAGE_KEYS.APPLIANCES, seedFleet);
      return seedFleet;
    }
    return data.map((item) => createApplianceModel(item));
  }

  /**
   * Retrieves an appliance by its unique ID.
   */
  async getApplianceById(id) {
    if (!id) return null;
    const all = await this.getAllAppliances();
    return all.find((item) => item.id === id) || null;
  }

  /**
   * Adds a new appliance to storage.
   * Validates inputs and prevents duplicate IDs.
   */
  async addAppliance(rawData) {
    const validation = validateAppliance(rawData);
    if (!validation.valid) {
      throw new Error(`Validation Error: ${validation.errors.join(' ')}`);
    }

    const currentList = await this.getAllAppliances();

    // Check for duplicate ID
    if (rawData.id && currentList.some((item) => item.id === rawData.id)) {
      throw new Error(`Duplicate ID Error: Appliance with ID "${rawData.id}" already exists.`);
    }

    const newAppliance = createApplianceModel(rawData);
    const updatedList = [newAppliance, ...currentList];

    await storageService.setItem(STORAGE_KEYS.APPLIANCES, updatedList);
    return newAppliance;
  }

  /**
   * Edits an existing appliance by ID.
   * Validates updates and preserves original createdAt while updating updatedAt.
   */
  async editAppliance(id, updates) {
    if (!id) throw new Error('Appliance ID is required for editing.');

    const currentList = await this.getAllAppliances();
    const targetIndex = currentList.findIndex((item) => item.id === id);

    if (targetIndex === -1) {
      throw new Error(`Appliance with ID "${id}" not found.`);
    }

    const mergedData = {
      ...currentList[targetIndex],
      ...updates,
      id, // Preserve original ID
      createdAt: currentList[targetIndex].createdAt, // Preserve creation timestamp
    };

    const validation = validateAppliance(mergedData);
    if (!validation.valid) {
      throw new Error(`Validation Error: ${validation.errors.join(' ')}`);
    }

    const updatedAppliance = createApplianceModel(mergedData);
    currentList[targetIndex] = updatedAppliance;

    await storageService.setItem(STORAGE_KEYS.APPLIANCES, currentList);
    return updatedAppliance;
  }

  /**
   * Deletes an appliance by ID.
   */
  async deleteAppliance(id) {
    if (!id) return false;

    const currentList = await this.getAllAppliances();
    const filtered = currentList.filter((item) => item.id !== id);

    if (filtered.length === currentList.length) {
      return false; // No item removed
    }

    await storageService.setItem(STORAGE_KEYS.APPLIANCES, filtered);
    return true;
  }

  /**
   * Saves an image URI reference for a specific appliance.
   */
  async saveApplianceImage(id, imageUri) {
    return await this.editAppliance(id, { imageUri });
  }

  /**
   * Updates an appliance's usage metrics (operating hours).
   */
  async updateApplianceUsage(id, additionalHours) {
    const appliance = await this.getApplianceById(id);
    if (!appliance) return null;

    const newOperatingHours = Math.max(0, Math.min(24, appliance.operatingHours + Number(additionalHours || 0)));
    return await this.editAppliance(id, { operatingHours: newOperatingHours });
  }

  /**
   * Sets the last opened appliance ID in storage for quick resume.
   */
  async setLastOpenedAppliance(id) {
    if (!id) return;
    await storageService.setItem(STORAGE_KEYS.LAST_OPENED_APPLIANCE, id);
  }

  /**
   * Gets the last opened appliance ID.
   */
  async getLastOpenedApplianceId() {
    return await storageService.getItem(STORAGE_KEYS.LAST_OPENED_APPLIANCE, null);
  }
}

export const applianceStorage = new ApplianceStorage();
export default applianceStorage;
