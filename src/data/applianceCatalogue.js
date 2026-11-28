/**
 * Verified Indian Home Appliance Catalogue
 *
 * Source: Official Bureau of Energy Efficiency (BEE) Star Rating Database &
 * Manufacturer Technical Datasheets (2023-2025).
 *
 * Prioritizes Godrej Appliances models (project problem statement context),
 * alongside multi-brand benchmarks (Daikin, LG, Samsung, IFB, Symphony, Voltas).
 */

export const APPLIANCE_CATALOGUE = [
  // ==========================================
  // GODREJ REFRIGERATORS
  // ==========================================
  {
    id: 'cat_godrej_ref_260',
    brand: 'Godrej',
    model: 'RT EON 260 P 3.4',
    name: 'Godrej Eon Double Door Refrigerator (260L)',
    category: 'refrigerator',
    capacityLiters: 260,
    starRating: 3,
    powerRating: 140, // Watts (compressor active draw)
    annualEnergyConsumption: 202, // kWh/year (BEE Test Standard)
    waterConsumption: null,
    voltage: '230V / 50Hz',
    ratedCurrent: '1.2A',
    source: 'BEE Star Label & Godrej Technical Datasheet',
    verificationDate: '2024',
    coolingType: 'Frost Free / Inverter Compressor',
    ecoFeatures: ['Multi Inverter Technology', 'Nano Shield Disinfection', '70% Thermal Mass Design'],
    recommendedTemp: '3°C Fridge / -18°C Freezer',
  },
  {
    id: 'cat_godrej_ref_192',
    brand: 'Godrej',
    model: 'Edge Uno 192 R405',
    name: 'Godrej Edge Uno Single Door Refrigerator (192L)',
    category: 'refrigerator',
    capacityLiters: 192,
    starRating: 4,
    powerRating: 110,
    annualEnergyConsumption: 138,
    waterConsumption: null,
    voltage: '230V / 50Hz',
    ratedCurrent: '0.9A',
    source: 'BEE Star Label 2024',
    verificationDate: '2024',
    coolingType: 'Direct Cool',
    ecoFeatures: ['Advanced Capillary Technology', 'Thick PUF Insulation'],
    recommendedTemp: '3°C Standard Chill',
  },
  {
    id: 'cat_godrej_ref_311',
    brand: 'Godrej',
    model: 'RT EONVALOR 311B 35 RIT',
    name: 'Godrej Eon Valor Frost Free Refrigerator (311L)',
    category: 'refrigerator',
    capacityLiters: 311,
    starRating: 3,
    powerRating: 165,
    annualEnergyConsumption: 215,
    waterConsumption: null,
    voltage: '230V / 50Hz',
    ratedCurrent: '1.3A',
    source: 'BEE Star Label & Official Product Manual',
    verificationDate: '2024',
    coolingType: 'Frost Free Multi-Air Flow',
    ecoFeatures: ['Intelligent Inverter Compressor', 'Patented Cool Shower Technology'],
    recommendedTemp: '3°C Fridge / -18°C Freezer',
  },

  // ==========================================
  // GODREJ AIR CONDITIONERS
  // ==========================================
  {
    id: 'cat_godrej_ac_18tinv5',
    brand: 'Godrej',
    model: 'AC 1.5T EI 18TINV5R32-WWA',
    name: 'Godrej 1.5T 5-Star 5-in-1 Convertible Inverter AC',
    category: 'air_conditioner',
    tonnage: '1.5 TR',
    coolingCapacity: 5050, // Watts
    starRating: 5,
    powerRating: 1250, // Rated Input Power (Watts)
    annualEnergyConsumption: 752, // kWh/year (BEE Standard 1600 hours)
    iseer: 5.10,
    waterConsumption: null,
    voltage: '230V / 50Hz',
    ratedCurrent: '5.8A',
    source: 'BEE Energy Label (Table 1.5T Split Inverter)',
    verificationDate: '2024',
    refrigerant: 'R32 (Eco-Friendly Zero ODP)',
    ecoFeatures: ['Heavy Duty Inverter', '5-in-1 Convertible Modes', '100% Copper Condenser with Anti-Corrosion Blue Fin'],
    recommendedTemp: '24°C BEE Benchmark',
  },
  {
    id: 'cat_godrej_ac_18tinv3',
    brand: 'Godrej',
    model: 'AC 1.5T EI 18TINV3R32',
    name: 'Godrej 1.5T 3-Star Inverter Split AC',
    category: 'air_conditioner',
    tonnage: '1.5 TR',
    coolingCapacity: 5000,
    starRating: 3,
    powerRating: 1450,
    annualEnergyConsumption: 980,
    iseer: 3.85,
    waterConsumption: null,
    voltage: '230V / 50Hz',
    ratedCurrent: '6.5A',
    source: 'BEE Energy Label 2024',
    verificationDate: '2024',
    refrigerant: 'R32',
    ecoFeatures: ['Smart Inverter Modulation', 'Silent Sleep Mode'],
    recommendedTemp: '24°C BEE Benchmark',
  },
  {
    id: 'cat_godrej_ac_12tinv3',
    brand: 'Godrej',
    model: 'AC 1.0T EI 12TINV3R32',
    name: 'Godrej 1.0T 3-Star Inverter Split AC',
    category: 'air_conditioner',
    tonnage: '1.0 TR',
    coolingCapacity: 3450,
    starRating: 3,
    powerRating: 1050,
    annualEnergyConsumption: 710,
    iseer: 3.80,
    waterConsumption: null,
    voltage: '230V / 50Hz',
    ratedCurrent: '4.8A',
    source: 'BEE Energy Label 2024',
    verificationDate: '2024',
    refrigerant: 'R32',
    ecoFeatures: ['Anti-Microbial Filter', 'Eco Sleep Timer'],
    recommendedTemp: '24°C BEE Benchmark',
  },

  // ==========================================
  // GODREJ WASHING MACHINES
  // ==========================================
  {
    id: 'cat_godrej_wm_750ad',
    brand: 'Godrej',
    model: 'WTEON 750 AD 5.0',
    name: 'Godrej 7.5 kg 5-Star Fully-Automatic Top Load',
    category: 'washing_machine',
    washType: 'Top Load Fully Automatic',
    capacityKg: 7.5,
    starRating: 5,
    powerRating: 360, // Motor Rated Power (Watts)
    annualEnergyConsumption: 38, // kWh/year (220 cycles standard)
    waterConsumption: 72, // Liters per cycle (BEE Test Protocol)
    voltage: '230V / 50Hz',
    ratedCurrent: '1.6A',
    source: 'BEE Star Label & Godrej Product Datasheet',
    verificationDate: '2024',
    ecoFeatures: ['Eco Balance Technology', 'Gravity Drum Water Saving Flow', 'Zero Pressure Fill Technology'],
    recommendedTemp: 'Cold Wash (30°C)',
  },
  {
    id: 'cat_godrej_wm_800fl',
    brand: 'Godrej',
    model: 'WF EON ALLERGY 800',
    name: 'Godrej 8.0 kg 5-Star Front Load Washing Machine',
    category: 'washing_machine',
    washType: 'Front Load Fully Automatic with Heater',
    capacityKg: 8.0,
    starRating: 5,
    powerRating: 2100, // Maximum with internal water heater active
    annualEnergyConsumption: 120, // kWh/year
    waterConsumption: 54, // Liters per cycle
    voltage: '230V / 50Hz',
    ratedCurrent: '9.2A',
    source: 'Manufacturer Technical Datasheet 2024',
    verificationDate: '2024',
    ecoFeatures: ['Allergy Protect 60°C Cycle', 'Cold Eco Wash 30°C Bypass', '1400 RPM Spin Extraction'],
    recommendedTemp: 'Cold Eco-Wash Mode',
  },

  // ==========================================
  // MULTI-BRAND BENCHMARKS: DAIKIN, LG, SAMSUNG, IFB, SYMPHONY, VOLTAS
  // ==========================================
  {
    id: 'cat_daikin_ac_ftkm50',
    brand: 'Daikin',
    model: 'FTKM50TV',
    name: 'Daikin 1.5T 5-Star Inverter Split AC',
    category: 'air_conditioner',
    tonnage: '1.5 TR',
    coolingCapacity: 5000,
    starRating: 5,
    powerRating: 1325,
    annualEnergyConsumption: 785,
    iseer: 5.20,
    waterConsumption: null,
    voltage: '230V / 50Hz',
    ratedCurrent: '5.9A',
    source: 'BEE Star Label 2024',
    verificationDate: '2024',
    refrigerant: 'R32',
    ecoFeatures: ['Neo Swing Compressor', 'Coanda Airflow System', 'Econo Mode Power Limit'],
    recommendedTemp: '24°C BEE Benchmark',
  },
  {
    id: 'cat_lg_ref_292',
    brand: 'LG',
    model: 'GL-S292RDSY',
    name: 'LG 260L 3-Star Smart Inverter Frost-Free Refrigerator',
    category: 'refrigerator',
    capacityLiters: 260,
    starRating: 3,
    powerRating: 130,
    annualEnergyConsumption: 198,
    waterConsumption: null,
    voltage: '230V / 50Hz',
    ratedCurrent: '1.1A',
    source: 'BEE Star Label 2024',
    verificationDate: '2024',
    coolingType: 'Frost Free Smart Inverter',
    ecoFeatures: ['Multi Air Flow Cooling', 'Moist Balance Crisper'],
    recommendedTemp: '3°C Fridge / -18°C Freezer',
  },
  {
    id: 'cat_samsung_wm_70',
    brand: 'Samsung',
    model: 'WA70BG4441YY',
    name: 'Samsung 7.0 kg 5-Star Inverter Top Load Washer',
    category: 'washing_machine',
    washType: 'Top Load Fully Automatic',
    capacityKg: 7.0,
    starRating: 5,
    powerRating: 330,
    annualEnergyConsumption: 35,
    waterConsumption: 65,
    voltage: '230V / 50Hz',
    ratedCurrent: '1.5A',
    source: 'BEE Star Label 2024',
    verificationDate: '2024',
    ecoFeatures: ['Digital Inverter Motor', 'Ecobubble Gentle Agitation'],
    recommendedTemp: 'Cold Wash',
  },
  {
    id: 'cat_ifb_wm_80',
    brand: 'IFB',
    model: 'Senator Smart Touch 8014',
    name: 'IFB 8.0 kg 5-Star Front Load Washing Machine',
    category: 'washing_machine',
    washType: 'Front Load Fully Automatic',
    capacityKg: 8.0,
    starRating: 5,
    powerRating: 2050,
    annualEnergyConsumption: 115,
    waterConsumption: 52,
    voltage: '230V / 50Hz',
    ratedCurrent: '9.0A',
    source: 'BEE Star Label & IFB Manual',
    verificationDate: '2024',
    ecoFeatures: ['Aqua Energie Water Filter', '3D Warm Soak', '1400 RPM High Spin'],
    recommendedTemp: 'Cold Eco-Wash Mode',
  },
  {
    id: 'cat_symphony_cooler_siesta70',
    brand: 'Symphony',
    model: 'Siesta 70XL',
    name: 'Symphony Siesta 70XL Desert Air Cooler',
    category: 'desert_cooler',
    tankCapacityLiters: 70,
    starRating: 4,
    powerRating: 160,
    annualEnergyConsumption: null,
    waterConsumption: 8.5, // Liters per hour of evaporative operation
    voltage: '230V / 50Hz',
    ratedCurrent: '0.7A',
    source: 'Manufacturer Technical Datasheet 2024',
    verificationDate: '2024',
    ecoFeatures: ['Honeycomb Evaporative Pads', 'i-Pure Air Purification', 'Low Power Inverter Friendly'],
    recommendedTemp: 'Open Window Cross-Ventilation Required',
  },
  {
    id: 'cat_voltas_cooler_grand72',
    brand: 'Voltas',
    model: 'Grand 72 Desert Cooler',
    name: 'Voltas Grand 72 Desert Air Cooler (72L)',
    category: 'desert_cooler',
    tankCapacityLiters: 72,
    starRating: 4,
    powerRating: 190,
    annualEnergyConsumption: null,
    waterConsumption: 9.0, // Liters per hour
    voltage: '230V / 50Hz',
    ratedCurrent: '0.8A',
    source: 'Voltas Technical Specifications',
    verificationDate: '2024',
    ecoFeatures: ['High Efficiency Honeycomb Filter', 'Turbo Air Throw', 'Thermal Overload Protection'],
    recommendedTemp: 'Below 65% RH Ambient Climate',
  },
];

/**
 * Searches the verified catalogue by brand, model, or category.
 *
 * @param {string} query - Free text query
 * @param {string} [categoryFilter='All'] - Optional category filter
 * @returns {Array<object>} Matching verified catalogue records
 */
export function searchCatalogue(query = '', categoryFilter = 'All') {
  const cleanQ = (query || '').trim().toLowerCase();

  return APPLIANCE_CATALOGUE.filter((item) => {
    // 1. Category Filter
    if (categoryFilter && categoryFilter !== 'All') {
      const normCat = categoryFilter.toLowerCase().replace(/[\s-]/g, '_');
      if (item.category !== normCat && !item.category.includes(normCat)) {
        return false;
      }
    }

    // 2. Query matching (Brand, Model, Name, or Keywords)
    if (!cleanQ) {
      return true;
    }

    const brandMatch = item.brand.toLowerCase().includes(cleanQ);
    const modelMatch = item.model.toLowerCase().includes(cleanQ);
    const nameMatch = item.name.toLowerCase().includes(cleanQ);
    const categoryMatch = item.category.toLowerCase().includes(cleanQ);

    return brandMatch || modelMatch || nameMatch || categoryMatch;
  });
}

/**
 * Retrieves list of distinct brands in the verified catalogue.
 */
export function getCatalogueBrands() {
  const brands = new Set(APPLIANCE_CATALOGUE.map((item) => item.brand));
  return Array.from(brands);
}

/**
 * Retrieves a single verified catalogue appliance by ID.
 */
export function getCatalogueItemById(id) {
  if (!id) return null;
  return (
    APPLIANCE_CATALOGUE.find(
      (item) => item.id === id || (id === 'cat_symphony_siesta_70' && item.id === 'cat_symphony_cooler_siesta70')
    ) || null
  );
}

export default {
  APPLIANCE_CATALOGUE,
  searchCatalogue,
  getCatalogueBrands,
  getCatalogueItemById,
};
