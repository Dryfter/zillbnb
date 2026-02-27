import type { ZillowSearchResult } from "@shared/schema";

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
const REALTY_HOST = "realty-in-us.p.rapidapi.com";

interface SearchOptions {
  location: string;
  page?: number;
  limit?: number;
}

function parseCityState(location: string): { city: string; stateCode: string } {
  const parts = location.split(",").map(s => s.trim());
  return {
    city: parts[0] || location,
    stateCode: parts[1] || "VT",
  };
}

export async function searchZillowProperties(options: SearchOptions): Promise<{
  results: ZillowSearchResult[];
  totalResults: number;
  totalPages: number;
}> {
  if (!RAPIDAPI_KEY) {
    throw new Error("RAPIDAPI_KEY is not configured");
  }

  const { city, stateCode } = parseCityState(options.location);
  const limit = options.limit || 42;
  const offset = ((options.page || 1) - 1) * limit;

  const url = `https://${REALTY_HOST}/properties/v3/list`;

  console.log(`[Realty API] Searching: ${city}, ${stateCode}, offset ${offset}`);

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "X-RapidAPI-Key": RAPIDAPI_KEY,
      "X-RapidAPI-Host": REALTY_HOST,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      limit,
      offset,
      status: ["for_sale"],
      city,
      state_code: stateCode,
      type: ["single_family"],
      sort: { direction: "desc", field: "list_date" },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`[Realty API] Error ${response.status}: ${errorText}`);
    throw new Error(`Realty API error: ${response.status}`);
  }

  const data = await response.json();

  const homeSearch = data.data?.home_search;
  const rawResults = homeSearch?.results || [];
  const totalResults = homeSearch?.total || rawResults.length;
  const totalPages = Math.ceil(totalResults / limit);

  const results: ZillowSearchResult[] = rawResults
    .filter((r: any) => r.property_id && r.list_price && r.list_price > 0)
    .map((r: any) => {
      const desc = r.description || {};
      const addr = r.location?.address || {};
      const photoUrl = r.primary_photo?.href
        ? r.primary_photo.href.replace("s.jpg", "od-w480_h360_x2.jpg")
        : null;

      return {
        zpid: String(r.property_id),
        address: addr.line || "Unknown Address",
        city: addr.city || city,
        state: addr.state_code || stateCode,
        zip: addr.postal_code || "00000",
        price: r.list_price,
        bedrooms: typeof desc.beds === "number" ? desc.beds : null,
        bathrooms: typeof desc.baths === "number" ? desc.baths : null,
        livingArea: typeof desc.sqft === "number" ? desc.sqft : null,
        lotSize: typeof desc.lot_sqft === "number" ? desc.lot_sqft : null,
        homeType: desc.type || null,
        yearBuilt: typeof desc.year_built === "number" ? desc.year_built : null,
        imageUrl: photoUrl,
        listingUrl: typeof r.href === "string" ? r.href : null,
        zestimate: null,
        rentZestimate: null,
      };
    });

  console.log(`[Realty API] Found ${results.length} properties (${totalResults} total)`);

  return { results, totalResults, totalPages };
}
