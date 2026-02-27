const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
const AIRDNA_HOST = "airdna1.p.rapidapi.com";

export interface AirDNAEstimate {
  annualRevenue: number;
  averageDailyRate: number;
  occupancyRate: number;
}

export async function getAirDNAEstimate(
  address: string,
  bedrooms: number,
  bathrooms: number,
  accommodates?: number
): Promise<AirDNAEstimate> {
  if (!RAPIDAPI_KEY) {
    throw new Error("RAPIDAPI_KEY is not configured");
  }

  const guests = accommodates || Math.max(2, bedrooms * 2);

  const params = new URLSearchParams({
    address: address,
    bedrooms: String(bedrooms),
    bathrooms: String(bathrooms),
    accommodates: String(guests),
  });

  const url = `https://${AIRDNA_HOST}/rentalizer?${params.toString()}`;

  console.log(`[AirDNA API] Fetching estimate for: ${address}, ${bedrooms}bd/${bathrooms}ba`);

  const response = await fetch(url, {
    method: "GET",
    headers: {
      "X-RapidAPI-Key": RAPIDAPI_KEY,
      "X-RapidAPI-Host": AIRDNA_HOST,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`[AirDNA API] Error ${response.status}: ${errorText}`);
    throw new Error(`AirDNA API error: ${response.status}`);
  }

  const data = await response.json();

  if (!data || typeof data !== "object") {
    console.error("[AirDNA API] Invalid response format");
    throw new Error("AirDNA returned invalid data");
  }

  const stats = data.property_stats || {};
  const revenue = stats.revenue || {};
  const adr = stats.adr || {};
  const occupancy = stats.occupancy || {};

  const annualRevenue = revenue.ltm || 0;

  let avgAdr = adr.ltm || 0;
  if (!avgAdr && typeof adr === "object") {
    const adrValues: number[] = [];
    for (const year of Object.keys(adr)) {
      if (year === "ltm") continue;
      const months = adr[year];
      if (typeof months === "object") {
        for (const val of Object.values(months)) {
          if (typeof val === "number" && val > 0) adrValues.push(val);
        }
      }
    }
    if (adrValues.length > 0) {
      avgAdr = adrValues.reduce((a: number, b: number) => a + b, 0) / adrValues.length;
    }
  }

  let avgOcc = 0;
  if (typeof occupancy === "object") {
    const occValues: number[] = [];
    for (const year of Object.keys(occupancy)) {
      if (year === "ltm") continue;
      const months = occupancy[year];
      if (typeof months === "object") {
        for (const val of Object.values(months)) {
          if (typeof val === "number" && val > 0) occValues.push(val);
        }
      }
    }
    if (occValues.length > 0) {
      avgOcc = occValues.reduce((a: number, b: number) => a + b, 0) / occValues.length;
    }
  }

  console.log(`[AirDNA API] Estimate: $${annualRevenue}/yr, ADR $${avgAdr.toFixed(0)}, Occ ${(avgOcc * 100).toFixed(1)}%`);

  return {
    annualRevenue: Math.round(annualRevenue),
    averageDailyRate: Math.round(avgAdr * 100) / 100,
    occupancyRate: Math.round(avgOcc * 10000) / 100,
  };
}

const BASE_REVENUE = 28000;
const PER_BED_REVENUE = 17000;

const VACATION_MARKETS: { name: string; lat: number; lng: number; radius: number; boost: number }[] = [
  { name: "Killington Ski Resort", lat: 43.6045, lng: -72.8032, radius: 20, boost: 1.25 },
  { name: "Pico Mountain", lat: 43.6312, lng: -72.8437, radius: 15, boost: 1.20 },
  { name: "Okemo Mountain", lat: 43.4012, lng: -72.7167, radius: 20, boost: 1.20 },
  { name: "Sugarbush Resort", lat: 44.1356, lng: -72.8979, radius: 20, boost: 1.20 },
  { name: "Stowe Mountain", lat: 44.5284, lng: -72.7815, radius: 20, boost: 1.25 },
  { name: "Jay Peak", lat: 44.9375, lng: -72.5064, radius: 20, boost: 1.15 },
  { name: "Stratton Mountain", lat: 43.1131, lng: -72.9081, radius: 20, boost: 1.20 },
  { name: "Mount Snow", lat: 42.9601, lng: -72.9209, radius: 20, boost: 1.15 },
  { name: "Woodstock VT", lat: 43.6235, lng: -72.5185, radius: 15, boost: 1.15 },
  { name: "Stowe Village", lat: 44.4654, lng: -72.6874, radius: 15, boost: 1.20 },
  { name: "Manchester VT", lat: 43.1631, lng: -73.0723, radius: 15, boost: 1.10 },
  { name: "Lake Champlain (Burlington)", lat: 44.4759, lng: -73.2121, radius: 15, boost: 1.15 },
];

const KNOWN_VACATION_CITIES: Record<string, number> = {
  "mendon": 1.25,
  "killington": 1.35,
  "ludlow": 1.20,
  "stowe": 1.30,
  "warren": 1.20,
  "waitsfield": 1.20,
  "woodstock": 1.15,
  "manchester": 1.10,
  "dover": 1.15,
  "wilmington": 1.15,
  "jamaica": 1.10,
  "winhall": 1.15,
  "plymouth": 1.10,
  "bridgewater": 1.10,
  "sherburne": 1.25,
  "rutland": 1.0,
  "rutland town": 0.90,
  "rutland city": 1.0,
};

const NON_VACATION_PENALTY = 0.70;

function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 3958.8;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function getVacationMarketModifier(
  city?: string,
  lat?: number | null,
  lng?: number | null
): { modifier: number; nearestAttraction: string | null; isVacationMarket: boolean } {
  const cityLower = (city || "").trim().toLowerCase();

  if (cityLower in KNOWN_VACATION_CITIES) {
    const mod = KNOWN_VACATION_CITIES[cityLower];
    const isVac = mod > 1.0;
    let attraction: string | null = null;
    if (cityLower === "mendon" || cityLower === "killington" || cityLower === "sherburne") {
      attraction = "Killington Ski Resort";
    } else if (isVac) {
      attraction = cityLower.charAt(0).toUpperCase() + cityLower.slice(1) + " area";
    }
    return { modifier: mod, nearestAttraction: attraction, isVacationMarket: isVac };
  }

  if (lat != null && lng != null) {
    let bestBoost = 0;
    let bestName: string | null = null;
    for (const market of VACATION_MARKETS) {
      const dist = haversineDistance(lat, lng, market.lat, market.lng);
      if (dist <= market.radius) {
        const proximityFactor = 1 - (dist / market.radius) * 0.3;
        const effectiveBoost = 1 + (market.boost - 1) * proximityFactor;
        if (effectiveBoost > bestBoost) {
          bestBoost = effectiveBoost;
          bestName = market.name;
        }
      }
    }
    if (bestBoost > 1) {
      return { modifier: bestBoost, nearestAttraction: bestName, isVacationMarket: true };
    }
  }

  return { modifier: NON_VACATION_PENALTY, nearestAttraction: null, isVacationMarket: false };
}

export function getFallbackEstimate(
  listingPrice: number,
  bedrooms: number,
  city?: string,
  lotSizeSqft?: number | null,
  lat?: number | null,
  lng?: number | null
): AirDNAEstimate & { vacationMarket: { modifier: number; nearestAttraction: string | null; isVacationMarket: boolean } } {
  const beds = bedrooms || 2;

  let revenue = BASE_REVENUE;
  for (let i = 1; i <= beds; i++) {
    revenue += i <= 4 ? PER_BED_REVENUE : Math.round(PER_BED_REVENUE * 0.85);
  }

  const lotAcres = lotSizeSqft ? lotSizeSqft / 43560 : null;
  let lotMod = 1.0;
  if (lotAcres !== null && lotAcres > 0) {
    if (lotAcres < 0.25) lotMod = 0.85;
    else if (lotAcres < 0.5) lotMod = 0.95;
    else if (lotAcres <= 1.0) lotMod = 1.0;
    else if (lotAcres <= 5.0) lotMod = 1.05;
    else lotMod = 1.10;
  }

  const pricePerBed = listingPrice / Math.max(beds, 1);
  let qualMod = 1.0;
  if (pricePerBed < 50000) qualMod = 0.90;
  else if (pricePerBed < 100000) qualMod = 1.0;
  else if (pricePerBed < 200000) qualMod = 1.05;
  else qualMod = 1.10;

  let lowPriceMod = 1.0;
  if (listingPrice < 100000) lowPriceMod = 0.50;
  else if (listingPrice < 150000) lowPriceMod = 0.60;
  else if (listingPrice < 200000) lowPriceMod = 0.75;
  else if (listingPrice < 250000) lowPriceMod = 0.85;

  const vacationMarket = getVacationMarketModifier(city, lat, lng);

  const annualRevenue = Math.round(revenue * lotMod * qualMod * lowPriceMod * vacationMarket.modifier);

  const baseOcc = beds <= 2 ? 0.65 : beds <= 4 ? 0.62 : 0.58;
  const averageDailyRate = Math.round((annualRevenue / (365 * baseOcc)) * 100) / 100;

  return {
    annualRevenue,
    averageDailyRate,
    occupancyRate: Math.round(baseOcc * 10000) / 100,
    vacationMarket,
  };
}
