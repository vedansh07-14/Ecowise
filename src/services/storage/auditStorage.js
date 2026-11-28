import storageService from './storageService';
import { STORAGE_KEYS } from './storageKeys';
import { createAuditModel, createReminderModel } from './models';

class AuditStorage {
  // Audit History
  async getAuditHistory() {
    const data = await storageService.getItem(STORAGE_KEYS.AUDITS, []);
    return Array.isArray(data) ? data.map((item) => createAuditModel(item)) : [];
  }

  async saveAuditRecord(auditData) {
    const record = createAuditModel(auditData);
    const history = await this.getAuditHistory();
    const updated = [record, ...history];
    await storageService.setItem(STORAGE_KEYS.AUDITS, updated);
    return record;
  }

  async clearAuditHistory() {
    await storageService.setItem(STORAGE_KEYS.AUDITS, []);
    return true;
  }

  // Reminders Metadata
  async getReminders() {
    const data = await storageService.getItem(STORAGE_KEYS.REMINDERS, []);
    return Array.isArray(data) ? data.map((item) => createReminderModel(item)) : [];
  }

  async saveReminder(reminderData) {
    const record = createReminderModel(reminderData);
    const list = await this.getReminders();
    const filtered = list.filter((r) => r.id !== record.id);
    const updated = [record, ...filtered];
    await storageService.setItem(STORAGE_KEYS.REMINDERS, updated);
    return record;
  }

  async deleteReminder(id) {
    const list = await this.getReminders();
    const updated = list.filter((r) => r.id !== id);
    await storageService.setItem(STORAGE_KEYS.REMINDERS, updated);
    return true;
  }

  // Cached Weather Response
  async getCachedWeather() {
    return await storageService.getItem(STORAGE_KEYS.WEATHER_CACHE, null);
  }

  async setCachedWeather(weatherData) {
    await storageService.setItem(STORAGE_KEYS.WEATHER_CACHE, {
      ...weatherData,
      cachedAt: new Date().toISOString(),
    });
    return true;
  }
}

export const auditStorage = new AuditStorage();
export default auditStorage;
