import type { ZillowSearchResult } from "@shared/schema";

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
const ZILLOW_HOST = "zillow-com1.p.rapidapi.com";

interface ZillowSearchOptions {
  location: string;
  page?: number;
}

export async function searchZillowProperties(options: ZillowSearchOptions): Promise<{
  results: ZillowSearchResult[];
  totalResults: number;
  totalPages: number;
}> {
  if (!RAPIDAPI_KEY) {
    throw new Error("RAPIDAPI_KEY is not configured");
  }

  const params = new URLSearchParams({
    location: options.location,
    status_type: "ForSale",
    home_type: "Houses",
  });

  if (options.page && options.page > 1) {
    params.set("page", String(options.page));
  }

  const url = `https://${ZILLOW_HOST}/propertyExtendedSearch?${params.toString()}`;

  console.log(`[Zillow API] Searching: ${options.location}, page ${options.page || 1}`);

  const response = await fetch(url, {
    method: "GET",
    headers: {
      "X-RapidAPI-Key": RAPIDAPI_KEY,
      "X-RapidAPI-Host": ZILLOW_HOST,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`[Zillow API] Error ${response.status}: ${errorText}`);
    throw new Error(`Zillow API error: ${response.status}`);
  }

  const data = await response.json();

  const props = data.props || [];
  const totalResults = data.totalResultCount || props.length;
  const totalPages = data.totalPages || 1;

  const results: ZillowSearchResult[] = props
    .filter((prop: any) => prop.zpid && prop.price && prop.price > 0)
    .map((prop: any) => {
      const addr = prop.address || {};
      return {
        zpid: String(prop.zpid),
        address: typeof addr === "string" ? addr : (addr.streetAddress || prop.streetAddress || "Unknown Address"),
        city: addr.city || prop.city || "Unknown",
        state: addr.state || prop.state || "Unknown",
        zip: addr.zipcode || prop.zipcode || "00000",
        price: prop.price,
        bedrooms: typeof prop.bedrooms === "number" ? prop.bedrooms : null,
        bathrooms: typeof prop.bathrooms === "number" ? prop.bathrooms : null,
        livingArea: typeof prop.livingArea === "number" ? prop.livingArea : null,
        lotSize: typeof (prop.lotAreaValue ?? prop.lotSize) === "number" ? (prop.lotAreaValue ?? prop.lotSize) : null,
        homeType: prop.homeType || null,
        yearBuilt: typeof prop.yearBuilt === "number" ? prop.yearBuilt : null,
        imageUrl: prop.imgSrc || null,
        zestimate: typeof prop.zestimate === "number" ? prop.zestimate : null,
        rentZestimate: typeof prop.rentZestimate === "number" ? prop.rentZestimate : null,
      };
    });

  console.log(`[Zillow API] Found ${results.length} properties (${totalResults} total)`);

  return { results, totalResults, totalPages };
}
