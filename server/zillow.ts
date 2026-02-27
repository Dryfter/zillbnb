import type { ZillowSearchResult } from "@shared/schema";

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
const REALTY_HOST = "realty-in-us.p.rapidapi.com";

interface SearchOptions {
  location: string;
  page?: number;
  limit?: number;
}

const STATE_NAMES: Record<string, string> = {
  alabama: "AL", alaska: "AK", arizona: "AZ", arkansas: "AR", california: "CA",
  colorado: "CO", connecticut: "CT", delaware: "DE", florida: "FL", georgia: "GA",
  hawaii: "HI", idaho: "ID", illinois: "IL", indiana: "IN", iowa: "IA",
  kansas: "KS", kentucky: "KY", louisiana: "LA", maine: "ME", maryland: "MD",
  massachusetts: "MA", michigan: "MI", minnesota: "MN", mississippi: "MS", missouri: "MO",
  montana: "MT", nebraska: "NE", nevada: "NV", "new hampshire": "NH", "new jersey": "NJ",
  "new mexico": "NM", "new york": "NY", "north carolina": "NC", "north dakota": "ND",
  ohio: "OH", oklahoma: "OK", oregon: "OR", pennsylvania: "PA", "rhode island": "RI",
  "south carolina": "SC", "south dakota": "SD", tennessee: "TN", texas: "TX", utah: "UT",
  vermont: "VT", virginia: "VA", washington: "WA", "west virginia": "WV",
  wisconsin: "WI", wyoming: "WY", "district of columbia": "DC",
};

function toStateCode(input: string): string {
  const trimmed = input.trim();
  if (trimmed.length === 2) return trimmed.toUpperCase();
  return STATE_NAMES[trimmed.toLowerCase()] || trimmed.toUpperCase();
}

function parseCityState(location: string): { city: string; stateCode: string } {
  const parts = location.split(",").map(s => s.trim());
  return {
    city: parts[0] || location,
    stateCode: parts[1] ? toStateCode(parts[1]) : "VT",
  };
}

export async function lookupPropertyListing(
  address: string,
  city: string,
  stateCode: string = "VT"
): Promise<{ imageUrl: string | null; listingUrl: string | null }> {
  if (!RAPIDAPI_KEY) {
    return { imageUrl: null, listingUrl: null };
  }

  const url = `https://${REALTY_HOST}/properties/v3/list`;
  const streetNumber = address.match(/^\d+/)?.[0] || "";
  const streetWords = address.replace(/^\d+\s*/, "").split(/\s+/).slice(0, 2).join(" ");
  const keyword = streetNumber ? `${streetNumber} ${streetWords}` : streetWords;

  console.log(`[Property Lookup] Searching: "${keyword}" in ${city}, ${stateCode}`);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "X-RapidAPI-Key": RAPIDAPI_KEY,
        "X-RapidAPI-Host": REALTY_HOST,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        limit: 5,
        offset: 0,
        status: ["for_sale", "sold", "off_market"],
        city,
        state_code: stateCode,
        type: ["single_family"],
        keyword,
      }),
    });

    if (!response.ok) {
      console.log(`[Property Lookup] API returned ${response.status}`);
      return { imageUrl: null, listingUrl: null };
    }

    const data = await response.json();
    const results = data.data?.home_search?.results || [];

    const addrLower = address.toLowerCase().replace(/[^a-z0-9]/g, "");
    const match = results.find((r: any) => {
      const line = (r.location?.address?.line || "").toLowerCase().replace(/[^a-z0-9]/g, "");
      return line === addrLower || line.includes(addrLower) || addrLower.includes(line);
    }) || results[0];

    if (!match) {
      console.log(`[Property Lookup] No results for "${keyword}"`);
      return { imageUrl: null, listingUrl: null };
    }

    const photoUrl = match.primary_photo?.href
      ? match.primary_photo.href.replace("s.jpg", "od-w480_h360_x2.jpg")
      : null;
    const listingUrl = typeof match.href === "string" ? match.href : null;

    console.log(`[Property Lookup] Found: ${match.location?.address?.line}, photo: ${!!photoUrl}, listing: ${!!listingUrl}`);
    return { imageUrl: photoUrl, listingUrl };
  } catch (err) {
    console.log(`[Property Lookup] Error:`, err);
    return { imageUrl: null, listingUrl: null };
  }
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
