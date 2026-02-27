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

const LOCATION_PARAMS: Record<string, { base: number; perBed: number }> = {
  "Mendon": { base: 38000, perBed: 21000 },
  "Rutland": { base: 25000, perBed: 17000 },
  "Rutland Town": { base: 22000, perBed: 15000 },
};

export function getFallbackEstimate(
  listingPrice: number,
  bedrooms: number,
  city?: string,
  lotSizeSqft?: number | null
): AirDNAEstimate {
  const beds = bedrooms || 2;
  const normalizedCity = (city || "").trim();
  const cityKey = Object.keys(LOCATION_PARAMS).find(
    k => k.toLowerCase() === normalizedCity.toLowerCase()
  ) || (normalizedCity.toLowerCase().includes("mendon") ? "Mendon" :
        normalizedCity.toLowerCase().includes("rutland town") ? "Rutland Town" : "Rutland");
  const loc = LOCATION_PARAMS[cityKey];

  let revenue = loc.base;
  for (let i = 1; i <= beds; i++) {
    revenue += i <= 4 ? loc.perBed : Math.round(loc.perBed * 0.85);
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

  const annualRevenue = Math.round(revenue * lotMod * qualMod);

  const baseOcc = beds <= 2 ? 0.65 : beds <= 4 ? 0.62 : 0.58;
  const averageDailyRate = Math.round((annualRevenue / (365 * baseOcc)) * 100) / 100;

  return {
    annualRevenue,
    averageDailyRate,
    occupancyRate: Math.round(baseOcc * 10000) / 100,
  };
}
