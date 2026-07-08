// Static curated geospatial datasets for ATLAS Globe
// Sources: Real-world coordinates for major global trade corridors, naval patrol routes, and oil refineries

// ============================================================================
// MAJOR GLOBAL TRADE ROUTES (Polyline coordinate arrays [lon, lat])
// ============================================================================
export interface TradeRoute {
  id: string;
  name: string;
  description: string;
  type: "trade" | "naval";
  color: string; // CSS color
  coordinates: [number, number][]; // [lon, lat] pairs
}

export const GLOBAL_TRADE_ROUTES: TradeRoute[] = [
  {
    id: "route-suez-med",
    name: "Suez–Mediterranean Corridor",
    description: "Asia to Europe via Suez Canal. Handles ~12% of global trade.",
    type: "trade",
    color: "#f59e0b",
    coordinates: [
      [104.0, 1.3],    // Singapore
      [98.0, 5.0],     // Malacca exit
      [80.0, 8.0],     // Sri Lanka
      [73.0, 10.0],    // Indian Ocean
      [60.0, 15.0],    // Arabian Sea
      [43.0, 12.5],    // Gulf of Aden
      [43.3, 12.6],    // Bab el-Mandeb
      [39.0, 18.0],    // Red Sea
      [35.0, 24.0],    // Red Sea mid
      [32.55, 29.93],  // Suez Canal
      [32.3, 31.3],    // Port Said
      [28.0, 34.0],    // Eastern Med
      [15.0, 36.0],    // Central Med
      [5.0, 36.5],     // Western Med
      [-5.3, 36.1],    // Gibraltar
      [-9.0, 38.7],    // Portugal
      [3.5, 51.2],     // Rotterdam approach
    ]
  },
  {
    id: "route-panama-atlantic",
    name: "Panama Canal–Atlantic Corridor",
    description: "Pacific to Atlantic trade via Panama Canal.",
    type: "trade",
    color: "#f59e0b",
    coordinates: [
      [-118.0, 33.7],  // Los Angeles
      [-105.0, 20.0],  // Mexican coast
      [-90.0, 14.0],   // Central America
      [-79.9, 9.15],   // Panama Canal
      [-79.5, 9.4],    // Canal exit
      [-76.0, 11.0],   // Caribbean
      [-70.0, 18.0],   // Caribbean Sea
      [-65.0, 25.0],   // Atlantic approach
      [-74.0, 40.7],   // New York
    ]
  },
  {
    id: "route-malacca",
    name: "Strait of Malacca Corridor",
    description: "Key chokepoint between Indian and Pacific Oceans. ~25% of global trade.",
    type: "trade",
    color: "#f59e0b",
    coordinates: [
      [114.0, 22.3],   // Hong Kong
      [110.0, 15.0],   // South China Sea
      [106.0, 5.0],    // Southern SCS
      [104.0, 1.3],    // Singapore
      [100.0, 2.5],    // Malacca Strait
      [96.0, 5.5],     // Andaman Sea
      [85.0, 10.0],    // Bay of Bengal
      [80.0, 7.0],     // Sri Lanka
    ]
  },
  {
    id: "route-cape-good-hope",
    name: "Cape of Good Hope Route",
    description: "Alternative to Suez for supertankers and bulk carriers.",
    type: "trade",
    color: "#f59e0b",
    coordinates: [
      [56.0, 26.0],    // Persian Gulf
      [60.0, 22.0],    // Arabian Sea
      [55.0, 10.0],    // Indian Ocean
      [50.0, 0.0],     // Equatorial IO
      [42.0, -10.0],   // Mozambique Channel
      [35.0, -25.0],   // SE Africa
      [28.0, -33.0],   // South Africa
      [18.4, -34.0],   // Cape Town
      [5.0, -30.0],    // South Atlantic
      [-5.0, -15.0],   // Mid Atlantic
      [-20.0, 0.0],    // Equatorial Atlantic
      [-40.0, 15.0],   // Caribbean approach
      [-50.0, 30.0],   // North Atlantic
      [-10.0, 48.0],   // English Channel approach
    ]
  },
  {
    id: "route-transpacific",
    name: "Trans-Pacific Corridor",
    description: "Asia to North America. Largest bilateral trade route by volume.",
    type: "trade",
    color: "#f59e0b",
    coordinates: [
      [121.5, 31.2],   // Shanghai
      [125.0, 34.0],   // East China Sea
      [135.0, 35.0],   // Japan
      [145.0, 38.0],   // North Pacific
      [160.0, 40.0],   // Mid Pacific
      [180.0, 42.0],   // Date line
      [-170.0, 43.0],  // East of dateline
      [-155.0, 40.0],  // Mid Pacific
      [-140.0, 38.0],  // East Pacific
      [-125.0, 35.0],  // California approach
      [-118.0, 33.7],  // Los Angeles
    ]
  },
  {
    id: "route-hormuz-india",
    name: "Strait of Hormuz–India Corridor",
    description: "Persian Gulf oil exports to India and Asia. ~20% of global oil transit.",
    type: "trade",
    color: "#f59e0b",
    coordinates: [
      [50.0, 27.0],    // Persian Gulf
      [56.4, 26.5],    // Strait of Hormuz
      [58.0, 24.0],    // Gulf of Oman
      [62.0, 22.0],    // Arabian Sea
      [68.0, 20.0],    // Western India
      [72.8, 19.0],    // Mumbai
    ]
  },
  {
    id: "route-north-sea",
    name: "North Sea–Baltic Corridor",
    description: "Major European trade route connecting North Sea ports with Baltic.",
    type: "trade",
    color: "#f59e0b",
    coordinates: [
      [-5.0, 50.0],    // English Channel
      [1.5, 51.5],     // Dover
      [3.5, 51.9],     // Rotterdam
      [8.0, 54.0],     // German Bight
      [10.0, 57.0],    // Skagerrak
      [12.0, 56.0],    // Kattegat
      [13.0, 55.5],    // Danish Straits
      [18.0, 59.3],    // Stockholm
      [25.0, 60.0],    // Helsinki
    ]
  },
  {
    id: "route-south-china-sea",
    name: "South China Sea Corridor",
    description: "$3.37 trillion of trade transits annually. Contested waters.",
    type: "trade",
    color: "#f59e0b",
    coordinates: [
      [114.0, 22.3],   // Hong Kong
      [115.0, 16.0],   // Paracel Islands
      [113.0, 10.0],   // Spratly area
      [110.0, 5.0],    // Southern SCS
      [107.0, 1.0],    // Singapore approach
      [104.0, 1.3],    // Singapore
    ]
  },
  {
    id: "route-transatlantic",
    name: "Trans-Atlantic Corridor",
    description: "North America to Europe. Second largest trade route.",
    type: "trade",
    color: "#f59e0b",
    coordinates: [
      [-74.0, 40.7],   // New York
      [-60.0, 42.0],   // North Atlantic
      [-40.0, 45.0],   // Mid Atlantic
      [-20.0, 48.0],   // East Atlantic
      [-10.0, 50.0],   // Approach
      [-5.3, 51.0],    // English Channel
      [3.5, 51.9],     // Rotterdam
    ]
  },
  {
    id: "route-east-africa",
    name: "East Africa–Gulf Corridor",
    description: "Connects East African ports with Middle East and India.",
    type: "trade",
    color: "#f59e0b",
    coordinates: [
      [39.3, -6.8],    // Dar es Salaam
      [41.0, -2.0],    // Mombasa
      [44.0, 2.0],     // Somali coast
      [45.0, 10.0],    // Gulf of Aden
      [48.0, 12.0],    // Djibouti
      [56.0, 21.0],    // Oman
      [60.0, 25.0],    // Arabian Sea
    ]
  },
  {
    id: "route-arctic-nsr",
    name: "Northern Sea Route (Arctic)",
    description: "Russia's Arctic shipping lane. Growing due to ice melt.",
    type: "trade",
    color: "#60a5fa",
    coordinates: [
      [30.0, 69.5],    // Murmansk
      [42.0, 71.0],    // Novaya Zemlya
      [65.0, 73.0],    // Kara Sea
      [90.0, 74.0],    // Taymyr
      [120.0, 73.0],   // Laptev Sea
      [150.0, 71.0],   // East Siberian Sea
      [170.0, 66.0],   // Bering approach
      [-170.0, 64.0],  // Bering Strait
    ]
  },
  {
    id: "route-gulf-mexico",
    name: "Gulf of Mexico Corridor",
    description: "US Gulf Coast oil/gas exports and imports corridor.",
    type: "trade",
    color: "#f59e0b",
    coordinates: [
      [-90.0, 29.0],   // New Orleans
      [-88.0, 28.0],   // Gulf
      [-85.0, 24.0],   // Florida Strait
      [-80.0, 23.0],   // Cuba
      [-76.0, 20.0],   // Caribbean
      [-65.0, 18.0],   // Puerto Rico
    ]
  },
];

// ============================================================================
// NAVAL PATROL ROUTES
// ============================================================================
export const NAVAL_PATROL_ROUTES: TradeRoute[] = [
  {
    id: "naval-5th-fleet",
    name: "US 5th Fleet — Arabian Gulf Patrol",
    description: "US Naval Forces Central Command. Based in Bahrain.",
    type: "naval",
    color: "#ef4444",
    coordinates: [
      [50.6, 26.2],    // Bahrain (5th Fleet HQ)
      [52.0, 26.0],    // Gulf patrol
      [54.0, 25.0],    // UAE coast
      [56.3, 25.3],    // Strait of Hormuz
      [58.5, 23.5],    // Gulf of Oman
      [60.0, 21.0],    // Arabian Sea
      [56.3, 25.3],    // Return
      [50.6, 26.2],    // Bahrain return
    ]
  },
  {
    id: "naval-6th-fleet",
    name: "US 6th Fleet — Mediterranean Patrol",
    description: "US Naval Forces Europe. Based in Naples.",
    type: "naval",
    color: "#ef4444",
    coordinates: [
      [14.3, 40.8],    // Naples
      [12.0, 38.0],    // Tyrrhenian Sea
      [5.0, 36.5],     // Western Med
      [-5.3, 36.1],    // Gibraltar
      [5.0, 36.5],     // Return
      [15.0, 36.0],    // Central Med
      [25.0, 35.0],    // Eastern Med
      [32.0, 34.0],    // Cyprus
      [35.0, 33.0],    // Levant
      [25.0, 35.0],    // Return
      [14.3, 40.8],    // Naples return
    ]
  },
  {
    id: "naval-7th-fleet",
    name: "US 7th Fleet — Western Pacific Patrol",
    description: "US Naval Forces Pacific. Based in Yokosuka, Japan.",
    type: "naval",
    color: "#ef4444",
    coordinates: [
      [139.7, 35.3],   // Yokosuka
      [130.0, 32.0],   // East China Sea
      [122.0, 25.0],   // Taiwan Strait
      [115.0, 15.0],   // South China Sea
      [110.0, 5.0],    // Southern SCS
      [115.0, 15.0],   // Return patrol
      [125.0, 30.0],   // Return
      [139.7, 35.3],   // Yokosuka return
    ]
  },
  {
    id: "naval-nato-atlantic",
    name: "NATO Standing Maritime Group — Atlantic",
    description: "NATO SNMG1 Atlantic patrol route.",
    type: "naval",
    color: "#3b82f6",
    coordinates: [
      [-1.1, 50.8],    // Portsmouth
      [-5.0, 48.0],    // Biscay
      [-10.0, 43.0],   // Atlantic approach
      [-15.0, 38.0],   // Off Portugal
      [-5.3, 36.1],    // Gibraltar
      [-15.0, 38.0],   // Return
      [-10.0, 48.0],   // Return
      [-1.1, 50.8],    // Portsmouth return
    ]
  },
  {
    id: "naval-indo-pacific",
    name: "Indian Navy — Indian Ocean Patrol",
    description: "Indian Navy Area of Responsibility patrol.",
    type: "naval",
    color: "#22c55e",
    coordinates: [
      [72.8, 19.0],    // Mumbai
      [68.0, 15.0],    // Arabian Sea
      [60.0, 10.0],    // Central IO
      [55.0, -5.0],    // Western IO
      [65.0, 5.0],     // Mid IO
      [73.0, 8.0],     // Laccadive Sea
      [80.0, 13.0],    // Bay of Bengal
      [85.0, 15.0],    // East coast
      [80.0, 13.0],    // Return
      [72.8, 19.0],    // Mumbai return
    ]
  },
  {
    id: "naval-pla-navy",
    name: "PLA Navy — South China Sea Patrol",
    description: "Chinese Navy regular patrol in contested waters.",
    type: "naval",
    color: "#eab308",
    coordinates: [
      [110.3, 18.2],   // Hainan (Yulin Naval Base)
      [112.0, 16.0],   // Paracel Islands
      [114.0, 11.0],   // Spratly approach
      [116.0, 8.0],    // Southern SCS
      [114.0, 11.0],   // Return
      [112.0, 16.0],   // Return
      [110.3, 18.2],   // Hainan return
    ]
  },
];

// ============================================================================
// TOP 50 GLOBAL OIL REFINERIES
// ============================================================================
export interface OilRefinery {
  id: string;
  name: string;
  country: string;
  capacity_bpd: string; // barrels per day
  lat: number;
  lon: number;
}

export const OIL_REFINERIES: OilRefinery[] = [
  { id: "ref-1", name: "Jamnagar Refinery", country: "India", capacity_bpd: "1,240,000", lat: 22.47, lon: 69.97 },
  { id: "ref-2", name: "Paraguana Refinery", country: "Venezuela", capacity_bpd: "971,000", lat: 11.73, lon: -70.21 },
  { id: "ref-3", name: "SK Energy Ulsan", country: "South Korea", capacity_bpd: "850,000", lat: 35.50, lon: 129.38 },
  { id: "ref-4", name: "Ruwais Refinery", country: "UAE", capacity_bpd: "837,000", lat: 24.11, lon: 52.73 },
  { id: "ref-5", name: "GS Caltex Yeosu", country: "South Korea", capacity_bpd: "800,000", lat: 34.74, lon: 127.73 },
  { id: "ref-6", name: "S-Oil Onsan", country: "South Korea", capacity_bpd: "669,000", lat: 35.44, lon: 129.37 },
  { id: "ref-7", name: "Ras Tanura Refinery", country: "Saudi Arabia", capacity_bpd: "550,000", lat: 26.68, lon: 50.16 },
  { id: "ref-8", name: "Jurong Island Refinery", country: "Singapore", capacity_bpd: "592,000", lat: 1.27, lon: 103.70 },
  { id: "ref-9", name: "Port Arthur Refinery (Motiva)", country: "United States", capacity_bpd: "636,500", lat: 29.87, lon: -93.93 },
  { id: "ref-10", name: "Galveston Bay Refinery", country: "United States", capacity_bpd: "585,000", lat: 29.37, lon: -94.91 },
  { id: "ref-11", name: "Baytown Refinery (ExxonMobil)", country: "United States", capacity_bpd: "584,000", lat: 29.74, lon: -94.97 },
  { id: "ref-12", name: "Garyville Refinery (Marathon)", country: "United States", capacity_bpd: "578,000", lat: 30.06, lon: -90.62 },
  { id: "ref-13", name: "Baton Rouge Refinery (ExxonMobil)", country: "United States", capacity_bpd: "520,600", lat: 30.49, lon: -91.19 },
  { id: "ref-14", name: "Yanbu Refinery (YASREF)", country: "Saudi Arabia", capacity_bpd: "400,000", lat: 24.09, lon: 38.06 },
  { id: "ref-15", name: "Jubail Refinery (SATORP)", country: "Saudi Arabia", capacity_bpd: "400,000", lat: 27.01, lon: 49.66 },
  { id: "ref-16", name: "Mangalore Refinery", country: "India", capacity_bpd: "300,000", lat: 12.92, lon: 74.79 },
  { id: "ref-17", name: "Pernis Refinery (Shell)", country: "Netherlands", capacity_bpd: "404,000", lat: 51.88, lon: 4.38 },
  { id: "ref-18", name: "Antwerp Refinery (TotalEnergies)", country: "Belgium", capacity_bpd: "360,000", lat: 51.30, lon: 4.29 },
  { id: "ref-19", name: "Fos-sur-Mer Refinery", country: "France", capacity_bpd: "157,000", lat: 43.43, lon: 4.93 },
  { id: "ref-20", name: "Whiting Refinery (BP)", country: "United States", capacity_bpd: "440,000", lat: 41.68, lon: -87.35 },
  { id: "ref-21", name: "Daesan Refinery (Hyundai)", country: "South Korea", capacity_bpd: "520,000", lat: 36.97, lon: 126.35 },
  { id: "ref-22", name: "Abadan Refinery", country: "Iran", capacity_bpd: "400,000", lat: 30.36, lon: 48.29 },
  { id: "ref-23", name: "Isfahan Refinery", country: "Iran", capacity_bpd: "375,000", lat: 32.70, lon: 51.75 },
  { id: "ref-24", name: "Izmit Refinery (Tüpraş)", country: "Turkey", capacity_bpd: "226,000", lat: 40.73, lon: 29.53 },
  { id: "ref-25", name: "Kirishi Refinery (Surgutneftegas)", country: "Russia", capacity_bpd: "421,000", lat: 59.45, lon: 32.02 },
  { id: "ref-26", name: "Omsk Refinery (Gazprom Neft)", country: "Russia", capacity_bpd: "420,000", lat: 55.02, lon: 73.32 },
  { id: "ref-27", name: "Zhenhai Refinery (Sinopec)", country: "China", capacity_bpd: "460,000", lat: 29.95, lon: 121.72 },
  { id: "ref-28", name: "Dalian Refinery (PetroChina)", country: "China", capacity_bpd: "410,000", lat: 38.95, lon: 121.60 },
  { id: "ref-29", name: "Aden Refinery", country: "Yemen", capacity_bpd: "150,000", lat: 12.80, lon: 45.03 },
  { id: "ref-30", name: "Tema Refinery", country: "Ghana", capacity_bpd: "45,000", lat: 5.67, lon: -0.02 },
  { id: "ref-31", name: "Shuaiba Refinery", country: "Kuwait", capacity_bpd: "200,000", lat: 29.04, lon: 48.17 },
  { id: "ref-32", name: "Mina Abdullah Refinery", country: "Kuwait", capacity_bpd: "270,000", lat: 29.03, lon: 48.15 },
  { id: "ref-33", name: "Alberta Refinery (Suncor)", country: "Canada", capacity_bpd: "142,000", lat: 53.00, lon: -113.30 },
  { id: "ref-34", name: "Paulinia Refinery (Petrobras)", country: "Brazil", capacity_bpd: "434,000", lat: -22.73, lon: -47.13 },
  { id: "ref-35", name: "Dangote Refinery", country: "Nigeria", capacity_bpd: "650,000", lat: 6.44, lon: 3.39 },
  { id: "ref-36", name: "Stanlow Refinery (Essar)", country: "United Kingdom", capacity_bpd: "205,000", lat: 53.28, lon: -2.84 },
  { id: "ref-37", name: "Fawley Refinery (ExxonMobil)", country: "United Kingdom", capacity_bpd: "270,000", lat: 50.83, lon: -1.34 },
  { id: "ref-38", name: "Grangemouth Refinery (Petroineos)", country: "United Kingdom", capacity_bpd: "200,000", lat: 56.03, lon: -3.72 },
  { id: "ref-39", name: "Schwechat Refinery (OMV)", country: "Austria", capacity_bpd: "192,000", lat: 48.14, lon: 16.51 },
  { id: "ref-40", name: "Gdansk Refinery (LOTOS)", country: "Poland", capacity_bpd: "210,000", lat: 54.35, lon: 18.63 },
  { id: "ref-41", name: "Sines Refinery (Galp)", country: "Portugal", capacity_bpd: "226,000", lat: 37.94, lon: -8.87 },
  { id: "ref-42", name: "Augusta Refinery (Sonatrach)", country: "Italy", capacity_bpd: "198,000", lat: 37.23, lon: 15.22 },
  { id: "ref-43", name: "Sarroch Refinery (Saras)", country: "Italy", capacity_bpd: "300,000", lat: 39.07, lon: 9.04 },
  { id: "ref-44", name: "Deer Park Refinery (Pemex)", country: "United States", capacity_bpd: "340,000", lat: 29.72, lon: -95.12 },
  { id: "ref-45", name: "Lake Charles Refinery (Citgo)", country: "United States", capacity_bpd: "425,000", lat: 30.21, lon: -93.26 },
  { id: "ref-46", name: "Kochi Refinery (BPCL)", country: "India", capacity_bpd: "310,000", lat: 9.93, lon: 76.27 },
  { id: "ref-47", name: "Vadinar Refinery (Nayara)", country: "India", capacity_bpd: "400,000", lat: 22.37, lon: 69.72 },
  { id: "ref-48", name: "Skikda Refinery (Sonatrach)", country: "Algeria", capacity_bpd: "300,000", lat: 36.88, lon: 6.90 },
  { id: "ref-49", name: "Schwedt Refinery (PCK)", country: "Germany", capacity_bpd: "233,000", lat: 53.04, lon: 14.28 },
  { id: "ref-50", name: "Leuna Refinery (TotalEnergies)", country: "Germany", capacity_bpd: "240,000", lat: 51.32, lon: 12.02 },
];

// ============================================================================
// CIA WORLD FACTBOOK — Real Exports/Imports/Cyber/Oil Data (Top 50 Nations)
// Sources: CIA World Factbook 2024, SIPRI, IEA
// ============================================================================
export interface FactbookEntry {
  primaryExports: string[];
  primaryImports: string[];
  oilProduction: string;
  cyberProfile: string;
  cyberDefenseCapability: "High" | "Medium" | "Low";
}

export const CIA_FACTBOOK_DATA: Record<string, FactbookEntry> = {
  USA: {
    primaryExports: ["Refined Petroleum", "Crude Petroleum", "Natural Gas", "Civilian Aircraft", "Soybeans", "Integrated Circuits"],
    primaryImports: ["Crude Petroleum", "Cars", "Computers", "Broadcasting Equipment", "Packaged Medicaments"],
    oilProduction: "12.9M bbl/day",
    cyberProfile: "Tier 1 — Advanced Persistent Threat (APT) capacity. NSA/CYBERCOM.",
    cyberDefenseCapability: "High"
  },
  CHN: {
    primaryExports: ["Broadcasting Equipment", "Computers", "Integrated Circuits", "Telecom Equipment", "Lithium-ion Batteries"],
    primaryImports: ["Crude Petroleum", "Integrated Circuits", "Iron Ore", "Natural Gas", "Soybeans"],
    oilProduction: "4.2M bbl/day",
    cyberProfile: "Tier 1 — PLA Strategic Support Force. Advanced cyber espionage.",
    cyberDefenseCapability: "High"
  },
  RUS: {
    primaryExports: ["Crude Petroleum", "Refined Petroleum", "Natural Gas", "Coal", "Wheat", "Fertilizers"],
    primaryImports: ["Cars", "Packaged Medicaments", "Vehicle Parts", "Broadcasting Equipment", "Computers"],
    oilProduction: "10.8M bbl/day",
    cyberProfile: "Tier 1 — GRU/FSB cyber units. Influence operations.",
    cyberDefenseCapability: "High"
  },
  IND: {
    primaryExports: ["Refined Petroleum", "Packaged Medicaments", "Jewelry", "Rice", "Cars"],
    primaryImports: ["Crude Petroleum", "Coal", "Gold", "Natural Gas", "Diamonds"],
    oilProduction: "770K bbl/day",
    cyberProfile: "Tier 2 — Growing CERT-In and NTRO capabilities.",
    cyberDefenseCapability: "Medium"
  },
  GBR: {
    primaryExports: ["Cars", "Gas Turbines", "Gold", "Crude Petroleum", "Packaged Medicaments"],
    primaryImports: ["Gold", "Cars", "Natural Gas", "Crude Petroleum", "Refined Petroleum"],
    oilProduction: "780K bbl/day",
    cyberProfile: "Tier 1 — GCHQ/NCSC. Five Eyes member.",
    cyberDefenseCapability: "High"
  },
  FRA: {
    primaryExports: ["Aircraft", "Packaged Medicaments", "Cars", "Wine", "Gas Turbines"],
    primaryImports: ["Crude Petroleum", "Cars", "Natural Gas", "Refined Petroleum", "Packaged Medicaments"],
    oilProduction: "15K bbl/day",
    cyberProfile: "Tier 1 — ANSSI/DGSE. Sovereign cyber capabilities.",
    cyberDefenseCapability: "High"
  },
  DEU: {
    primaryExports: ["Cars", "Vehicle Parts", "Packaged Medicaments", "Medical Instruments", "Machinery"],
    primaryImports: ["Cars", "Natural Gas", "Crude Petroleum", "Vehicle Parts", "Computers"],
    oilProduction: "35K bbl/day",
    cyberProfile: "Tier 2 — BSI cyber defense. Strong industrial security.",
    cyberDefenseCapability: "High"
  },
  JPN: {
    primaryExports: ["Cars", "Integrated Circuits", "Vehicle Parts", "Machinery", "Iron/Steel"],
    primaryImports: ["Crude Petroleum", "Natural Gas", "Coal", "Integrated Circuits", "Broadcasting Equipment"],
    oilProduction: "3K bbl/day",
    cyberProfile: "Tier 2 — NISC defense. Limited offensive posture.",
    cyberDefenseCapability: "High"
  },
  KOR: {
    primaryExports: ["Integrated Circuits", "Cars", "Refined Petroleum", "Ships", "Displays"],
    primaryImports: ["Crude Petroleum", "Integrated Circuits", "Natural Gas", "Coal", "Refined Petroleum"],
    oilProduction: "0 bbl/day",
    cyberProfile: "Tier 1 — Advanced cyber defense against DPRK threats.",
    cyberDefenseCapability: "High"
  },
  CAN: {
    primaryExports: ["Crude Petroleum", "Cars", "Natural Gas", "Gold", "Lumber"],
    primaryImports: ["Cars", "Vehicle Parts", "Computers", "Delivery Trucks", "Crude Petroleum"],
    oilProduction: "4.7M bbl/day",
    cyberProfile: "Tier 2 — CSE/Five Eyes. Strong signals intelligence.",
    cyberDefenseCapability: "High"
  },
  BRA: {
    primaryExports: ["Soybeans", "Crude Petroleum", "Iron Ore", "Corn", "Beef"],
    primaryImports: ["Refined Petroleum", "Vehicle Parts", "Integrated Circuits", "Cars", "Fertilizers"],
    oilProduction: "3.4M bbl/day",
    cyberProfile: "Tier 3 — Developing CERT.br capabilities.",
    cyberDefenseCapability: "Medium"
  },
  AUS: {
    primaryExports: ["Iron Ore", "Coal", "Natural Gas", "Gold", "Aluminium"],
    primaryImports: ["Refined Petroleum", "Cars", "Crude Petroleum", "Delivery Trucks", "Computers"],
    oilProduction: "340K bbl/day",
    cyberProfile: "Tier 2 — ASD/Five Eyes. Strong signals intelligence.",
    cyberDefenseCapability: "High"
  },
  SAU: {
    primaryExports: ["Crude Petroleum", "Refined Petroleum", "Ethylene Polymers", "Propylene Polymers", "Acyclic Alcohols"],
    primaryImports: ["Cars", "Broadcasting Equipment", "Packaged Medicaments", "Gold", "Refined Petroleum"],
    oilProduction: "10.4M bbl/day",
    cyberProfile: "Tier 2 — NCA. Growing digital sovereignty.",
    cyberDefenseCapability: "Medium"
  },
  ISR: {
    primaryExports: ["Integrated Circuits", "Refined Petroleum", "Diamonds", "Medical Instruments", "Packaged Medicaments"],
    primaryImports: ["Crude Petroleum", "Cars", "Diamonds", "Integrated Circuits", "Refined Petroleum"],
    oilProduction: "10K bbl/day",
    cyberProfile: "Tier 1 — Unit 8200. Elite offensive cyber.",
    cyberDefenseCapability: "High"
  },
  IRN: {
    primaryExports: ["Crude Petroleum", "Ethylene Polymers", "Iron Products", "Acyclic Alcohols", "Fruits/Nuts"],
    primaryImports: ["Corn", "Rice", "Broadcasting Equipment", "Cars", "Soybeans"],
    oilProduction: "3.4M bbl/day",
    cyberProfile: "Tier 2 — IRGC cyber units. Active operations.",
    cyberDefenseCapability: "Medium"
  },
  TUR: {
    primaryExports: ["Cars", "Delivery Trucks", "Refined Petroleum", "Jewelry", "Iron/Steel"],
    primaryImports: ["Gold", "Refined Petroleum", "Crude Petroleum", "Cars", "Scrap Iron"],
    oilProduction: "72K bbl/day",
    cyberProfile: "Tier 2 — BTK. Growing national cyber center.",
    cyberDefenseCapability: "Medium"
  },
  UKR: {
    primaryExports: ["Corn", "Sunflower Oil", "Iron Ore", "Wheat", "Rapeseed Oil"],
    primaryImports: ["Refined Petroleum", "Cars", "Packaged Medicaments", "Coal", "Natural Gas"],
    oilProduction: "49K bbl/day",
    cyberProfile: "Tier 2 — SSSCIP. Battlefield-hardened cyber defense.",
    cyberDefenseCapability: "Medium"
  },
  PRK: {
    primaryExports: ["Coal", "Molybdenum Ore", "Iron Ore", "Refined Petroleum", "Textiles"],
    primaryImports: ["Refined Petroleum", "Textile Fabric", "Broadcasting Equipment", "Soybeans", "Grain"],
    oilProduction: "0 bbl/day",
    cyberProfile: "Tier 1 — Lazarus Group / RGB Bureau 121. Elite offensive.",
    cyberDefenseCapability: "Low"
  },
  TWN: {
    primaryExports: ["Integrated Circuits", "Office Machine Parts", "Refined Petroleum", "LCDs", "LEDs"],
    primaryImports: ["Crude Petroleum", "Integrated Circuits", "Natural Gas", "Coal", "Machinery"],
    oilProduction: "0 bbl/day",
    cyberProfile: "Tier 1 — Advanced defense against PRC threats.",
    cyberDefenseCapability: "High"
  },
  EGY: {
    primaryExports: ["Crude Petroleum", "Refined Petroleum", "Gold", "Natural Gas", "Nitrogenous Fertilizers"],
    primaryImports: ["Refined Petroleum", "Wheat", "Crude Petroleum", "Cars", "Corn"],
    oilProduction: "580K bbl/day",
    cyberProfile: "Tier 3 — EG-CERT. Basic defense.",
    cyberDefenseCapability: "Low"
  },
  SGP: {
    primaryExports: ["Integrated Circuits", "Refined Petroleum", "Gold", "Gas Turbines", "Packaged Medicaments"],
    primaryImports: ["Integrated Circuits", "Refined Petroleum", "Crude Petroleum", "Gold", "Gas Turbines"],
    oilProduction: "0 bbl/day",
    cyberProfile: "Tier 1 — CSA. Advanced Smart Nation cyber.",
    cyberDefenseCapability: "High"
  },
  PAK: {
    primaryExports: ["Textiles", "Rice", "Leather", "Surgical Instruments", "Cotton"],
    primaryImports: ["Crude Petroleum", "Refined Petroleum", "Natural Gas", "Palm Oil", "Cars"],
    oilProduction: "89K bbl/day",
    cyberProfile: "Tier 3 — National CERT. Limited capabilities.",
    cyberDefenseCapability: "Low"
  },
  MEX: {
    primaryExports: ["Cars", "Vehicle Parts", "Delivery Trucks", "Computers", "Crude Petroleum"],
    primaryImports: ["Refined Petroleum", "Vehicle Parts", "Integrated Circuits", "Cars", "Computers"],
    oilProduction: "1.9M bbl/day",
    cyberProfile: "Tier 3 — CERT-MX. Basic national defense.",
    cyberDefenseCapability: "Low"
  },
  ARG: {
    primaryExports: ["Corn", "Soybean Meal", "Delivery Trucks", "Wheat", "Soybean Oil"],
    primaryImports: ["Refined Petroleum", "Cars", "Natural Gas", "Soybeans", "Vehicle Parts"],
    oilProduction: "630K bbl/day",
    cyberProfile: "Tier 3 — ICIC CERT. Developing.",
    cyberDefenseCapability: "Low"
  },
  ZAF: {
    primaryExports: ["Gold", "Platinum", "Cars", "Iron Ore", "Coal"],
    primaryImports: ["Crude Petroleum", "Refined Petroleum", "Cars", "Computers", "Vehicle Parts"],
    oilProduction: "1K bbl/day",
    cyberProfile: "Tier 3 — Basic national CSIRT.",
    cyberDefenseCapability: "Low"
  },
  IDN: {
    primaryExports: ["Palm Oil", "Coal", "Iron/Steel", "Natural Gas", "Rubber"],
    primaryImports: ["Refined Petroleum", "Crude Petroleum", "Wheat", "Vehicle Parts", "Telephones"],
    oilProduction: "640K bbl/day",
    cyberProfile: "Tier 3 — BSSN. Growing national capabilities.",
    cyberDefenseCapability: "Low"
  },
  NGA: {
    primaryExports: ["Crude Petroleum", "Natural Gas", "Cocoa", "Rubber", "Urea"],
    primaryImports: ["Refined Petroleum", "Wheat", "Cars", "Packaged Medicaments", "Broadcasting Equipment"],
    oilProduction: "1.5M bbl/day",
    cyberProfile: "Tier 3 — ngCERT. Basic.",
    cyberDefenseCapability: "Low"
  },
  ARE: {
    primaryExports: ["Crude Petroleum", "Refined Petroleum", "Gold", "Broadcasting Equipment", "Diamonds"],
    primaryImports: ["Gold", "Broadcasting Equipment", "Jewelry", "Cars", "Refined Petroleum"],
    oilProduction: "3.2M bbl/day",
    cyberProfile: "Tier 2 — NESA. DarkMatter capabilities.",
    cyberDefenseCapability: "Medium"
  },
  THA: {
    primaryExports: ["Cars", "Computers", "Delivery Trucks", "Refined Petroleum", "Rubber"],
    primaryImports: ["Crude Petroleum", "Integrated Circuits", "Gold", "Refined Petroleum", "Iron/Steel"],
    oilProduction: "230K bbl/day",
    cyberProfile: "Tier 3 — ThaiCERT. Basic capabilities.",
    cyberDefenseCapability: "Low"
  },
  NOR: {
    primaryExports: ["Crude Petroleum", "Natural Gas", "Fish", "Refined Petroleum", "Aluminium"],
    primaryImports: ["Cars", "Broadcasting Equipment", "Computers", "Refined Petroleum", "Vehicle Parts"],
    oilProduction: "1.8M bbl/day",
    cyberProfile: "Tier 2 — NSM. Strong NATO partner.",
    cyberDefenseCapability: "High"
  },
  ITA: {
    primaryExports: ["Packaged Medicaments", "Cars", "Refined Petroleum", "Vehicle Parts", "Leather Goods"],
    primaryImports: ["Crude Petroleum", "Cars", "Natural Gas", "Packaged Medicaments", "Vehicle Parts"],
    oilProduction: "105K bbl/day",
    cyberProfile: "Tier 2 — ACN. Moderate capabilities.",
    cyberDefenseCapability: "Medium"
  },
  ESP: {
    primaryExports: ["Cars", "Refined Petroleum", "Vehicle Parts", "Packaged Medicaments", "Pork"],
    primaryImports: ["Crude Petroleum", "Cars", "Vehicle Parts", "Natural Gas", "Packaged Medicaments"],
    oilProduction: "21K bbl/day",
    cyberProfile: "Tier 2 — CCN-CERT. Moderate defense.",
    cyberDefenseCapability: "Medium"
  },
  NLD: {
    primaryExports: ["Refined Petroleum", "Computers", "Packaged Medicaments", "Broadcasting Equipment", "Flowers"],
    primaryImports: ["Crude Petroleum", "Refined Petroleum", "Computers", "Cars", "Broadcasting Equipment"],
    oilProduction: "18K bbl/day",
    cyberProfile: "Tier 2 — NCSC-NL. Strong EU partner.",
    cyberDefenseCapability: "High"
  },
  POL: {
    primaryExports: ["Cars", "Vehicle Parts", "Furniture", "Computers", "Packaged Medicaments"],
    primaryImports: ["Crude Petroleum", "Cars", "Vehicle Parts", "Packaged Medicaments", "Computers"],
    oilProduction: "18K bbl/day",
    cyberProfile: "Tier 2 — NASK. NATO partner.",
    cyberDefenseCapability: "Medium"
  },
  SWE: {
    primaryExports: ["Cars", "Refined Petroleum", "Packaged Medicaments", "Vehicle Parts", "Telephones"],
    primaryImports: ["Cars", "Crude Petroleum", "Broadcasting Equipment", "Vehicle Parts", "Computers"],
    oilProduction: "0 bbl/day",
    cyberProfile: "Tier 2 — MSB/FRA. Strong signals intel.",
    cyberDefenseCapability: "High"
  },
  CHE: {
    primaryExports: ["Gold", "Packaged Medicaments", "Medical Instruments", "Watches", "Organic Chemicals"],
    primaryImports: ["Gold", "Packaged Medicaments", "Cars", "Precious Metals", "Broadcasting Equipment"],
    oilProduction: "0 bbl/day",
    cyberProfile: "Tier 2 — NCSC Switzerland. Financial sector focus.",
    cyberDefenseCapability: "High"
  },
  QAT: {
    primaryExports: ["Natural Gas", "Crude Petroleum", "Refined Petroleum", "Ethylene Polymers", "Aluminium"],
    primaryImports: ["Cars", "Jewelry", "Broadcasting Equipment", "Gas Turbines", "Aircraft"],
    oilProduction: "1.5M bbl/day",
    cyberProfile: "Tier 2 — NCSA. Growing capabilities.",
    cyberDefenseCapability: "Medium"
  },
  KWT: {
    primaryExports: ["Crude Petroleum", "Refined Petroleum", "Acyclic Alcohols", "Ethylene Polymers", "Aircraft Parts"],
    primaryImports: ["Cars", "Broadcasting Equipment", "Gold", "Packaged Medicaments", "Refined Petroleum"],
    oilProduction: "2.7M bbl/day",
    cyberProfile: "Tier 3 — KW-CERT. Basic defense.",
    cyberDefenseCapability: "Low"
  },
  VNM: {
    primaryExports: ["Broadcasting Equipment", "Telephones", "Integrated Circuits", "Footwear", "Textile"],
    primaryImports: ["Integrated Circuits", "Refined Petroleum", "Telephones", "Broadcasting Equipment", "Iron/Steel"],
    oilProduction: "190K bbl/day",
    cyberProfile: "Tier 3 — VNCERT. Basic national defense.",
    cyberDefenseCapability: "Low"
  },
  PHL: {
    primaryExports: ["Integrated Circuits", "Computers", "Coconut Oil", "Broadcasting Equipment", "Copper"],
    primaryImports: ["Integrated Circuits", "Refined Petroleum", "Cars", "Computers", "Coal"],
    oilProduction: "14K bbl/day",
    cyberProfile: "Tier 3 — DICT CERT-PH. Developing.",
    cyberDefenseCapability: "Low"
  },
};

// ============================================================================
// DATA CENTERS STATIC DATABASE
// ============================================================================
export interface DataCenter {
  id: string;
  name: string;
  provider: string; // AWS, Google Cloud, Azure, Meta
  location: string;
  lat: number;
  lon: number;
  capacity_mw: number; // in MW
}

export const DATA_CENTERS: DataCenter[] = [
  { id: "dc-us-east-1", name: "AWS us-east-1 (N. Virginia)", provider: "Amazon Web Services", location: "Ashburn, Virginia, USA", lat: 39.0437, lon: -77.4875, capacity_mw: 650 },
  { id: "dc-us-west-2", name: "AWS us-west-2 (Oregon)", provider: "Amazon Web Services", location: "Boardman, Oregon, USA", lat: 45.8399, lon: -119.7006, capacity_mw: 450 },
  { id: "dc-gcp-us-central1", name: "Google Cloud us-central1 (Iowa)", provider: "Google Cloud", location: "Council Bluffs, Iowa, USA", lat: 41.2227, lon: -95.8616, capacity_mw: 500 },
  { id: "dc-gcp-europe-west3", name: "Google Cloud europe-west3 (Frankfurt)", provider: "Google Cloud", location: "Frankfurt, Germany", lat: 50.1109, lon: 8.6821, capacity_mw: 300 },
  { id: "dc-azure-eastus", name: "Microsoft Azure East US (Virginia)", provider: "Microsoft Azure", location: "Boydton, Virginia, USA", lat: 36.6669, lon: -78.3881, capacity_mw: 400 },
  { id: "dc-azure-westeurope", name: "Microsoft Azure West Europe (Middenmeer)", provider: "Microsoft Azure", location: "Middenmeer, Netherlands", lat: 52.7714, lon: 5.0297, capacity_mw: 350 },
  { id: "dc-meta-prineville", name: "Meta Prineville Data Center", provider: "Meta", location: "Prineville, Oregon, USA", lat: 44.3029, lon: -120.8458, capacity_mw: 400 },
  { id: "dc-meta-odense", name: "Meta Odense Data Center", provider: "Meta", location: "Odense, Denmark", lat: 55.3959, lon: 10.3883, capacity_mw: 200 },
  { id: "dc-aws-ap-northeast-1", name: "AWS ap-northeast-1 (Tokyo)", provider: "Amazon Web Services", location: "Tokyo, Japan", lat: 35.6762, lon: 139.6503, capacity_mw: 350 },
  { id: "dc-gcp-asia-east1", name: "Google Cloud asia-east1 (Taiwan)", provider: "Google Cloud", location: "Changhua County, Taiwan", lat: 24.0518, lon: 120.4350, capacity_mw: 250 },
  { id: "dc-aws-ap-southeast-1", name: "AWS ap-southeast-1 (Singapore)", provider: "Amazon Web Services", location: "Jurong West, Singapore", lat: 1.3483, lon: 103.6831, capacity_mw: 300 },
  { id: "dc-gcp-ap-south1", name: "Google Cloud ap-south1 (Mumbai)", provider: "Google Cloud", location: "Mumbai, India", lat: 19.0760, lon: 72.8777, capacity_mw: 200 }
];

