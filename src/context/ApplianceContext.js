import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import applianceStorage from '../services/storage/applianceStorage';

const ApplianceContext = createContext(null);

export function ApplianceProvider({ children }) {
  const [appliances, setAppliances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastOpenedApplianceId, setLastOpenedApplianceIdState] = useState(null);

  const loadAppliances = useCallback(async () => {
    try {
      setLoading(true);
      const list = await applianceStorage.getAllAppliances();
      setAppliances(list);
      const lastId = await applianceStorage.getLastOpenedApplianceId();
      setLastOpenedApplianceIdState(lastId);
    } catch (error) {
      console.error('[ApplianceContext] Failed to load appliances:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAppliances();
  }, [loadAppliances]);

  const addAppliance = async (rawData) => {
    const created = await applianceStorage.addAppliance(rawData);
    setAppliances((prev) => [created, ...prev]);
    return created;
  };

  const editAppliance = async (id, updates) => {
    const updated = await applianceStorage.editAppliance(id, updates);
    setAppliances((prev) =>
      prev.map((item) => (item.id === id ? updated : item))
    );
    return updated;
  };

  const deleteAppliance = async (id) => {
    const success = await applianceStorage.deleteAppliance(id);
    if (success) {
      setAppliances((prev) => prev.filter((item) => item.id !== id));
    }
    return success;
  };

  const toggleAppliancePower = async (id, isActive) => {
    return await editAppliance(id, { isActive });
  };

  const setLastOpened = async (id) => {
    setLastOpenedApplianceIdState(id);
    await applianceStorage.setLastOpenedAppliance(id);
  };

  const value = {
    appliances,
    loading,
    lastOpenedApplianceId,
    addAppliance,
    editAppliance,
    deleteAppliance,
    toggleAppliancePower,
    setLastOpened,
    refreshAppliances: loadAppliances,
  };

  return (
    <ApplianceContext.Provider value={value}>
      {children}
    </ApplianceContext.Provider>
  );
}

export function useAppliances() {
  const context = useContext(ApplianceContext);
  if (!context) {
    return {
      appliances: [],
      loading: false,
      lastOpenedApplianceId: null,
      addAppliance: async () => {},
      editAppliance: async () => {},
      deleteAppliance: async () => {},
      toggleAppliancePower: async () => {},
      setLastOpened: async () => {},
      refreshAppliances: async () => {},
    };
  }
  return context;
}

export const useAppliance = useAppliances;
export default ApplianceContext;
