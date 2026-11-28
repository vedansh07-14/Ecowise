/**
 * Rule-Based Recommendation Engine for Home Appliances
 *
 * Implements Bureau of Energy Efficiency (BEE) and appliance engineering standards for:
 * - Refrigerators (Door habits, coil ventilation, food placement, thermal mass)
 * - Air Conditioners (BEE 24°C lock, operating duration, sleep timers, weather pre-cooling)
 * - Washing Machines (Full capacity loads, Cold Eco-Wash 30°C vs 60°C, cycle optimization)
 * - Desert Air Coolers (Evaporative water efficiency, 65% RH ceiling, cross-ventilation)
 * - Universal Home Appliances (Standby drain, Geyser thermostats, RO reject water)
 */

export function generateApplianceAuditRecommendations(appliance = {}, usageDetails = {}, weatherContext = null) {
  const category = (appliance.category || '').toLowerCase();
  const recommendations = [];

  const hours = Number(usageDetails.operatingHours ?? appliance.operatingHours ?? 4);
  const setpointTemp = Number(usageDetails.setpointTemp ?? 21);
  const isColdWash = usageDetails.isColdWash !== undefined ? Boolean(usageDetails.isColdWash) : false;
  const isFullLoad = usageDetails.isFullLoad !== undefined ? Boolean(usageDetails.isFullLoad) : true;
  const hasVentilation = usageDetails.hasVentilation !== undefined ? Boolean(usageDetails.hasVentilation) : true;
  const doorOpenFrequency = usageDetails.doorOpenFrequency || 'moderate'; // 'low' | 'moderate' | 'frequent'

  // Ambient weather parameters (if available)
  const ambientTemp = weatherContext?.temperature ?? null;
  const ambientHumidity = weatherContext?.humidity ?? null;

  // 1. REFRIGERATOR RULES
  if (category === 'refrigerator') {
    // Rule 1.1: Door-opening habits
    if (doorOpenFrequency === 'frequent' || doorOpenFrequency === 'moderate') {
      recommendations.push({
        id: 'rec_fridge_door_habits',
        pillar: 'Door-Opening Habits',
        category: 'Behavioral Efficiency',
        priority: 'high',
        icon: 'cube-outline',
        title: 'Minimize Door Open Duration & Check Magnetic Seal',
        advice:
          'Every 10 seconds a refrigerator door remains open introduces warm ambient air, forcing the compressor to run 30-45 minutes longer to recover thermal setpoint. Test your door gasket with the "currency bill test": if a bill slides out easily when the door is shut, replace the magnetic seal.',
        estimatedSavings: 'Save ~12% monthly compressor run time (₹65/mo)',
      });
    }

    // Rule 1.2: Rear ventilation clearance
    recommendations.push({
      id: 'rec_fridge_ventilation',
      pillar: 'Ventilation & Airflow',
      category: 'Hardware Hygiene',
      priority: 'high',
      icon: 'sync-outline',
      title: 'Maintain 10cm Rear Clearance for Condenser Coils',
      advice:
        'Ensure an air gap of at least 7 to 10 cm between the refrigerator back and the kitchen wall. Trapped hot air around condenser coils prevents efficient heat dissipation, causing up to 15% higher electricity consumption. Vacuum coil dust every 6 months.',
      estimatedSavings: 'Save ~15 kWh / month (₹125/mo)',
    });

    // Rule 1.3: Food placement & thermal mass
    recommendations.push({
      id: 'rec_fridge_food_placement',
      pillar: 'Food Placement & Loading',
      category: 'Thermodynamics',
      priority: 'medium',
      icon: 'nutrition-outline',
      title: 'Maintain 70% Optimal Fullness & Avoid Hot Dishes',
      advice:
        'Never place steaming hot leftovers directly into the refrigerator; allow them to cool to room temperature first. Keep the refrigerator approximately 2/3 full: chilled solids act as thermal ballast, reducing cold air loss during door openings while keeping internal circulation vents unobstructed.',
      estimatedSavings: 'Save ~8% thermal load',
    });

    // Rule 1.4: Thermostat Calibration
    recommendations.push({
      id: 'rec_fridge_setpoint',
      pillar: 'Temperature Settings',
      category: 'Thermostat Setpoint',
      priority: 'medium',
      icon: 'thermometer-outline',
      title: 'Calibrate Compartments to 3°C (Fresh Food) & -18°C (Freezer)',
      advice:
        'Setting the fresh food section colder than 3°C wastes electricity without extending food shelf life. Calibrate the refrigerator section to 3°C - 4°C and the freezer to -18°C.',
      estimatedSavings: 'Save ~10 kWh / month',
    });
  }

  // 2. AIR CONDITIONER RULES
  else if (category === 'air_conditioner') {
    // Rule 2.1: Temperature Setpoint (BEE 24°C lock)
    if (setpointTemp < 24) {
      const delta = 24 - setpointTemp;
      const pctSavings = delta * 6;
      recommendations.push({
        id: 'rec_ac_setpoint_bee',
        pillar: 'Temperature Settings',
        category: 'Setpoint Optimization',
        priority: 'high',
        icon: 'thermometer-outline',
        title: `Raise Setpoint from ${setpointTemp}°C to 24°C (BEE Standard)`,
        advice:
          `According to Bureau of Energy Efficiency (BEE) guidelines, each 1°C increase in AC setpoint saves approximately 6% electricity. Increasing your thermostat from ${setpointTemp}°C to 24°C reduces compressor workload by ${pctSavings}% while maintaining human thermal comfort.`,
        estimatedSavings: `Save ~${pctSavings}% power (₹${Math.round(delta * 140)} / month)`,
      });
    }

    // Rule 2.2: Operating duration & ceiling fan assist
    if (hours > 5) {
      recommendations.push({
        id: 'rec_ac_duration_fan',
        pillar: 'Operating Duration',
        category: 'Hybrid Cooling',
        priority: 'high',
        icon: 'time-outline',
        title: 'Use Sleep Timer & Ceiling Fan Wind-Chill Assist',
        advice:
          'Running a low-power ceiling fan (30W) alongside your AC circulates cool air, producing a 2°C perceived cooling wind-chill effect. Program the AC sleep timer to turn off after 4 hours at night once the room is thermally stabilized.',
        estimatedSavings: 'Save ~3.5 kWh / night (₹450/mo)',
      });
    }

    // Rule 2.3: Weather Context (High ambient temperature)
    if (ambientTemp && ambientTemp >= 35) {
      recommendations.push({
        id: 'rec_ac_weather_context',
        pillar: 'Weather Context',
        category: 'Thermal Shielding',
        priority: 'high',
        icon: 'sunny-outline',
        title: `High Ambient Heat (${ambientTemp}°C): Pre-Cool & Block Solar Gain`,
        advice:
          `Extreme outdoor temperature of ${ambientTemp}°C increases external heat infiltration. Draw heavy curtains or reflective blinds across sun-facing windows to block radiant solar heat gain. Pre-cooling before peak afternoon heat prevents the compressor from running continuously at maximum wattage.`,
        estimatedSavings: 'Prevents 20% peak thermal load',
      });
    }

    // Rule 2.4: Bi-weekly filter cleaning
    recommendations.push({
      id: 'rec_ac_filter_hygiene',
      pillar: 'Hardware Hygiene',
      category: 'Airflow Optimization',
      priority: 'medium',
      icon: 'construct-outline',
      title: 'Wash Indoor Air Filters Every 15 Days',
      advice:
        'Dust-clogged mesh filters restrict evaporative airflow, causing ice formation on coils and forcing the blower to work 15% harder. Rinse nylon mesh filters under running tap water every fortnight.',
      estimatedSavings: 'Restores 12% cooling efficiency',
    });
  }

  // 3. WASHING MACHINE RULES
  else if (category === 'washing_machine') {
    // Rule 3.1: Full loads vs partial cycles
    if (!isFullLoad) {
      recommendations.push({
        id: 'rec_wash_full_loads',
        pillar: 'Full Loads',
        category: 'Capacity Optimization',
        priority: 'high',
        icon: 'shirt-outline',
        title: 'Accumulate Full Loads to Avoid Half-Capacity Cycles',
        advice:
          'Washing machines consume roughly the same motor and water volume regardless of laundry weight. Running two half-loads consumes 60% more electricity and 45 Liters more water than a single consolidated full load.',
        estimatedSavings: 'Save ~45 Liters water per load & 12 kWh/mo',
      });
    }

    // Rule 3.2: Suitable wash modes (Cold Eco-Wash vs Heated Cycle)
    if (!isColdWash) {
      recommendations.push({
        id: 'rec_wash_cold_mode',
        pillar: 'Suitable Wash Modes',
        category: 'Thermal Energy Elimination',
        priority: 'high',
        icon: 'water-outline',
        title: 'Switch to Cold Eco-Wash (30°C or Tap Water)',
        advice:
          'Over 85% of total electricity consumed by automatic washing machines goes toward heating internal water to 40°C or 60°C. Modern enzyme laundry detergents clean standard soiled clothes just as effectively in cold water.',
        estimatedSavings: 'Save ~1.4 kWh per wash cycle (₹190/mo)',
      });
    }

    // Rule 3.3: Unnecessary repeated cycles
    recommendations.push({
      id: 'rec_wash_cycle_habits',
      pillar: 'Cycle Optimization',
      category: 'Rinse & Spin Reduction',
      priority: 'medium',
      icon: 'refresh-outline',
      title: 'Eliminate Extra Rinse & Use Quick Wash for Light Soiling',
      advice:
        'Standard cycles provide complete detergent dilution. Disable the "Extra Rinse" option unless household members have severe skin sensitivities. Use the 15-30 minute Quick Wash for lightly worn garments.',
      estimatedSavings: 'Save ~25 Liters water per cycle',
    });

    // Rule 3.4: High spin extraction
    recommendations.push({
      id: 'rec_wash_spin_speed',
      pillar: 'Mechanical Moisture Extraction',
      category: 'Drying Load Relief',
      priority: 'medium',
      icon: 'speedometer-outline',
      title: 'Select 1000+ RPM Spin to Cut Drying Time in Half',
      advice:
        'High-speed centrifugal spin removes maximum residual water from heavy fabrics, drastically cutting indoor humidity and line-drying duration without electric dryer heat.',
      estimatedSavings: 'Removes 30% more moisture mechanically',
    });
  }

  // 4. DESERT AIR COOLER RULES
  else if (category === 'desert_cooler') {
    // Rule 4.1: Water consumption & pump maintenance
    recommendations.push({
      id: 'rec_cooler_water_maintenance',
      pillar: 'Water Consumption',
      category: 'Pad Hygiene & Water Flow',
      priority: 'high',
      icon: 'water',
      title: 'Inspect Water Distribution & Clean Honeycomb Pads',
      advice:
        'Mineral scaling from hard water blocks honeycomb evaporative channels, cutting cooling by 30% and causing uneven water distribution. Flush the tank and descale cooling pads monthly.',
      estimatedSavings: 'Maintains optimal 8-10 L/hr evaporative rate',
    });

    // Rule 4.2: Operating duration & Ambient Humidity Ceiling
    if (ambientHumidity && ambientHumidity >= 65) {
      recommendations.push({
        id: 'rec_cooler_humidity_ceiling',
        pillar: 'Operating Duration',
        category: 'Climate Threshold Warning',
        priority: 'high',
        icon: 'cloud-outline',
        title: `High Ambient Humidity (${ambientHumidity}% RH): Turn Off Water Pump`,
        advice:
          `Current outdoor relative humidity is ${ambientHumidity}%. Evaporative cooling stalls above 65% RH because ambient air cannot absorb additional moisture. Running the cooler in humid weather creates damp, clammy indoor air without cooling. Turn off the water pump and use fan-only mode.`,
        estimatedSavings: 'Saves 40 Liters water/day & stops clamminess',
      });
    } else {
      recommendations.push({
        id: 'rec_cooler_rh_rule',
        pillar: 'Operating Duration',
        category: 'Humidity-Adaptive Scheduling',
        priority: 'medium',
        icon: 'partly-sunny-outline',
        title: 'Operate Evaporative Cooling Below 65% Ambient Humidity',
        advice:
          'Desert coolers achieve peak thermodynamic efficiency in dry, warm climates (May-June). Monitor ambient humidity: during monsoon or overcast periods, switch off the pump to avoid raising indoor humidity.',
        estimatedSavings: 'Saves 35 Liters water & avoids mold risk',
      });
    }

    // Rule 4.3: Appropriate Ventilation
    if (!hasVentilation) {
      recommendations.push({
        id: 'rec_cooler_cross_ventilation',
        pillar: 'Appropriate Ventilation',
        category: 'Cross-Ventilation Requirement',
        priority: 'high',
        icon: 'open-outline',
        title: 'Open Opposite Window for Continuous Cross-Ventilation',
        advice:
          'CRITICAL: Unlike air conditioners which require sealed rooms, desert coolers operate by displacing warm air. You MUST leave an opposite window or door partially open so moisture exhausts outdoors. Sealing the room traps humidity and destroys evaporative cooling.',
        estimatedSavings: 'Prevents 100% suffocating humidity build-up',
      });
    }
  }

  // 5. UNIVERSAL APPLIANCE RULES (Geysers, Dishwashers, RO Purifiers, Standby)
  else {
    recommendations.push({
      id: 'rec_universal_standby',
      pillar: 'Standby Power',
      category: 'Phantom Drain Prevention',
      priority: 'medium',
      icon: 'power-outline',
      title: 'Switch Off at the Wall Socket to Stop Phantom Drain',
      advice:
        'Electronic appliances with digital clocks, standby LEDs, and smart receivers draw 5W to 20W continuously when powered down but left plugged in. Unplug or switch off at the wall socket.',
      estimatedSavings: 'Save ~₹350 / year',
    });
  }

  return recommendations;
}

export const generateAuditRecommendations = (appliance = {}, weatherContext = null) =>
  generateApplianceAuditRecommendations(appliance, {}, weatherContext);

export default {
  generateApplianceAuditRecommendations,
  generateAuditRecommendations,
};
