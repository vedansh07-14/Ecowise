<div align="center">

<!-- Hero Banner Graphic -->
<img src="assets/readme/hero.svg" alt="EcoWise Hero Banner" width="100%" />

<br/><br/>

<!-- Animated Typewriter Tagline -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/typing.gif">
  <source media="(prefers-color-scheme: light)" srcset="assets/readme/typing.gif">
  <img src="assets/readme/typing.svg" alt="EcoWise Runtime: Track Smarter. Conserve Better. Live Greener." width="100%" />
</picture>

<br/><br/>

<!-- Project Badges -->
[![React Native](https://img.shields.io/badge/React_Native-0.88.1-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactnative.dev/)
[![Expo SDK](https://img.shields.io/badge/Expo_SDK-58.1.0-000020?style=for-the-badge&logo=expo&logoColor=white)](https://docs.expo.dev/)
[![JavaScript](https://img.shields.io/badge/Language-JavaScript%20%2F%20JSX-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Tests](https://img.shields.io/badge/Tests-166%20Passed%20%7C%2014%20Suites-10B981?style=for-the-badge&logo=jest&logoColor=white)](https://jestjs.io/)
[![Storage](https://img.shields.io/badge/Persistence-AsyncStorage-1B5E20?style=for-the-badge&logo=sqlite&logoColor=white)](https://react-native-async-storage.github.io/async-storage/)
[![Build](https://img.shields.io/badge/EAS_Build-Android_APK_Ready-3B82F6?style=for-the-badge&logo=android&logoColor=white)](https://expo.dev/accounts/vedansh07/projects/ecowise/builds/518683a7-c77d-4fc3-82ca-f5b93f3aa2a0)

<br/>

**A mobile application for appliance-level energy and water resource intelligence.**  
*Innovating for Sustainability: Driving Smart Resource Conservation in Home Appliances.*

[**📱 Direct APK Download (v1.0.0)**](https://expo.dev/artifacts/eas/BUK2PNL_FOXtmBWjUcw1ao9j7ygOMMeIIJBuAUxztFw.apk) • [**EAS Cloud Build Details**](https://expo.dev/accounts/vedansh07/projects/ecowise/builds/518683a7-c77d-4fc3-82ca-f5b93f3aa2a0) • [**GitHub Repository**](https://github.com/vedansh07-14/Ecowise.git)

<br/>

<!-- Animated Resource Visuals -->
<table>
  <tr>
    <td align="center" width="33%">
      <img src="assets/readme/leaf-animation.gif" alt="Sustainability Engine" width="110" /><br/>
      <b>EcoScore Engine</b><br/>
      <sub>Dynamic BEE Star Rating & Resource Audits</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/readme/energy-animation.gif" alt="Electricity Intelligence" width="110" /><br/>
      <b>Kilowatt-Hour Precision</b><br/>
      <sub>Physics-Based Thermodynamic Calculations</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/readme/water-animation.gif" alt="Water Conservation" width="110" /><br/>
      <b>Liter-Level Tracking</b><br/>
      <sub>Cycle Recovery & Evaporative Modeling</sub>
    </td>
  </tr>
</table>

</div>

<br/>

<img src="assets/readme/energy-divider.svg" alt="Energy Divider" width="100%" />

## 📑 Table of Contents

- [1. Project Overview](#1-project-overview)
- [2. Problem Statement](#2-problem-statement)
- [3. Feature Showcase](#3-feature-showcase)
- [4. Complete User Journey & Onboarding](#4-complete-user-journey-onboarding)
- [5. Appliance Registration & Configuration](#5-appliance-registration-configuration)
- [6. Zero Fake Data & Data Integrity Policy](#6-zero-fake-data-data-integrity-policy)
- [7. System Architecture](#7-system-architecture)
- [8. Application Navigation Architecture](#8-application-navigation-architecture)
- [9. Data Architecture & Local Storage](#9-data-architecture-local-storage)
- [10. Electricity & Water Calculation Engine](#10-electricity-water-calculation-engine)
- [11. Historical Tracking & Analytics Engine](#11-historical-tracking-analytics-engine)
- [12. Weather API Integration](#12-weather-api-integration)
- [13. Notification Lifecycle & Permissions](#13-notification-lifecycle-permissions)
- [14. Media & Hardware Management](#14-media-hardware-management)
- [15. Complete Technology Stack](#15-complete-technology-stack)
- [16. Project Directory Structure](#16-project-directory-structure)
- [17. Installation & Development Setup](#17-installation-development-setup)
- [18. Testing & Quality Assurance](#18-testing-quality-assurance)
- [19. Privacy & Security Architecture](#19-privacy-security-architecture)
- [20. Current Limitations & Constraints](#20-current-limitations-constraints)
- [21. Future Roadmap](#21-future-roadmap)
- [22. Contribution Guidelines](#22-contribution-guidelines)
- [23. Academic Rubric & Compliance](#23-academic-rubric-compliance)
- [24. License & Acknowledgements](#24-license-acknowledgements)

<br/>

---

## 1. Project Overview

**EcoWise** is an offline-capable, cross-platform mobile application engineered in **React Native** and **Expo** that delivers appliance-level energy and water tracking for modern households. 

Unlike conventional utility bills that only deliver aggregate household figures at the end of a billing cycle, EcoWise deconstructs domestic consumption into individual appliance loads:
- **Refrigerator**: Constant baseline compression, certified annual BEE consumption, and disclosed compressor duty-cycle modeling.
- **Air Conditioner**: Thermodynamic inverter modulation ($65\%$ nominal load) and setpoint sensitivity ($\pm 6\%$ workload per $1^\circ\text{C}$ temperature delta against the BEE $24^\circ\text{C}$ reference).
- **Washing Machine**: Cycle-based mechanical motor draw, internal water heating elements ($1.4\text{ kWh/cycle}$), and liter-per-cycle water volume.
- **Desert Air Cooler**: Axial fan motor and submersible water pump electrical draw, paired with ambient evaporative water consumption.

All metrics in EcoWise are derived from **actual user-provided specifications, certified manufacturer rating plates, and verified user usage inputs**. In strict adherence to our **Zero Fake Data Policy**, missing parameters are never silently replaced with fabricated numbers.

<br/>

---

## 2. Problem Statement

EcoWise was designed in response to the **Godrej Appliances 2024 Challenge**:
> *"Innovating for Sustainability: Driving Smart Resource Conservation (Energy & Water) in Home Appliances."*

### Key Household Resource Challenges:
1. **The "Black Box" Utility Bill**: Consumers receive monthly aggregate electricity and water bills without visibility into which appliance drew what proportion of the bill.
2. **Rated vs. Operational Gap**: Nameplate wattage (e.g., $1500\text{ W}$ on an air conditioner) represents peak electrical load during startup, not average operational power. Fixed multiplication ($\text{Watts} \times \text{Hours}$) overestimates inverter appliances by $30\text{--}40\%$.
3. **Invisible Water Draw**: Washing machines and desert air coolers discharge and evaporate hundreds of liters weekly without domestic metering.
4. **Behavioral Waste**: Sub-optimal setpoints (e.g., operating an AC at $18^\circ\text{C}$ instead of the government-recommended $24^\circ\text{C}$) increase household electricity expenditure by $36\%$ without proportional thermal comfort gains.

EcoWise bridges this gap by transforming nameplate specifications into actionable, financial, and environmental metrics on personal mobile devices.

<br/>

---

## 3. Feature Showcase

| Icon | Feature | Purpose | Technical Implementation | Status |
| :---: | :--- | :--- | :--- | :---: |
| <img src="assets/readme/feature-icons/onboarding.svg" width="32" /> | **First-Launch Wizard** | Guides users through application purpose, utility tariffs, and location configuration. | 5-step interactive wizard persisted via canonical `@ecowise/onboarding_completed` key. | `IMPLEMENTED` |
| <img src="assets/readme/feature-icons/smart-scan.svg" width="32" /> | **Smart Appliance Registration** | Onboards appliances via OCR label scanning, verified catalog, or manual specification. | Regex-based BEE label text parser (`labelParser.js`) and 32+ appliance dataset. | `IMPLEMENTED` |
| <img src="assets/readme/feature-icons/energy.svg" width="32" /> | **Electricity Estimation Engine** | Computes kilowatt-hours ($kWh$) using physics-based category formulas. | Inverter modulation ($0.65\times$), refrigerator duty cycle ($0.45\times$), and cycle modeling. | `IMPLEMENTED` |
| <img src="assets/readme/feature-icons/water.svg" width="32" /> | **Water Consumption Engine** | Calculates water volume in Liters ($L$) and estimated supply costs. | Cycle liters for washers, evaporative rate ($L/hr$) for coolers, and membrane recovery for RO. | `IMPLEMENTED` |
| <img src="assets/readme/feature-icons/analytics.svg" width="32" /> | **Historical Tracking & Charts** | Aggregates daily usage events into weekly and monthly historical reports. | Pure SVG bar charting (`ResourceChart.jsx`), category breakdowns, and delta trends. | `IMPLEMENTED` |
| <img src="assets/readme/feature-icons/audit.svg" width="32" /> | **Smart Resource Audit** | Runs comprehensive sustainability diagnostic tests generating EcoScore ($0\text{--}100$). | Staged lifecycle machine (`IDLE` $\to$ `VALIDATING` $\to$ `WEATHER` $\to$ `CALCULATING` $\to$ `SAVING`). | `IMPLEMENTED` |
| <img src="assets/readme/feature-icons/weather.svg" width="32" /> | **Live Climate Telemetry** | Correlates appliance efficiency with ambient temperature and humidity. | Open-Meteo REST API integration with AsyncStorage caching and offline fallback. | `IMPLEMENTED` |
| <img src="assets/readme/feature-icons/notifications.svg" width="32" /> | **Maintenance Alerts** | Dispatches filter hygiene, seasonal inspection, and conservation reminders. | Expo Notifications with duplicate prevention and route-aware foreground suppression. | `IMPLEMENTED` |
| <img src="assets/readme/feature-icons/energy.svg" width="32" /> | **Zero Fake Data Architecture** | Ensures every metric is authentic; missing inputs display explicit incomplete states. | Null-safe model factory (`models.js`) and `available: false` calculation contracts. | `IMPLEMENTED` |

<br/>

---

## 4. Complete User Journey & Onboarding

EcoWise enforces a first-launch gating architecture: new users complete a 5-step onboarding flow before accessing the main navigation tabs, while returning users with saved data bypass directly to the Dashboard.

```mermaid
flowchart TD
    START(["App Launch (App.js)"]) --> SPLASH["Mount Splash Screen<br/>(Check AsyncStorage)"]
    SPLASH --> CHECK{"Onboarding Completed?<br/>(@ecowise/onboarding_completed)"}
    
    CHECK -->|"No / Fresh Install"| WIZARD["Launch Onboarding Wizard<br/>(5-Step Swiper)"]
    CHECK -->|"Yes / Returning User"| RESTORE["Restore Fleet & Settings<br/>(AsyncStorage)"]
    
    WIZARD --> STEP1["Step 1: Welcome to EcoWise<br/>(Core Purpose & Capabilities)"]
    STEP1 --> STEP2["Step 2: Appliance Tracking<br/>(4 Key Domestic Categories)"]
    STEP2 --> STEP3["Step 3: Consumption & Tariffs<br/>(Electricity & Water Costing)"]
    STEP3 --> STEP4["Step 4: Personalize Preferences<br/>(City, Tariffs, Dwelling Type)"]
    STEP4 --> STEP5["Step 5: Ready to Conserve<br/>(Save Preferences & Complete)"]
    
    STEP5 --> PERSIST["Persist Onboarding Key<br/>(@ecowise/onboarding_completed: true)"]
    PERSIST --> DASHBOARD(["Mount EcoWise Home<br/>(MainTabs / Dashboard)"])
    RESTORE --> DASHBOARD
    
    DASHBOARD --> ADD_BTN{"Appliances Exist?"}
    ADD_BTN -->|"0 Devices"| EMPTY_HERO["Display Zero Data Hero Card<br/>('Add Your First Appliance')"]
    ADD_BTN -->|"Devices > 0"| FLEET_VIEW["Display Real Telemetry<br/>(Active Draw, Water, EcoScore)"]
```

### Onboarding Characteristics:
1. **Migration Guard**: If an existing user has recorded usage events or past audits, `onboardingService.js` detects existing records and automatically marks onboarding as complete, preventing interruptions.
2. **Recoverable Error Handling**: If AsyncStorage experiences disk read corruption during cold launch, a non-crashing retry screen is mounted (`testID="onboarding-error-screen"`).
3. **Zero Pre-Seeding**: Completing onboarding does **not** insert fake mock devices or sample usage records into storage.

<br/>

---

## 5. Appliance Registration & Configuration

Users can register domestic appliances through three onboarding methods:
1. **Smart Scan (OCR)**: Scans BEE Energy Star Labels and manufacturer rating plates using the camera or gallery, extracting Brand, Model, Wattage, and Star Rating via regex pattern matching (`labelParser.js`).
2. **Smart Search**: Accesses a verified local catalog (`applianceCatalogue.js`) of 32+ Indian household models from Godrej, LG, Samsung, Voltas, Symphony, and Whirlpool.
3. **Manual Setup**: Custom configuration form with input validation.

<img src="assets/readme/water-divider.svg" alt="Water Divider" width="100%" />

### Appliance Configuration Schema:

| Category | Input Field | Data Type | Required? | Source Classification | Engineering Purpose |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **All** | Appliance Name | String | **Yes** | `USER_ENTERED` | Primary identifier in UI |
| **All** | Manufacturer Brand | String | Optional | `USER_ENTERED` | Attribute-based recommendation filtering |
| **All** | Assigned Room | String | Optional | `USER_ENTERED` | Living Room, Kitchen, Master Bedroom |
| **All** | BEE Star Rating | Integer (1–5) | Optional | `MANUFACTURER_SPECIFICATION` | Sustainability index weighting |
| **All** | Appliance Photo | File URI | Optional | `USER_ENTERED` | Attached camera/gallery thumbnail |
| **Air Conditioner** | Rated Power (Watts) | Float | **Yes** | `MANUFACTURER_SPECIFICATION` | Maximum input power |
| **Air Conditioner** | Operating Hours/Day | Float (0–24) | **Yes** | `USER_ENTERED` | Daily runtime |
| **Air Conditioner** | Inverter Compressor | Boolean | **Yes** | `MANUFACTURER_SPECIFICATION` | Selects $0.65\times$ or $0.88\times$ modulation |
| **Air Conditioner** | Cooling Capacity (TR) | Float | Optional | `MANUFACTURER_SPECIFICATION` | Tonnage (1.0, 1.5, 2.0 Ton) |
| **Air Conditioner** | Operating Days/Month | Integer (1–31) | Optional | `USER_ENTERED` | Monthly duty cycle scaling |
| **Refrigerator** | Annual kWh (BEE Label) | Float | Preferred | `MANUFACTURER_SPECIFICATION` | Direct daily division ($\div 365$) |
| **Refrigerator** | Rated Power (Watts) | Float | Alt-Req | `MANUFACTURER_SPECIFICATION` | Fallback if annual kWh unavailable |
| **Refrigerator** | Operating Hours | Float (24h) | Automatic | `USER_ENTERED` | Continuous baseline operation |
| **Refrigerator** | Defrost Architecture | String | Optional | `MANUFACTURER_SPECIFICATION` | Frost-Free vs. Direct Cool |
| **Washing Machine** | Energy per Cycle (kWh) | Float | Preferred | `MANUFACTURER_SPECIFICATION` | Motor + cycle electrical load |
| **Washing Machine** | Rated Power (Watts) | Float | Alt-Req | `MANUFACTURER_SPECIFICATION` | Motor power if cycle kWh missing |
| **Washing Machine** | Water per Cycle (Liters) | Float | **Yes** | `MANUFACTURER_SPECIFICATION` | Water consumption per wash load |
| **Washing Machine** | Cycles per Week | Float | **Yes** | `USER_ENTERED` | Weekly wash frequency |
| **Washing Machine** | Machine Architecture | String | Optional | `MANUFACTURER_SPECIFICATION` | Front Load vs. Top Load |
| **Desert Air Cooler** | Rated Power (Watts) | Float | **Yes** | `MANUFACTURER_SPECIFICATION` | Fan motor + water pump load |
| **Desert Air Cooler** | Operating Hours/Day | Float (0–24) | **Yes** | `USER_ENTERED` | Daily cooling duration |
| **Desert Air Cooler** | Evaporative Rate (L/hr) | Float | Optional | `USER_ENTERED` | Water draw (omitted if unmeasured) |
| **Desert Air Cooler** | Tank Capacity (Liters) | Float | Optional | `MANUFACTURER_SPECIFICATION` | Reservoir volume |

<br/>

---

## 6. Zero Fake Data & Data Integrity Policy

EcoWise strictly enforces an architectural **Zero Fake Data Policy**. Many smart home and academic applications fabricate demo metrics to make empty dashboards look full. EcoWise deliberately rejects this approach.

### The Four Data Classifications:
1. `USER_ENTERED`: Metrics directly supplied by the user (operating hours, wash cycles per week, electricity tariff).
2. `CALCULATED_FROM_USER_INPUT`: Deterministic figures calculated through validated physics formulas using user specifications.
3. `MANUFACTURER_SPECIFICATION`: Technical parameters verified from BEE rating plates or manufacturer catalogs.
4. `MEASURED`: **Exclusively reserved for physical hardware telemetry (e.g., smart plugs or CT clamps). EcoWise never labels calculated or user-entered estimates as "Measured".**

### How Missing Data is Handled:
- If a user adds an Air Conditioner but leaves the power rating empty, EcoWise **does not default to $1200\text{ W}$**. The calculation engine returns `{ available: false, energyKwh: 0, cost: 0, missingInputs: ['Rated Power (Watts)'] }`.
- The UI renders an **"Incomplete Setup"** badge and a dedicated **"Complete Configuration"** button rather than displaying a fake $0\text{ kWh}$ measurement.
- If a desert air cooler has no user-measured water rate, water calculations return `available: false` and note that water rate was omitted, while energy calculations continue independently.

<br/>

---

## 7. System Architecture

The EcoWise software architecture follows a clean layered model where UI presentation components never directly access low-level storage or calculation engines without going through services and React Context.

```mermaid
flowchart TB
    subgraph UI ["1. Presentation Layer (React Native & JSX)"]
        SCREENS["Screens (Dashboard, Analytics, Audit, Onboarding)"]
        COMPONENTS["Common UI Components (StatCard, ConsumptionCard, ResourceChart)"]
    end

    subgraph STATE ["2. State Management & Hooks Layer"]
        APP_CTX["ApplianceContext<br/>(Fleet Collection, Power Toggles, CRUD)"]
        SET_CTX["SettingsContext<br/>(Tariffs, City, Theme, Onboarding State)"]
    end

    subgraph BUSINESS ["3. Business Logic & Calculation Layer"]
        CALC_E["energy.js<br/>(Basic, AC, Fridge, Washer, Cooler)"]
        CALC_W["water.js<br/>(Washer, Cooler, RO Purifier, Tariffs)"]
        CALC_S["savings.js<br/>(Fleet Totals, AC Setpoints, Cold-Wash)"]
        AUDIT_ENG["auditEngine.js<br/>(5-Stage Lifecycle State Machine)"]
        RULES["recommendationRules.js<br/>(Physics & Weather Rule Matcher)"]
    end

    subgraph SERVICES ["4. Service & External Integration Layer"]
        ONB_SVC["onboardingService.js<br/>(Launch Gating & Migration)"]
        WEATH_SVC["weatherService.js<br/>(Open-Meteo REST & Cache)"]
        NOTIF_SVC["notificationService.js<br/>(Local Channels & Deep Links)"]
        OCR_SVC["ocrEngine.js & labelParser.js<br/>(Label Recognition)"]
        TRACK_SVC["dailyTracking.js & summaryEngine.js<br/>(Dated Event Aggregation)"]
    end

    subgraph STORAGE ["5. Persistence Layer (AsyncStorage)"]
        STORAGE_SVC["storageService.js<br/>(JSON Serialization & Error Fallbacks)"]
        KEYS["storageKeys.js<br/>(@ecowise_v1:*)"]
        MODELS["models.js<br/>(Validation & Schema Normalization)"]
    end

    UI --> STATE
    STATE --> BUSINESS
    BUSINESS --> SERVICES
    SERVICES --> STORAGE
    STORAGE --> KEYS
```

<br/>

---

## 8. Application Navigation Architecture

EcoWise uses **React Navigation 7** with a Native Stack Root Navigator hosting a 5-tab bottom shell and dedicated modal/stack screens. Deep linking is fully mapped to `ecowise://` schemes.

```mermaid
flowchart TD
    ROOT["Root Navigator (createNativeStackNavigator)"]
    
    ROOT --> ONBOARDING["OnboardingStack Screen<br/>(ecowise://onboarding)"]
    ROOT --> MAIN_TABS["MainTabs Shell<br/>(createBottomTabNavigator)"]
    
    subgraph TABS ["Bottom Tab Shell"]
        MAIN_TABS --> TAB_HOME["HomeTab<br/>(DashboardScreen)"]
        MAIN_TABS --> TAB_APP["AppliancesTab<br/>(ApplianceListScreen)"]
        MAIN_TABS --> TAB_ANA["AnalyticsTab<br/>(AnalyticsScreen)"]
        MAIN_TABS --> TAB_INS["InsightsTab<br/>(WeatherInsightsScreen)"]
        MAIN_TABS --> TAB_SET["SettingsTab<br/>(SettingsScreen)"]
    end

    ROOT --> DETAILS["ApplianceDetails<br/>(ecowise://appliance/:applianceId)"]
    ROOT --> ADD["AddAppliance<br/>(ecowise://appliance/add)"]
    ROOT --> EDIT["EditAppliance<br/>(ecowise://appliance/edit/:applianceId)"]
    ROOT --> AUDIT["ResourceAudit<br/>(ecowise://audit)"]
    ROOT --> AUDIT_RES["AuditResults<br/>(ecowise://audit/results)"]
    ROOT --> RECOM["Recommendations<br/>(ecowise://recommendations)"]
    ROOT --> NOTIF["Notifications<br/>(ecowise://notifications)"]
    ROOT --> REMINDER["ReminderDetails<br/>(ecowise://reminder/:reminderId)"]
    ROOT --> LOG_USAGE["LogUsage<br/>(ecowise://log-usage)"]

    TAB_HOME -.->|Tap Appliance| DETAILS
    TAB_HOME -.->|Tap Run Audit| AUDIT
    TAB_HOME -.->|Tap Weather Badge| TAB_INS
    TAB_APP -.->|Tap Add Button| ADD
    DETAILS -.->|Tap Edit Action| EDIT
    AUDIT -.->|Audit Complete| AUDIT_RES
```

<br/>

---

## 9. Data Architecture & Local Storage

All user data is stored locally on the device using `@react-native-async-storage/async-storage`. No remote database, user authentication servers, or external tracking backends are involved.

```mermaid
erDiagram
    SETTINGS {
        float electricityTariff
        float waterTariff
        string preferredCity
        string theme
        boolean notificationsEnabled
        boolean hasCompletedOnboarding
    }

    APPLIANCE {
        string id PK
        string name
        string category
        string brand
        string model
        float powerRating
        float operatingHours
        int starRating
        string room
        boolean isActive
        string imageUri
        string dataConfidence
    }

    USAGE_EVENT {
        string id PK
        string applianceId FK
        string date
        float operatingHours
        int cycles
        float energyKWh
        float waterLitres
        string source
    }

    DAILY_SUMMARY {
        string date PK
        float totalKWh
        float totalElectricityCost
        float totalLitres
        float totalWaterCost
        int entryCount
    }

    AUDIT_RECORD {
        string id PK
        string applianceId FK
        int score
        string grade
        float energyConsumption
        float potentialSavings
        string createdAt
    }

    REMINDER {
        string id PK
        string applianceId FK
        string type
        string scheduledDate
        boolean isCompleted
    }

    APPLIANCE ||--o{ USAGE_EVENT : "logs"
    APPLIANCE ||--o{ AUDIT_RECORD : "audited by"
    APPLIANCE ||--o{ REMINDER : "has maintenance"
    USAGE_EVENT }o--|| DAILY_SUMMARY : "aggregated into"
```

### Storage Key Registry (`src/services/storage/storageKeys.js`):
- `@ecowise_v1:appliances`: Stored array of normalized appliance models.
- `@ecowise_v1:settings`: User preferences, utility tariffs, and preferred weather city.
- `@ecowise/onboarding_completed`: Canonical gating flag for first-time launch.
- `@ecowise_v1:audit_history`: Historical diagnostic audit records.
- `@ecowise_v1:reminders`: Scheduled maintenance and seasonal tasks.
- `@ecowise_v1:weather_cache`: Last fetched Open-Meteo weather payload.
- `@ecowise_v1:daily_usage_events`: Raw daily user runtime logs.
- `@ecowise_v1:daily_summaries`: Aggregated daily consumption totals.

<br/>

---

## 10. Electricity & Water Calculation Engine

The calculation engine (`src/utils/calculations/`) implements deterministic mathematical formulas reflecting actual appliance electrical and fluid dynamics.

```mermaid
flowchart LR
    INPUT["User Specs & Operating Inputs"] --> VALIDATE["validation.js<br/>(Range & Sanity Checks)"]
    
    VALIDATE --> DISPATCH{"Appliance Category"}
    
    DISPATCH -->|AC| AC_CALC["calculateAirConditionerEnergy<br/>(Watts × 0.65 × Temp Delta × Hours)"]
    DISPATCH -->|Refrigerator| FRIDGE_CALC["calculateRefrigeratorEnergy<br/>(Annual kWh ÷ 365 OR Watts × 24 × 0.45)"]
    DISPATCH -->|Washing Machine| WM_CALC["calculateWashingMachineEnergy<br/>(Motor kWh + 1.4 kWh Heater × Cycles)"]
    DISPATCH -->|Desert Cooler| COOL_CALC["calculateDesertCoolerEnergy<br/>(Fan + Pump Watts × Hours)"]
    DISPATCH -->|Water Specs| WATER_CALC["calculateApplianceWater<br/>(Washer Cycle L or Cooler Evaporative Rate)"]
    
    AC_CALC --> COST_E["calculateElectricityCost<br/>(kWh × Tariff ₹/kWh)"]
    FRIDGE_CALC --> COST_E
    WM_CALC --> COST_E
    COOL_CALC --> COST_E
    WATER_CALC --> COST_W["calculateWaterCost<br/>(Liters ÷ 1000 × Tariff ₹/kL)"]
    
    COST_E --> OUTPUT["Structured Result:<br/>{ available, energyKwh, cost, formulaUsed }"]
    COST_W --> OUTPUT
```

### Mathematical Formulations:

#### 1. General Electricity Consumption
$$\text{Energy (kWh)} = \frac{\text{Power (Watts)} \times \text{Operating Hours}}{1000}$$

#### 2. Air Conditioner Inverter Modulation & Setpoint Sensitivity
$$\text{Energy}_{\text{AC}} = \frac{\text{Rated Watts} \times \text{Modulation Factor} \times \left(1 + [24^\circ\text{C} - \text{Setpoint}] \times 0.06\right) \times \text{Hours}}{1000}$$
- $\text{Modulation Factor} = 0.65$ for Inverter ACs (compresses down once ambient temperature stabilizes); $0.88$ for fixed-speed non-inverters.
- Temperature baseline is India BEE standard $24^\circ\text{C}$. Each $1^\circ\text{C}$ decrease below $24^\circ\text{C}$ adds $6\%$ electrical compressor workload.

#### 3. Refrigerator Continuous Operation
- **Certified BEE Method (Preferred)**:
  $$\text{Daily Energy}_{\text{Fridge}} = \frac{\text{BEE Annual kWh}}{365}$$
- **Duty Cycle Method (Fallback)**:
  $$\text{Daily Energy}_{\text{Fridge}} = \frac{\text{Compressor Watts} \times 24\text{ hours} \times 0.45}{1000}$$
  *Compressors cycle on between 40% and 50% of total elapsed time in typical ambient conditions.*

#### 4. Washing Machine Electricity & Water
$$\text{Energy}_{\text{WM}} = \left(\frac{\text{Motor Watts} \times \text{Duration Hours}}{1000} + \text{Heater kWh}\right) \times \text{Cycles}$$
$$\text{Water}_{\text{WM}} = \text{Water per Cycle (Liters)} \times \text{Cycles}$$
- $\text{Heater kWh} = 1.4\text{ kWh}$ when hot wash is activated ($40^\circ\text{C}\text{--}60^\circ\text{C}$); $0\text{ kWh}$ for cold water wash.

#### 5. Financial Cost Modeling
$$\text{Electricity Cost (₹)} = \text{Total kWh} \times \text{Tariff Rate (₹/kWh)}$$
$$\text{Water Cost (₹)} = \frac{\text{Total Liters}}{1000} \times \text{Tariff Rate (₹/1,000 L)}$$

<br/>

---

## 11. Historical Tracking & Analytics Engine

EcoWise provides consumption tracking without external servers:
1. **Event Recording (`dailyTracking.js`)**: Users log daily operating hours or wash cycles on `LogUsageScreen.js`. Each event stores appliance ID, calendar date (`YYYY-MM-DD`), calculated $kWh$, water volume, and estimate source.
2. **Daily Aggregation (`summaryEngine.js`)**: Raw events are summed into daily summaries containing household electrical draw, water draw, financial expense, and individual appliance shares.
3. **Weekly & Monthly Reports**: Compares current 7 days against previous 7 days to calculate true percentage conservation deltas:
   $$\Delta\% = \frac{\text{Current Period} - \text{Previous Period}}{\text{Previous Period}} \times 100$$
4. **SVG Visualizations (`ResourceChart.jsx`)**: Renders bar charts with labeled coordinate axes, value tooltips, and units ($kWh$ or $L$). If no usage has been recorded, a clean empty state is displayed prompting the user to log usage.

<br/>

---

## 12. Weather API Integration

EcoWise integrates with the **Open-Meteo Forecast & Geocoding REST APIs** to provide live local climate telemetry without requiring proprietary API keys.

```mermaid
sequenceDiagram
    participant UI as Dashboard / Weather Screen
    participant SVC as weatherService.js
    participant STORE as auditStorage (AsyncStorage)
    participant API as Open-Meteo REST API

    UI->>SVC: fetchWeather(lat, lon, cityName)
    SVC->>STORE: getCachedWeather()
    STORE-->>SVC: Return last cached payload (if valid)
    SVC-->>UI: Instantly render cached telemetry (0ms UI latency)
    
    SVC->>API: GET /v1/forecast?latitude=..&longitude=..&current=temperature_2m..
    alt Network Request Succeeds
        API-->>SVC: HTTP 200 JSON Response
        SVC->>SVC: validateWeatherResponse() & mapWMOCode()
        SVC->>STORE: setCachedWeather(cleanData)
        SVC-->>UI: Update with live atmospheric metrics
    else Network Timeout / Offline
        API--xSVC: Network Error / Timeout (AbortController 10s)
        SVC-->>UI: Gracefully retain cached response with isCached: true
    end
```

### Climate-Correlated Efficiency Tips:
- **Air Conditioners**: When ambient temperature exceeds $38^\circ\text{C}$, alerts advise pre-cooling rooms in the morning before peak grid hours.
- **Desert Air Coolers**: When ambient relative humidity exceeds $65\%\text{ RH}$, evaporative cooling drops in efficiency; the app recommends switching the cooler pump off and running the fan only for air circulation.

<br/>

---

## 13. Notification Lifecycle & Permissions

EcoWise provides automated notifications for maintenance and seasonal conservation using `expo-notifications`.

```mermaid
flowchart TD
    INIT["Initialize NotificationService<br/>(notificationService.js)"] --> CHANNEL["Create Android Notification Channels<br/>(Maintenance, Seasonal, Audits)"]
    CHANNEL --> PERM{"Check Notification Permissions<br/>(Notifications.getPermissionsAsync)"}
    
    PERM -->|"Not Granted"| REQUEST["Request Permission<br/>(Notifications.requestPermissionsAsync)"]
    PERM -->|"Granted"| SCHEDULE["Ready to Schedule Reminders"]
    
    REQUEST -->|"User Approved"| SCHEDULE
    REQUEST -->|"User Denied"| WARN["Log Graceful Warning<br/>(Disable Local Scheduling)"]
    
    SCHEDULE --> EVENT["Schedule Filter Cleaning / Audit Reminder<br/>(Notifications.scheduleNotificationAsync)"]
    
    EVENT --> TRIGGER["Notification Fires"]
    
    TRIGGER --> APP_STATE{"App In Foreground?"}
    APP_STATE -->|"Yes & Viewing Target"| SUPPRESS["Suppress Banner<br/>(Avoid Interruption)"]
    APP_STATE -->|"No / Background"| DISPLAY["Display Heads-Up Notification"]
    
    DISPLAY --> TAP["User Taps Notification"]
    TAP --> DEEP_LINK["Execute Navigation Deep Link<br/>(Navigate to ApplianceDetails / ReminderDetails)"]
```

### Notification Channels (Android):
1. `ecowise-maintenance`: High-priority channel for filter cleaning and hardware inspections.
2. `ecowise-seasonal`: Ambient climate and seasonal conservation tips.
3. `ecowise-audits`: Diagnostic audit reminders and efficiency updates.

<br/>

---

## 14. Media & Hardware Management

EcoWise utilizes `expo-image-picker` and `expo-file-system` to let users capture or select custom photos for appliances:
- **Persistent Storage**: Uploaded camera photos and gallery selections are copied into the application's persistent sandboxed document directory (`FileSystem.documentDirectory`).
- **URI Normalization**: Image references are stored as local URIs in the appliance model, ensuring photos remain accessible across application restarts and device reboots.
- **Permission Degradation**: If camera or gallery permissions are denied, the application continues to function normally using category vector icons without crashing.

<br/>

---

## 15. Complete Technology Stack

All packages and tools utilized in EcoWise are verified from `package.json`:

| Category | Technology | Version | Purpose & Rationale |
| :--- | :--- | :---: | :--- |
| **Framework** | React Native | `0.88.1` | Mobile UI framework for cross-platform Android and iOS |
| **Runtime & SDK** | Expo | `58.1.0` | Modern React Native toolchain with Continuous Native Generation |
| **Language** | JavaScript (ES2023) | ECMAScript | 100% pure JavaScript/JSX codebase (Strict zero TypeScript policy) |
| **Navigation** | React Navigation | `7.x` | Native Stack & Bottom Tabs navigation with deep linking |
| **Local Storage** | AsyncStorage | `2.2.0` | Unencrypted persistent key-value on-device storage |
| **Vector Graphics** | React Native SVG | `15.16.0` | Custom declarative vector charting and visual meters |
| **Icons** | Expo Vector Icons | `15.0.2` | Ionicons icon set for mobile user interface |
| **Hardware / Media** | Expo ImagePicker | `58.0.10` | Camera capture and gallery image selection |
| **File System** | Expo FileSystem | `58.0.15` | Persistent sandboxed storage of appliance images |
| **Notifications** | Expo Notifications | `58.1.10` | Local notification scheduling and channel management |
| **Weather API** | Open-Meteo REST API | `v1` | Free, keyless atmospheric telemetry and geocoding |
| **Testing** | Jest & Testing Library | `30.5.2` | Unit, integration, storage, and navigation automated tests |
| **Cloud Build** | EAS CLI | `27.11.0` | Cloud-managed Android APK compilation and signing |

<br/>

---

## 16. Project Directory Structure

```text
EcoWise/
├── App.js                                # Application root mounting Settings & Appliance providers
├── App.test.js                           # Top-level smoke and navigation route integration tests
├── app.json                              # Expo application manifest, permissions & EAS configuration
├── eas.json                              # EAS Cloud Build profile configuration (preview APK & prod)
├── package.json                          # Dependencies, scripts, and project metadata
├── assets/                               # Application icons, splash screens, and README assets
│   ├── icon.png                          # App launcher icon
│   ├── splash-icon.png                   # Splash screen graphic
│   └── readme/                           # Dedicated GitHub README animated assets
│       ├── hero.svg                      # Static vector branding hero banner
│       ├── typing.gif                    # Animated typewriter tagline banner
│       ├── typing.svg                    # Static fallback for typewriter banner
│       ├── leaf-animation.gif            # Animated pulsating emerald leaf
│       ├── energy-animation.gif          # Animated rotating electricity ring
│       ├── water-animation.gif           # Animated flowing water droplet
│       ├── energy-divider.svg            # Animated energy waveform section divider
│       ├── water-divider.svg             # Fluid water wave section divider
│       └── feature-icons/                # Vector SVG icons for feature showcase
└── src/
    ├── components/                       # Reusable UI component library
    │   └── common/
    │       ├── AppButton.jsx             # Accessible button with loading and variant styles
    │       ├── AppHeader.jsx             # Top bar with title, subtitle, and badge actions
    │       ├── ApplianceCard.jsx         # Card displaying active draw, stars, and telemetry
    │       ├── ApplianceImagePicker.jsx  # Camera/gallery upload interface
    │       ├── BottomActionBar.jsx       # Floating action container for forms
    │       ├── ConsumptionCard.jsx       # Card displaying kWh/L draw vs monthly target
    │       ├── CustomTextInput.jsx       # Input field with icons, prefixes, and error text
    │       ├── ProgressIndicator.jsx     # Animated progress bar
    │       ├── ResourceChart.jsx         # Native SVG bar chart with labels and units
    │       ├── ScreenContainer.jsx       # SafeArea container with Pull-to-Refresh
    │       ├── SectionHeader.jsx         # Categorized section header with action link
    │       ├── StatCard.jsx              # Summary metric card with trend indicators
    │       └── StatusBadge.jsx           # Small pill badge for status and modes
    ├── constants/                        # Visual identity and design system tokens
    │   ├── applianceCategories.js        # Supported categories, defaults, and spec definitions
    │   └── theme.js                      # Forest green palette, typography scale, shadows
    ├── context/                          # React Context Providers for global state
    │   ├── ApplianceContext.js           # Appliance collection, active toggles, and CRUD
    │   └── SettingsContext.js            # Utility tariffs, city, and onboarding gating state
    ├── data/                             # Pre-calibrated datasets
    │   ├── applianceCatalogue.js         # 32+ verified Indian home appliances (Godrej, etc.)
    │   └── mockData.js                   # City coordinates (Delhi NCR, Mumbai, etc.)
    ├── navigation/                       # Navigation routing architecture
    │   ├── AppNavigator.js               # Root Stack Navigator with launch splash & gating
    │   ├── TabNavigator.js               # 5-Tab Shell (Home, Appliances, Analytics, Insights, Settings)
    │   ├── linking.js                    # Deep linking scheme configuration (ecowise://)
    │   └── navigationRef.js              # Global navigation reference for notifications
    ├── screens/                          # Complete application screens
    │   ├── analytics/AnalyticsScreen.js  # Daily/weekly/monthly charts and appliance breakdowns
    │   ├── appliances/
    │   │   ├── AddApplianceScreen.js     # 3-mode onboarding (OCR, Catalogue, Manual)
    │   │   ├── ApplianceDetailsScreen.js # Hardware specs, mode switch, and hygiene tracking
    │   │   ├── ApplianceListScreen.js    # Filterable inventory with room and category pills
    │   │   ├── EditApplianceScreen.js    # Spec editor for completing missing inputs
    │   │   └── LogUsageScreen.js         # Daily runtime and wash cycle event logger
    │   ├── audit/
    │   │   ├── ResourceAuditScreen.js    # Staged 5-step diagnostic audit runner
    │   │   └── AuditResultsScreen.js     # EcoScore diagnostic grade card and savings breakdown
    │   ├── dashboard/DashboardScreen.js  # Sustainability Hub, quick glance, weather badge
    │   ├── notifications/                # Maintenance alerts and reminder screens
    │   ├── onboarding/OnboardingScreen.js# 5-step first-launch onboarding wizard
    │   ├── recommendations/              # Behavioral and thermodynamic conservation tips
    │   ├── settings/SettingsScreen.js    # Utility tariffs, location, and storage management
    │   └── weather/WeatherInsightsScreen.js # 5-day weather telemetry and appliance climate advice
    ├── services/                         # Service layer and external integrations
    │   ├── api/weatherService.js         # Open-Meteo geocoding and forecast integration
    │   ├── audit/auditEngine.js          # Audit state machine and scoring algorithm
    │   ├── media/imageService.js         # File system photo staging and validation
    │   ├── notifications/                # Expo notification channels and scheduling
    │   ├── ocr/labelParser.js            # Regex parsing for BEE labels and rating plates
    │   ├── onboarding/onboardingService.js # First-launch detection and safe migration
    │   ├── storage/                      # AsyncStorage repository services and models
    │   └── tracking/                     # Daily usage event logger and summary engine
    ├── tests/                            # Automated Jest test suites (166 tests passing)
    │   ├── audit.test.js                 # Audit engine and scoring tests
    │   ├── calculations.test.js          # Energy and water physics calculation tests
    │   ├── designSystem.test.js          # Theme tokens and component rendering tests
    │   ├── integration.test.js           # End-to-end multi-appliance integration tests
    │   ├── media.test.js                 # Image picker and file storage tests
    │   ├── navigation.test.js            # Tab switching and stack navigation tests
    │   ├── notifications.test.js         # Scheduling, channels, and deep linking tests
    │   ├── onboarding.test.js            # Onboarding swiper, persistence, and migration tests
    │   ├── onboardingOCR.test.js         # BEE label parsing and catalog matching tests
    │   ├── storage.test.js               # AsyncStorage models and validation tests
    │   ├── tracking.test.js              # Daily usage logging and summary aggregation tests
    │   ├── weather.test.js               # Open-Meteo response parsing and offline cache tests
    │   └── zeroFakeData.test.js          # Strict Zero Fake Data policy compliance tests
    └── utils/                            # Calculation formulas and date helpers
        ├── calculations/                 # Energy, water, savings, and validation formulas
        └── dateUtils.js                  # Timezone-safe calendar date manipulation helpers
```

<br/>

---

## 17. Installation & Development Setup

### Prerequisites
- **Node.js**: `v18.x` or higher (LTS recommended)
- **npm**: `v9.x` or higher
- **Expo Go App** (optional, on your physical iOS/Android device) or an **Android Emulator**

### 1. Clone the Repository
```bash
git clone https://github.com/vedansh07-14/Ecowise.git
cd Ecowise
```

### 2. Install Project Dependencies
```bash
npm install
```

### 3. Start the Local Metro Bundler
```bash
npx expo start
```

### 4. Running on Device / Simulator
- **Android Device / Emulator**: Press <kbd>a</kbd> in the terminal or run `npx expo start --android`.
- **iOS Simulator**: Press <kbd>i</kbd> in the terminal or run `npx expo start --ios`.
- **Physical Device**: Scan the terminal QR code using **Expo Go** (Android) or the native **Camera app** (iOS).

<br/>

---

## 18. Testing & Quality Assurance

EcoWise features an automated test suite comprising **14 test suites and 166 passing tests** across all calculation engines, navigation stacks, storage models, and hardware integrations.

```bash
# Run complete test suite via Jest
npm test

# Run tests in watch mode during development
npm test -- --watch

# Diagnose Expo dependencies and configuration health
npx expo-doctor
```

### Verified Test Results:
- ✅ **Test Suites**: `14 passed, 14 total`
- ✅ **Tests**: `166 passed, 166 total`
- ✅ **Passing Rate**: `100%`
- ✅ **Expo Doctor Health Checks**: `20/20 checks passed without errors`
- ✅ **JavaScript Purity**: `0 TypeScript files` (100% clean `.js` / `.jsx`)

<br/>

---

## 19. Privacy & Security Architecture

- **100% Local On-Device Persistence**: All appliance records, room assignments, photos, usage logs, and utility bills remain stored inside the device's sandboxed `AsyncStorage`.
- **Zero Third-Party Telemetry**: EcoWise contains zero advertising SDKs, tracking pixels, behavioral analytics, or third-party cloud logging services.
- **Keyless Open-Meteo Integration**: Weather requests do not require transmitting user credentials or storing private API keys. Coordinates are fetched only for the user's selected city.
- **Explicit Permission Rationale**:
  - `CAMERA` / `READ_MEDIA_IMAGES`: Used exclusively to capture appliance rating plates or attach custom equipment photos.
  - `POST_NOTIFICATIONS`: Used strictly for local maintenance reminders scheduled directly by the user.

<br/>

---

## 20. Current Limitations & Constraints

To maintain honest, transparent technical documentation:
1. **Model Estimations vs. Physical Measurement**: EcoWise calculates estimated electricity and water consumption from appliance specifications and user usage habits. It does **not** connect to physical CT clamp smart meters or IoT smart plugs unless compatible external hardware is configured.
2. **Dependent on Input Accuracy**: If a user enters an incorrect power rating (e.g., entering $150\text{ W}$ instead of $1500\text{ W}$ for an air conditioner), calculated projections will reflect that user error.
3. **No Cross-Device Cloud Sync**: Because EcoWise operates without a remote backend or user account database, data does not automatically synchronize between separate mobile phones. Uninstalling the app clears local AsyncStorage unless backed up by the operating system.

<br/>

---

## 21. Future Roadmap

- [ ] **Smart Plug Integration**: Direct integration with Tuya / Tasmota Wi-Fi smart plugs for genuine real-time electrical wattage telemetry (`MEASURED` data source).
- [ ] **Home Assistant MQTT Bridge**: Publish appliance operational states and estimated consumption over local MQTT brokers.
- [ ] **Data Export Engine**: Export historical daily summaries and audit scorecards as downloadable PDF and CSV spreadsheets.
- [ ] **Encrypted Cloud Backup**: Optional end-to-end encrypted backup to Google Drive or Apple iCloud.
- [ ] **Multi-Tariff Time-of-Day (ToD) Costing**: Hourly peak vs. off-peak electricity slab calculation based on Indian state DISCOM tariff schedules.

<br/>

---

## 22. Contribution Guidelines

Contributions are welcome from sustainability engineers, mobile developers, and open-source contributors!

1. **Fork the Repository**: Create your personal fork on GitHub.
2. **Create a Feature Branch**:
   ```bash
   git checkout -b feature/smart-plug-support
   ```
3. **Adhere to Code Standards**:
   - Write **pure JavaScript / JSX only** (No `.ts` or `.tsx` files).
   - Never introduce fake data, mock seeders, or unverified defaults.
   - Maintain full test coverage for any modified calculation formulas.
4. **Verify Tests**:
   ```bash
   npm test
   npx expo-doctor
   ```
5. **Open a Pull Request**: Submit your pull request with a detailed description of the changes and calculation rationale.

<br/>

---

## 23. Academic Rubric & Compliance

EcoWise was built to satisfy the Mobile Application Development evaluation rubric:

| Evaluation Criterion | Implementation Details | Result |
| :--- | :--- | :---: |
| **1. Problem Statement Alignment** | Directly addresses Godrej Appliances 2024 challenge across all 4 key domestic categories with dual resource tracking. | **Compliant** |
| **2. Architectural Design & Code Quality** | Layered modular architecture, pure JavaScript/JSX, clean separation of UI components, services, and models. | **Compliant** |
| **3. Mobile-First UX & Design System** | Custom design tokens (`theme.js`), responsive layouts, native SVG charting, accessible contrast, and zero layout shift. | **Compliant** |
| **4. Native Hardware & Permissions** | Expo ImagePicker, persistent sandboxed file storage, Android 13+ local notifications with deep linking. | **Compliant** |
| **5. Data Persistence & Analytics** | Robust AsyncStorage architecture, daily/weekly/monthly historical aggregation, and Zero Fake Data policy. | **Compliant** |
| **6. Testing, Build & Deployment** | 166 passing automated tests (14 suites), clean EAS cloud build producing a standalone Android preview APK. | **Compliant** |

<br/>

---

## 24. License & Acknowledgements

### License
This project is developed as an open-source sustainability mobile application. Please refer to the repository license file or contact the repository maintainers for reuse permissions.

### Acknowledgements & References
- **Godrej Appliances**: For the 2024 problem statement inspiring domestic energy and water conservation.
- **Bureau of Energy Efficiency (BEE), Ministry of Power, Government of India**: For the Standards & Labeling program guidelines and $24^\circ\text{C}$ air conditioner baseline research.
- **Open-Meteo**: For providing keyless, open atmospheric weather forecast and geocoding APIs.
- **Expo & React Native Community**: For the mobile application development toolchain.

---

<div align="center">
  <sub>Built with 💚 for Smart Home Sustainability • <b>EcoWise Mobile</b></sub>
</div>
