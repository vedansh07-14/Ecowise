/**
 * Structured Appliance Label OCR Parser
 *
 * Implements the text processing pipeline:
 * Raw OCR Text -> Text Normalization -> Heuristic Pattern Matching ->
 * Field Extraction -> Validation -> Confidence Scoring.
 *
 * Specializes in Indian Bureau of Energy Efficiency (BEE) star rating labels
 * and manufacturer specification plates (Godrej, Daikin, LG, Samsung, IFB, Symphony, Voltas).
 */

const KNOWN_BRANDS = [
  'Godrej',
  'Daikin',
  'Samsung',
  'LG',
  'IFB',
  'Symphony',
  'Voltas',
  'Whirlpool',
  'Bosch',
  'Havells',
  'Crompton',
  'Blue Star',
  'Panasonic',
  'Hitachi',
  'Kenstar',
];

const CATEGORY_KEYWORDS = {
  refrigerator: ['refrigerator', 'fridge', 'frost free', 'direct cool', 'gross volume', 'storage volume', 'freezer', 'litres', 'liters', 'frost-free'],
  air_conditioner: ['air conditioner', 'split air conditioner', 'inverter ac', 'cooling capacity', 'iseer', 'ton', 'tonnage', 'seer', 'btu/hr', 'compressor'],
  washing_machine: ['washing machine', 'washer', 'top load', 'front load', 'spin speed', 'wash capacity', 'kg wash', 'water consumption', 'l/cycle'],
  desert_cooler: ['desert cooler', 'air cooler', 'evaporative cooler', 'honeycomb', 'water tank', 'tank capacity', 'evaporative'],
};

/**
 * Normalizes raw OCR text to standardize spaces, line breaks, and common OCR artifacts.
 */
export function normalizeOcrText(rawText = '') {
  if (!rawText || typeof rawText !== 'string') {
    return '';
  }

  return rawText
    .replace(/\r\n/g, '\n')
    .replace(/[–—]/g, '-')
    .replace(/[“”]/g, '"')
    .replace(/\t/g, ' ')
    .replace(/ +/g, ' ')
    .trim();
}

/**
 * Parses raw OCR text and extracts appliance specifications with confidence metrics.
 *
 * @param {string} rawText - Output string from OCR text recognition
 * @returns {object} Extracted appliance specifications and confidence audit
 */
export function parseApplianceLabel(rawText = '') {
  const normalized = normalizeOcrText(rawText);
  const lines = normalized.split('\n').map((l) => l.trim()).filter(Boolean);
  const fullText = normalized.toLowerCase();

  const extracted = {
    brand: null,
    model: null,
    category: null,
    powerRating: null, // Watts
    voltage: null,
    ratedCurrent: null,
    annualEnergyConsumption: null, // kWh/year
    starRating: null, // 1 to 5
    waterConsumption: null, // Liters
    coolingCapacity: null, // Watts or TR
    confidence: {},
  };

  // 1. BRAND DETECTION
  for (const brand of KNOWN_BRANDS) {
    const brandRegex = new RegExp(`\\b${brand}\\b`, 'i');
    if (brandRegex.test(normalized)) {
      extracted.brand = brand;
      extracted.confidence.brand = 'high';
      break;
    }
  }
  if (!extracted.brand) {
    extracted.confidence.brand = 'unrecognized';
  }

  // 2. CATEGORY DETECTION
  const categoryScores = {
    refrigerator: 0,
    air_conditioner: 0,
    washing_machine: 0,
    desert_cooler: 0,
  };

  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    for (const kw of keywords) {
      if (fullText.includes(kw)) {
        categoryScores[cat] += kw.length > 5 ? 2 : 1;
      }
    }
  }

  const topCategory = Object.keys(categoryScores).reduce((a, b) =>
    categoryScores[a] > categoryScores[b] ? a : b
  );

  if (categoryScores[topCategory] > 0) {
    extracted.category = topCategory;
    extracted.confidence.category = categoryScores[topCategory] >= 3 ? 'high' : 'medium';
  } else {
    extracted.confidence.category = 'unrecognized';
  }

  // 3. ANNUAL ENERGY CONSUMPTION (BEE Units / Year)
  // Format: "Electricity Consumption 202 Units/Year", "195 kWh/year", "Units/Year: 752"
  const beeKwhRegex = /(?:electricity\s*consumption|annual\s*energy|units\s*per\s*year|units\s*\/\s*year)[\s:=]*([0-9]{2,4}(?:\.[0-9]+)?)\s*(?:units|kwh|\/year)?/i;
  const kwhYearRegex = /([0-9]{2,4})\s*(?:kwh\s*\/\s*year|units\s*\/\s*year|kwh\s*per\s*year)/i;

  const beeKwhMatch = normalized.match(beeKwhRegex) || normalized.match(kwhYearRegex);
  if (beeKwhMatch && beeKwhMatch[1]) {
    const val = Number(beeKwhMatch[1]);
    if (!isNaN(val) && val >= 30 && val <= 3000) {
      extracted.annualEnergyConsumption = val;
      extracted.confidence.annualEnergyConsumption = 'high';
    }
  }
  if (!extracted.annualEnergyConsumption) {
    extracted.confidence.annualEnergyConsumption = 'unrecognized';
  }

  // 4. BEE STAR RATING
  // Format: "5 STAR", "3-Star", "Star Rating: 4", "★ ★ ★ ★ ★"
  const starWordRegex = /(?:star\s*rating|bee\s*rating)[\s:=]*([1-5])\s*(?:star)?/i;
  const starSuffixRegex = /\b([1-5])\s*[- ]?star\b/i;

  const starMatch = normalized.match(starWordRegex) || normalized.match(starSuffixRegex);
  if (starMatch && starMatch[1]) {
    const stars = parseInt(starMatch[1], 10);
    if (stars >= 1 && stars <= 5) {
      extracted.starRating = stars;
      extracted.confidence.starRating = 'high';
    }
  } else {
    // Count Unicode star symbols (★)
    const starSymbolCount = (normalized.match(/★/g) || []).length;
    if (starSymbolCount >= 1 && starSymbolCount <= 5) {
      extracted.starRating = starSymbolCount;
      extracted.confidence.starRating = 'medium';
    } else {
      extracted.confidence.starRating = 'unrecognized';
    }
  }

  // 5. RATED POWER (Watts / kW)
  // Format: "Rated Power: 1450 W", "Power Input: 1250W", "1.32 kW", "140 W", "Wattage: 1800W"
  const powerWattRegex = /(?:rated\s*power|power\s*input|rated\s*input|input\s*power|wattage|motor\s*power|power)[\s:=]*([0-9]{2,5}(?:\.[0-9]+)?)\s*(?:w|watts)\b/i;
  const powerKwRegex = /(?:rated\s*power|power\s*input|rated\s*input|input\s*power)[\s:=]*([0-9]+(?:\.[0-9]+)?)\s*kw\b/i;
  const generalWattRegex = /\b([0-9]{2,4})\s*(?:w|watts)\b/i;

  const powerWattMatch = normalized.match(powerWattRegex);
  const powerKwMatch = normalized.match(powerKwRegex);

  if (powerWattMatch && powerWattMatch[1]) {
    extracted.powerRating = Math.round(Number(powerWattMatch[1]));
    extracted.confidence.powerRating = 'high';
  } else if (powerKwMatch && powerKwMatch[1]) {
    extracted.powerRating = Math.round(Number(powerKwMatch[1]) * 1000);
    extracted.confidence.powerRating = 'high';
  } else {
    const generalMatch = normalized.match(generalWattRegex);
    if (generalMatch && generalMatch[1]) {
      const val = Number(generalMatch[1]);
      if (val >= 50 && val <= 5000) {
        extracted.powerRating = val;
        extracted.confidence.powerRating = 'medium';
      }
    }
  }
  if (!extracted.powerRating) {
    extracted.confidence.powerRating = 'unrecognized';
  }

  // 6. RATED VOLTAGE & FREQUENCY
  // Format: "230 V", "220-240 V", "230V ~ 50Hz", "230 V / 50 Hz"
  const voltRegex = /\b(2[23]0(?:\s*-\s*240)?\s*v(?:olts)?(?:\s*[\/~]\s*50\s*hz)?)\b/i;
  const voltMatch = normalized.match(voltRegex);
  if (voltMatch && voltMatch[1]) {
    extracted.voltage = voltMatch[1].toUpperCase().replace(/\s+/g, ' ');
    extracted.confidence.voltage = 'high';
  } else {
    extracted.confidence.voltage = 'unrecognized';
  }

  // 7. RATED CURRENT
  // Format: "Rated Current: 5.8A", "Current: 6.5 A", "1.2 A"
  const currentRegex = /(?:rated\s*current|current)[\s:=]*([0-9]+(?:\.[0-9]+)?)\s*a(?:mps)?\b/i;
  const currentMatch = normalized.match(currentRegex);
  if (currentMatch && currentMatch[1]) {
    extracted.ratedCurrent = `${Number(currentMatch[1]).toFixed(1)}A`;
    extracted.confidence.ratedCurrent = 'high';
  } else {
    extracted.confidence.ratedCurrent = 'unrecognized';
  }

  // 8. WATER CONSUMPTION (Liters per cycle / hr)
  // Format: "Water Consumption: 72 L", "72 Liters/cycle", "Water: 8.5 L/hr"
  const waterRegex = /(?:water\s*consumption|water\s*per\s*cycle|water)[\s:=]*([0-9]+(?:\.[0-9]+)?)\s*(?:l|litres|liters)(?:\s*\/\s*(?:cycle|hr|hour))?/i;
  const waterMatch = normalized.match(waterRegex);
  if (waterMatch && waterMatch[1]) {
    extracted.waterConsumption = Number(waterMatch[1]);
    extracted.confidence.waterConsumption = 'high';
  } else {
    extracted.confidence.waterConsumption = 'unrecognized';
  }

  // 9. COOLING CAPACITY (Air Conditioners)
  // Format: "Cooling Capacity: 5050 W", "Capacity: 1.5 TR"
  const coolingCapRegex = /(?:cooling\s*capacity|rated\s*capacity)[\s:=]*([0-9]{3,5}(?:\.[0-9]+)?)\s*(?:w|watts)\b/i;
  const tonnageRegex = /\b(1(?:\.[05])?|2(?:\.0)?)\s*(?:tr|ton)\b/i;

  const coolingMatch = normalized.match(coolingCapRegex);
  const tonnageMatch = normalized.match(tonnageRegex);

  if (coolingMatch && coolingMatch[1]) {
    extracted.coolingCapacity = Math.round(Number(coolingMatch[1]));
    extracted.confidence.coolingCapacity = 'high';
  } else if (tonnageMatch && tonnageMatch[1]) {
    extracted.coolingCapacity = `${tonnageMatch[1]} TR`;
    extracted.confidence.coolingCapacity = 'high';
  } else {
    extracted.confidence.coolingCapacity = 'unrecognized';
  }

  // 10. MODEL NUMBER DETECTION
  // Look for "Model:" or lines with alphanumeric model sequences
  const modelKeywordRegex = /(?:model\s*(?:no\.?|code|name)?|m\/n)[\s:=]*([A-Z0-9\-_./]{1,24}(?:\s+[A-Z0-9\-_./]{1,10})*)/i;
  const modelMatch = normalized.match(modelKeywordRegex);

  if (modelMatch && modelMatch[1]) {
    extracted.model = modelMatch[1].trim();
    extracted.confidence.model = 'high';
  } else {
    // Heuristic: search lines containing capital letters, numbers, and dashes (typical appliance model syntax)
    for (const line of lines) {
      if (
        /[A-Z]/.test(line) &&
        /[0-9]/.test(line) &&
        line.length >= 6 &&
        line.length <= 25 &&
        !line.toLowerCase().includes('serial') &&
        !line.toLowerCase().includes('rated') &&
        !line.toLowerCase().includes('voltage') &&
        !line.toLowerCase().includes('consumption') &&
        !line.toLowerCase().includes('star') &&
        !line.toLowerCase().includes('rating')
      ) {
        extracted.model = line;
        extracted.confidence.model = 'medium';
        break;
      }
    }
    if (!extracted.model) {
      extracted.confidence.model = 'unrecognized';
    }
  }

  // Overall Confidence Score (percentage of core fields identified)
  const coreFields = ['brand', 'category', 'powerRating', 'starRating'];
  const recognizedCount = coreFields.filter(
    (f) => extracted.confidence[f] === 'high' || extracted.confidence[f] === 'medium'
  ).length;
  const overallConfidencePercentage = Math.round((recognizedCount / coreFields.length) * 100);

  const confidenceWithScore = {
    ...extracted.confidence,
    overallScore: overallConfidencePercentage,
  };

  return {
    ...extracted,
    confidence: confidenceWithScore,
    rawText: normalized,
    extracted,
    overallConfidence: overallConfidencePercentage >= 75 ? 'high' : overallConfidencePercentage >= 50 ? 'medium' : 'low',
    overallConfidencePercentage,
    recognizedFieldsCount: recognizedCount,
  };
}

export default {
  normalizeOcrText,
  parseApplianceLabel,
};
