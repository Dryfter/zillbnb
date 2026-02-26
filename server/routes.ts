import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { searchZillowProperties } from "./zillow";
import { getAirDNAEstimate, getFallbackEstimate } from "./airdna";
import type { ZillowSearchResult } from "@shared/schema";

let syncInProgress = false;
let lastSyncTime: string | null = null;
let syncProgress: string | null = null;

async function analyzeProperty(propertyId: number) {
  const property = await storage.getProperty(propertyId);
  if (!property) return;

  const fullAddress = `${property.address}, ${property.city}, ${property.state} ${property.zip}`;
  const bedrooms = property.bedrooms || 2;
  const bathrooms = Number(property.bathrooms) || 1;

  let estimate;
  try {
    estimate = await getAirDNAEstimate(fullAddress, bedrooms, bathrooms);
    if (!estimate.annualRevenue || estimate.annualRevenue === 0) {
      estimate = getFallbackEstimate(property.listingPrice, bedrooms);
    }
  } catch {
    estimate = getFallbackEstimate(property.listingPrice, bedrooms);
  }

  const estimatedOperatingExpenses = Math.floor(estimate.annualRevenue * 0.40);
  const cashInvested = property.listingPrice * 0.23;
  const netOperatingIncome = estimate.annualRevenue - estimatedOperatingExpenses;

  let cashOnCashReturn = "0.00";
  if (cashInvested > 0) {
    cashOnCashReturn = ((netOperatingIncome / cashInvested) * 100).toFixed(2);
  }

  await storage.updateProperty(propertyId, {
    isAnalyzed: true,
    estimatedAnnualRevenue: estimate.annualRevenue,
    estimatedOperatingExpenses,
    cashOnCashReturn,
    averageDailyRate: estimate.averageDailyRate.toFixed(2),
    occupancyRate: estimate.occupancyRate.toFixed(2),
  });
}

async function importZillowResult(result: ZillowSearchResult) {
  const existing = result.zpid ? await storage.getPropertyByZpid(result.zpid) : undefined;
  if (existing) return existing;

  return await storage.createProperty({
    address: result.address || "Unknown Address",
    city: result.city || "Unknown",
    state: result.state || "Unknown",
    zip: result.zip || "00000",
    listingPrice: result.price,
    imageUrl: result.imageUrl,
    bedrooms: result.bedrooms,
    bathrooms: result.bathrooms != null ? String(result.bathrooms) : null,
    livingArea: result.livingArea,
    lotSize: result.lotSize,
    homeType: result.homeType,
    yearBuilt: result.yearBuilt,
    zpid: result.zpid || undefined,
    zestimate: result.zestimate,
    rentZestimate: result.rentZestimate,
  });
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.properties.list.path, async (req, res) => {
    const props = await storage.getProperties();
    res.json(props);
  });

  app.get(api.properties.get.path, async (req, res) => {
    const property = await storage.getProperty(Number(req.params.id));
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }
    res.json(property);
  });

  app.post(api.properties.create.path, async (req, res) => {
    try {
      const schemaWithCoercion = api.properties.create.input.extend({
        listingPrice: z.coerce.number(),
      });
      const input = schemaWithCoercion.parse(req.body);
      const property = await storage.createProperty(input);
      res.status(201).json(property);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.properties.update.path, async (req, res) => {
    try {
      const input = api.properties.update.input.parse(req.body);
      const property = await storage.updateProperty(Number(req.params.id), input);
      if (!property) {
        return res.status(404).json({ message: 'Property not found' });
      }
      res.json(property);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.properties.delete.path, async (req, res) => {
    try {
      await storage.deleteProperty(Number(req.params.id));
      res.status(204).send();
    } catch (err) {
      res.status(404).json({ message: 'Property not found' });
    }
  });

  app.post(api.properties.analyze.path, async (req, res) => {
    try {
      const propertyId = Number(req.params.id);
      const property = await storage.getProperty(propertyId);
      if (!property) {
        return res.status(404).json({ message: 'Property not found' });
      }

      await analyzeProperty(propertyId);
      const updated = await storage.getProperty(propertyId);
      res.json(updated);
    } catch (err) {
      console.error("[Analyze] Error:", err);
      res.status(500).json({ message: 'Failed to analyze property' });
    }
  });

  app.post(api.sync.run.path, async (req, res) => {
    if (syncInProgress) {
      return res.json({ imported: 0, analyzed: 0, total: 0, message: "Sync already in progress" });
    }

    syncInProgress = true;
    syncProgress = "Fetching listings from Zillow...";

    try {
      const zillowData = await searchZillowProperties({ location: "Rutland, VT" });
      const results = zillowData.results;

      syncProgress = `Importing ${results.length} properties...`;
      console.log(`[Sync] Found ${results.length} Rutland properties from Zillow`);

      let importedCount = 0;
      const importedProperties = [];

      for (const result of results) {
        try {
          const existing = result.zpid ? await storage.getPropertyByZpid(result.zpid) : undefined;
          if (!existing) {
            const prop = await importZillowResult(result);
            importedProperties.push(prop);
            importedCount++;
          } else {
            importedProperties.push(existing);
          }
        } catch (err) {
          console.error(`[Sync] Failed to import ${result.address}:`, err);
        }
      }

      let analyzedCount = 0;
      const unanalyzed = importedProperties.filter(p => !p.isAnalyzed);
      syncProgress = `Analyzing ${unanalyzed.length} properties...`;

      for (let i = 0; i < unanalyzed.length; i++) {
        try {
          syncProgress = `Analyzing property ${i + 1} of ${unanalyzed.length}...`;
          await analyzeProperty(unanalyzed[i].id);
          analyzedCount++;
        } catch (err) {
          console.error(`[Sync] Failed to analyze property ${unanalyzed[i].id}:`, err);
        }
      }

      const allProps = await storage.getProperties();
      lastSyncTime = new Date().toISOString();
      syncProgress = null;
      syncInProgress = false;

      res.json({
        imported: importedCount,
        analyzed: analyzedCount,
        total: allProps.length,
        message: `Synced ${importedCount} new properties, analyzed ${analyzedCount}`,
      });
    } catch (err: any) {
      console.error("[Sync] Error:", err);
      syncProgress = null;
      syncInProgress = false;
      res.status(500).json({ message: err.message || "Sync failed" });
    }
  });

  app.get(api.sync.status.path, async (req, res) => {
    res.json({
      syncing: syncInProgress,
      lastSync: lastSyncTime,
      progress: syncProgress,
    });
  });

  app.get(api.zillow.search.path, async (req, res) => {
    try {
      const location = req.query.location as string;
      const page = req.query.page ? Number(req.query.page) : 1;
      if (!location) {
        return res.status(400).json({ message: "Location is required" });
      }
      const results = await searchZillowProperties({ location, page });
      res.json(results);
    } catch (err: any) {
      console.error("[Zillow Search] Error:", err);
      res.status(500).json({ message: err.message || "Failed to search Zillow" });
    }
  });

  app.post(api.zillow.import.path, async (req, res) => {
    try {
      const data = api.zillow.import.input.parse(req.body);
      const property = await importZillowResult(data);
      res.status(201).json(property);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      console.error("[Zillow Import] Error:", err);
      res.status(400).json({ message: "Failed to import property" });
    }
  });

  return httpServer;
}
