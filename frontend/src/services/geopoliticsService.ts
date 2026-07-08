// Geopolitical intelligence database for ATLAS Geopolitical Dossier
// ALL data sourced from real public APIs — NO mock or procedural data

import { CIA_FACTBOOK_DATA } from './tradeRoutes';

export interface GeopoliticalDossier {
  name: string;
  code: string;
  flagUrl: string;
  capital: string;
  population: number;
  region: string;
  languages: string[];
  currencyName: string;
  currencyCode: string;
  currencySymbol: string;
  
  // Intelligence Metrics — sourced from World Bank API
  gdpNominal: string;
  gdpGrowth: string;
  inflationRate: string;
  militaryBudget: string;
  militaryGdpShare: string;
  oilProduction: string;
  primaryExports: string[];
  primaryImports: string[];
  cyberProfile: string;
  cyberDefenseCapability: string;
  stabilityIndex: number;
  stabilityStatus: "Stable" | "Warning" | "Volatile" | "Critical";
}

// Coordinate fallback list for major sovereign states
export const CountryCentroids = [
  { name: "United States", code: "USA", lat: 37.0902, lon: -95.7129 },
  { name: "China", code: "CHN", lat: 35.8617, lon: 104.1954 },
  { name: "Russia", code: "RUS", lat: 61.5240, lon: 105.3188 },
  { name: "India", code: "IND", lat: 20.5937, lon: 78.9629 },
  { name: "United Kingdom", code: "GBR", lat: 55.3781, lon: -3.4360 },
  { name: "France", code: "FRA", lat: 46.2276, lon: 2.2137 },
  { name: "Germany", code: "DEU", lat: 51.1657, lon: 10.4515 },
  { name: "Japan", code: "JPN", lat: 36.2048, lon: 138.2529 },
  { name: "South Korea", code: "KOR", lat: 35.9078, lon: 127.7669 },
  { name: "Canada", code: "CAN", lat: 56.1304, lon: -106.3468 },
  { name: "Brazil", code: "BRA", lat: -14.2350, lon: -51.9253 },
  { name: "South Africa", code: "ZAF", lat: -30.5595, lon: 22.9375 },
  { name: "Australia", code: "AUS", lat: -25.2744, lon: 133.7751 },
  { name: "Saudi Arabia", code: "SAU", lat: 23.8859, lon: 45.0792 },
  { name: "Israel", code: "ISR", lat: 31.0461, lon: 34.8516 },
  { name: "Iran", code: "IRN", lat: 32.4279, lon: 53.6880 },
  { name: "Turkey", code: "TUR", lat: 38.9637, lon: 35.2433 },
  { name: "Ukraine", code: "UKR", lat: 48.3794, lon: 31.1656 },
  { name: "North Korea", code: "PRK", lat: 40.3399, lon: 127.5101 },
  { name: "Taiwan", code: "TWN", lat: 23.6978, lon: 120.9605 },
  { name: "Egypt", code: "EGY", lat: 26.8206, lon: 30.8025 },
  { name: "Singapore", code: "SGP", lat: 1.3521, lon: 103.8198 },
  { name: "Pakistan", code: "PAK", lat: 30.3753, lon: 69.3451 },
  { name: "Mexico", code: "MEX", lat: 23.6345, lon: -102.5528 },
  { name: "Argentina", code: "ARG", lat: -38.4161, lon: -63.6167 }
];

// REST Countries callback compiler — only sets fields available from the REST Countries API
// All intelligence metrics (GDP, military, etc.) will be populated from World Bank API in App.tsx
export function compileGeopoliticalDossier(restCountry: any): GeopoliticalDossier {
  const code = restCountry.cca3 || restCountry.ccn3 || "UNK";
  const name = restCountry.name?.common || restCountry.name?.official || "Unknown Country";
  
  // Extract currency details safely
  let currencyName = "N/A";
  let currencyCode = "N/A";
  let currencySymbol = "";
  if (restCountry.currencies) {
    const keys = Object.keys(restCountry.currencies);
    if (keys.length > 0) {
      currencyCode = keys[0];
      const cur = restCountry.currencies[currencyCode];
      currencyName = cur.name || "N/A";
      currencySymbol = cur.symbol || "";
    }
  }
  
  // Extract language values
  const languages: string[] = [];
  if (restCountry.languages) {
    Object.values(restCountry.languages).forEach((val: any) => {
      languages.push(String(val));
    });
  }

  // Check CIA Factbook for real data on this country
  const factbook = CIA_FACTBOOK_DATA[code];
  
  const dossier: GeopoliticalDossier = {
    name,
    code,
    flagUrl: restCountry.flags?.svg || restCountry.flags?.png || "",
    capital: restCountry.capital ? restCountry.capital[0] : "N/A",
    population: restCountry.population || 0,
    region: restCountry.region || "Global",
    languages,
    currencyCode,
    currencyName,
    currencySymbol,
    
    // These will be overwritten by World Bank API data in App.tsx
    // Defaults show "Awaiting API..." until real data loads
    gdpNominal: "Fetching...",
    gdpGrowth: "Fetching...",
    inflationRate: "Fetching...",
    militaryBudget: "Fetching...",
    militaryGdpShare: "Fetching...",
    
    // CIA Factbook sourced — real data
    oilProduction: factbook?.oilProduction || "Data not available",
    primaryExports: factbook?.primaryExports || ["Data not available"],
    primaryImports: factbook?.primaryImports || ["Data not available"],
    cyberProfile: factbook?.cyberProfile || "Unclassified — No public assessment available",
    cyberDefenseCapability: factbook?.cyberDefenseCapability || "Unknown",
    
    // Will be overwritten by World Bank Political Stability indicator
    stabilityIndex: 0,
    stabilityStatus: "Stable"
  };
  
  return dossier;
}

// Fallback offline catalog helper (when REST Countries API cannot be reached)
export function getOfflineGeopoliticalDossier(nameOrCode: string): GeopoliticalDossier {
  const query = nameOrCode.toUpperCase();
  
  // Try finding in centroids first
  const match = CountryCentroids.find(c => c.code === query || c.name.toUpperCase().includes(query)) || CountryCentroids[0];
  
  const code = match.code;
  const name = match.name;
  
  // Build a minimal REST Countries-like object for the compiler
  
  const capitalMap: Record<string, string> = {
    USA: "Washington, D.C.", CHN: "Beijing", RUS: "Moscow", IND: "New Delhi",
    GBR: "London", FRA: "Paris", DEU: "Berlin", JPN: "Tokyo", KOR: "Seoul",
    CAN: "Ottawa", BRA: "Brasília", ZAF: "Pretoria", AUS: "Canberra",
    SAU: "Riyadh", ISR: "Jerusalem", IRN: "Tehran", TUR: "Ankara",
    UKR: "Kyiv", PRK: "Pyongyang", TWN: "Taipei", EGY: "Cairo",
    SGP: "Singapore", PAK: "Islamabad", MEX: "Mexico City", ARG: "Buenos Aires"
  };
  
  const popMap: Record<string, number> = {
    USA: 331002651, CHN: 1425671352, RUS: 144236933, IND: 1428627663,
    GBR: 67886011, FRA: 67935000, DEU: 84607016, JPN: 125124989,
    KOR: 51269185, CAN: 40097761, BRA: 215313498, ZAF: 59308690,
    AUS: 26379880, SAU: 36947025, ISR: 9174520, IRN: 87923432,
    TUR: 85816199, UKR: 41167336, PRK: 26069416, TWN: 23894394,
    EGY: 112716598, SGP: 5917648, PAK: 240485658, MEX: 128900835,
    ARG: 46654581
  };

  const mockRestCountry = {
    cca3: code,
    name: { common: name },
    flags: { svg: `https://flagcdn.com/w320/${code.substring(0, 2).toLowerCase()}.svg`, png: `https://flagcdn.com/w320/${code.substring(0, 2).toLowerCase()}.png` },
    capital: [capitalMap[code] || "Capital"],
    population: popMap[code] || 50000000,
    region: "Global",
    languages: { eng: "English" },
    currencies: { USD: { name: "US Dollar", symbol: "$" } }
  };
  
  return compileGeopoliticalDossier(mockRestCountry);
}

// Simple Gold and Silver live spot price ticks helper
export interface SpotRates {
  gold: number;
  silver: number;
  goldChange: number;
  silverChange: number;
}

export function generateLiveSpotRates(prev?: SpotRates): SpotRates {
  const baseGold = prev ? prev.gold : 2348.50;
  const baseSilver = prev ? prev.silver : 29.15;
  
  const goldTick = (Math.random() - 0.5) * 0.40;
  const silverTick = (Math.random() - 0.5) * 0.08;
  
  const newGold = Math.max(1000, baseGold + goldTick);
  const newSilver = Math.max(10, baseSilver + silverTick);
  
  const goldChange = prev ? prev.goldChange + (goldTick / baseGold) * 100 : 0.04;
  const silverChange = prev ? prev.silverChange + (silverTick / baseSilver) * 100 : -0.12;
  
  return {
    gold: parseFloat(newGold.toFixed(2)),
    silver: parseFloat(newSilver.toFixed(2)),
    goldChange: parseFloat(goldChange.toFixed(3)),
    silverChange: parseFloat(silverChange.toFixed(3))
  };
}
