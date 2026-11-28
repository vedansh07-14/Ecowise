import { parseApplianceLabel, normalizeOcrText } from '../services/ocr/labelParser';
import { SAMPLE_APPLIANCE_LABELS, ocrEngine } from '../services/ocr/ocrEngine';
import {
  searchCatalogue,
  getCatalogueBrands,
  getCatalogueItemById,
  APPLIANCE_CATALOGUE,
} from '../data/applianceCatalogue';
import { createApplianceModel, validateAppliance } from '../services/storage/models';

describe('Phase 10.5 — Smart Appliance Onboarding & OCR Parsing Tests', () => {
  // =========================================================================
  // 1. Text Normalization
  // =========================================================================
  describe('Text Normalization Pipeline', () => {
    it('normalizes carriage returns, em-dashes, and excessive spaces', () => {
      const raw = 'BEE\r\nStar  Rating – 5 Star \t Rated   Power : 1250 W';
      const clean = normalizeOcrText(raw);

      expect(clean).toContain('BEE\nStar Rating - 5 Star');
      expect(clean).toContain('Rated Power : 1250 W');
    });

    it('safely handles empty or null input', () => {
      expect(normalizeOcrText('')).toBe('');
      expect(normalizeOcrText(null)).toBe('');
      expect(normalizeOcrText(undefined)).toBe('');
    });
  });

  // =========================================================================
  // 2. BEE Star Label Parsing — Godrej Refrigerator
  // =========================================================================
  describe('OCR Parsing: Godrej Frost-Free Refrigerator Label', () => {
    const godrejSample = SAMPLE_APPLIANCE_LABELS.find((s) => s.id === 'sample_godrej_ref');

    it('extracts brand, model, category, star rating, power, and annual kWh', () => {
      const parsed = parseApplianceLabel(godrejSample.rawText);

      expect(parsed.brand).toBe('Godrej');
      expect(parsed.category).toBe('refrigerator');
      expect(parsed.model).toContain('RT EON 260 P 3.4');
      expect(parsed.starRating).toBe(3);
      expect(parsed.powerRating).toBe(140);
      expect(parsed.annualEnergyConsumption).toBe(202);
      expect(parsed.voltage).toContain('230');
      expect(parsed.confidence.overallScore).toBeGreaterThanOrEqual(80);
    });
  });

  // =========================================================================
  // 3. Rating Plate Parsing — Daikin 1.5T Inverter AC
  // =========================================================================
  describe('OCR Parsing: Daikin Split AC Rating Plate', () => {
    const daikinSample = SAMPLE_APPLIANCE_LABELS.find((s) => s.id === 'sample_daikin_ac');

    it('extracts brand, category, power rating, cooling capacity, and star rating', () => {
      const parsed = parseApplianceLabel(daikinSample.rawText);

      expect(parsed.brand).toBe('Daikin');
      expect(parsed.category).toBe('air_conditioner');
      expect(parsed.powerRating).toBe(1325);
      expect(parsed.starRating).toBe(5);
      expect(parsed.annualEnergyConsumption).toBe(785);
      expect(parsed.coolingCapacity).toBe(5000);
      expect(parsed.confidence.brand).toBe('high');
      expect(parsed.confidence.powerRating).toBe('high');
    });
  });

  // =========================================================================
  // 4. Rating Plate Parsing — Godrej Washing Machine (Top Load)
  // =========================================================================
  describe('OCR Parsing: Godrej Top Load Washing Machine', () => {
    const wmSample = SAMPLE_APPLIANCE_LABELS.find((s) => s.id === 'sample_godrej_wm');

    it('extracts brand, model, power rating, and water consumption per cycle', () => {
      const parsed = parseApplianceLabel(wmSample.rawText);

      expect(parsed.brand).toBe('Godrej');
      expect(parsed.category).toBe('washing_machine');
      expect(parsed.starRating).toBe(5);
      expect(parsed.powerRating).toBe(360);
      expect(parsed.waterConsumption).toBe(72); // 72 L/cycle
      expect(parsed.confidence.overallScore).toBeGreaterThanOrEqual(75);
    });
  });

  // =========================================================================
  // 5. Rating Plate Parsing — Symphony Desert Cooler
  // =========================================================================
  describe('OCR Parsing: Symphony Desert Air Cooler', () => {
    const coolerSample = SAMPLE_APPLIANCE_LABELS.find((s) => s.id === 'sample_symphony_cooler');

    it('extracts brand, category, power rating, and water consumption per hour', () => {
      const parsed = parseApplianceLabel(coolerSample.rawText);

      expect(parsed.brand).toBe('Symphony');
      expect(parsed.category).toBe('desert_cooler');
      expect(parsed.powerRating).toBe(160);
      expect(parsed.waterConsumption).toBe(8.5); // 8.5 L/hr
      expect(parsed.confidence.powerRating).toBe('high');
    });
  });

  // =========================================================================
  // 6. Partial and Ambiguous Text Handling
  // =========================================================================
  describe('Partial & Ambiguous OCR Robustness', () => {
    it('handles incomplete text without crashing and marks confidence accordingly', () => {
      const ambiguousText = 'Generic Inverter device with 850 W draw';
      const parsed = parseApplianceLabel(ambiguousText);

      expect(parsed.powerRating).toBe(850);
      expect(parsed.confidence.brand).toBe('unrecognized');
      expect(parsed.confidence.overallScore).toBeLessThan(70);
    });

    it('recognizes kW ratings and converts to Watts', () => {
      const kwText = 'Heavy Duty AC Unit\nRated Power: 1.5 kW\nVolts: 230V';
      const parsed = parseApplianceLabel(kwText);

      expect(parsed.powerRating).toBe(1500);
      expect(parsed.confidence.powerRating).toBe('high');
    });

    it('handles empty text gracefully with default null fields', () => {
      const parsed = parseApplianceLabel('');

      expect(parsed.brand).toBeNull();
      expect(parsed.powerRating).toBeNull();
      expect(parsed.starRating).toBeNull();
      expect(parsed.confidence.overallScore).toBe(0);
    });
  });

  // =========================================================================
  // 7. Verified Appliance Catalogue Search
  // =========================================================================
  describe('Verified Appliance Catalogue Engine', () => {
    it('includes verified Godrej models with official BEE specifications', () => {
      const godrejItems = searchCatalogue('Godrej');
      expect(godrejItems.length).toBeGreaterThanOrEqual(3);

      const godrejAc = godrejItems.find((i) => i.id === 'cat_godrej_ac_18tinv5');
      expect(godrejAc).toBeDefined();
      expect(godrejAc.brand).toBe('Godrej');
      expect(godrejAc.starRating).toBe(5);
      expect(godrejAc.powerRating).toBe(1250);
      expect(godrejAc.annualEnergyConsumption).toBe(752);
    });

    it('filters catalogue by category and search keyword', () => {
      const fridges = searchCatalogue('Eon', 'Refrigerator');
      expect(fridges.length).toBeGreaterThan(0);
      expect(fridges[0].category).toBe('refrigerator');

      const washers = searchCatalogue('', 'Washing Machine');
      expect(washers.every((w) => w.category === 'washing_machine')).toBe(true);
    });

    it('retrieves distinct brands including Godrej and multi-brand benchmarks', () => {
      const brands = getCatalogueBrands();
      expect(brands).toContain('Godrej');
      expect(brands).toContain('Daikin');
      expect(brands).toContain('LG');
      expect(brands).toContain('Symphony');
    });

    it('retrieves item by unique ID', () => {
      const item = getCatalogueItemById('cat_symphony_siesta_70');
      expect(item).not.toBeNull();
      expect(item.name).toContain('Symphony Siesta 70XL');
      expect(item.waterConsumption).toBe(8.5);
    });
  });

  // =========================================================================
  // 8. Source Tracking & Storage Model Factory
  // =========================================================================
  describe('Source Tracking & Model Persistence', () => {
    it('tracks powerRatingSource as ocr_confirmed when loaded from OCR', () => {
      const model = createApplianceModel({
        name: 'Master AC',
        brand: 'Godrej',
        category: 'air_conditioner',
        powerRating: 1250,
        powerRatingSource: 'ocr_confirmed',
        specSource: { type: 'ocr', overallConfidence: 92 },
      });

      expect(model.powerRatingSource).toBe('ocr_confirmed');
      expect(model.specSource.overallConfidence).toBe(92);
      expect(validateAppliance(model).valid).toBe(true);
    });

    it('tracks powerRatingSource as manufacturer_catalogue when selected from catalogue', () => {
      const model = createApplianceModel({
        name: 'Godrej Eon Double Door',
        brand: 'Godrej',
        category: 'refrigerator',
        powerRating: 140,
        powerRatingSource: 'manufacturer_catalogue',
        specSource: { type: 'catalogue', source: 'BEE Star Label 2024' },
      });

      expect(model.powerRatingSource).toBe('manufacturer_catalogue');
      expect(model.specSource.source).toContain('BEE');
      expect(validateAppliance(model).valid).toBe(true);
    });

    it('defaults to manual_entry when no source is specified', () => {
      const model = createApplianceModel({
        name: 'Living Room Fan',
        powerRating: 75,
      });

      expect(model.powerRatingSource).toBe('manual_entry');
    });
  });
});
