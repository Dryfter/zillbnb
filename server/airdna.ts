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

export function getFallbackEstimate(listingPrice: number, bedrooms: number): AirDNAEstimate {
  const baseRate = 80 + (bedrooms || 2) * 40;
  const occupancy = 0.55 + Math.random() * 0.15;
  const annualRevenue = Math.round(baseRate * 365 * occupancy);
  
  return {
    annualRevenue,
    averageDailyRate: baseRate,
    occupancyRate: Math.round(occupancy * 10000) / 100,
  };
}
