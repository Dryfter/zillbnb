import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { searchZillowProperties, lookupPropertyListing } from "./zillow";
import { getAirDNAEstimate, getFallbackEstimate } from "./airdna";
import type { ZillowSearchResult } from "@shared/schema";
import { isAuthenticated, isAdmin } from "./replit_integrations/auth";

let syncInProgress = false;
let lastSyncTime: string | null = null;
let syncProgress: string | null = null;
let lastSyncResult: { imported: number; analyzed: number; failed: number; total: number } | null = null;

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const PROPERTY_TAX_RATE = 0.0183;
const INSURANCE_RATE = 0.0035;
const MORTGAGE_RATE = 7.0;
const MORTGAGE_TERM_YEARS = 30;
const LTV_RATIO = 0.75;
const PM_FEE_RATE = 0.15;
const MONTHLY_CLEANING = 350;
const MONTHLY_WIFI = 85;
const MONTHLY_UTILITIES = 600;
const MONTHLY_LAWN = 350;

function calculateMonthlyMortgage(principal: number, annualRate: number, years: number): number {
  const monthlyRate = annualRate / 100 / 12;
  const numPayments = years * 12;
  if (monthlyRate === 0) return principal / numPayments;
  return principal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) /
    (Math.pow(1 + monthlyRate, numPayments) - 1);
}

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
      estimate = getFallbackEstimate(property.listingPrice, bedrooms, property.city, property.lotSize);
    }
  } catch {
    estimate = getFallbackEstimate(property.listingPrice, bedrooms, property.city, property.lotSize);
  }

  const annualRevenue = estimate.annualRevenue;
  const price = property.listingPrice;

  const propertyMgmtFees = Math.round(annualRevenue * PM_FEE_RATE);
  const cleaningFees = MONTHLY_CLEANING * 12;
  const totalVariableCosts = propertyMgmtFees + cleaningFees;

  const wifiBill = MONTHLY_WIFI * 12;
  const utilitiesBill = MONTHLY_UTILITIES * 12;
  const lawnDriveway = MONTHLY_LAWN * 12;
  const propertyTaxes = Math.round(price * PROPERTY_TAX_RATE);
  const insuranceBill = Math.round(price * INSURANCE_RATE);
  const totalFixedCosts = wifiBill + utilitiesBill + lawnDriveway + propertyTaxes + insuranceBill;

  const totalOperatingExpenses = totalVariableCosts + totalFixedCosts;

  const noiPreFinancing = annualRevenue - totalOperatingExpenses;

  const loanAmount = Math.round(price * LTV_RATIO);
  const monthlyMortgagePayment = calculateMonthlyMortgage(loanAmount, MORTGAGE_RATE, MORTGAGE_TERM_YEARS);
  const annualMortgage = Math.round(monthlyMortgagePayment * 12);

  const noiPostFinancing = noiPreFinancing - annualMortgage;

  const downPayment = Math.round(price * (1 - LTV_RATIO));

  let cashOnCashReturn = "0.00";
  if (downPayment > 0) {
    cashOnCashReturn = ((noiPostFinancing / downPayment) * 100).toFixed(2);
  }

  await storage.updateProperty(propertyId, {
    isAnalyzed: true,
    estimatedAnnualRevenue: annualRevenue,
    estimatedOperatingExpenses: totalOperatingExpenses,
    cashOnCashReturn,
    averageDailyRate: estimate.averageDailyRate.toFixed(2),
    occupancyRate: estimate.occupancyRate.toFixed(2),
    propertyMgmtFees,
    cleaningFees,
    wifiBill,
    utilitiesBill,
    lawnDriveway,
    propertyTaxes,
    insuranceBill,
    annualMortgage,
    downPayment,
    noiPreFinancing,
    noiPostFinancing,
    mortgageRate: MORTGAGE_RATE.toFixed(2),
  });
}

async function importResult(result: ZillowSearchResult) {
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
    listingUrl: result.listingUrl || undefined,
    zestimate: result.zestimate,
    rentZestimate: result.rentZestimate,
  });
}

async function runSync() {
  syncInProgress = true;
  syncProgress = "Fetching listings...";
  lastSyncResult = null;

  const locations = ["Rutland, VT", "Mendon, VT"];

  try {
    const allResults: ZillowSearchResult[] = [];
    for (const loc of locations) {
      syncProgress = `Fetching ${loc} listings...`;
      try {
        const searchData = await searchZillowProperties({ location: loc });
        allResults.push(...searchData.results);
        console.log(`[Sync] Found ${searchData.results.length} properties in ${loc}`);
      } catch (err) {
        console.error(`[Sync] Failed to fetch ${loc}:`, err);
      }
    }
    const results = allResults;

    syncProgress = `Importing ${results.length} properties...`;
    console.log(`[Sync] Total: ${results.length} properties across ${locations.join(", ")}`);

    let importedCount = 0;
    let failedImports = 0;
    const importedProperties = [];

    for (const result of results) {
      try {
        const existing = result.zpid ? await storage.getPropertyByZpid(result.zpid) : undefined;
        if (!existing) {
          const prop = await importResult(result);
          importedProperties.push(prop);
          importedCount++;
        } else {
          importedProperties.push(existing);
        }
      } catch (err) {
        failedImports++;
        console.error(`[Sync] Failed to import ${result.address}:`, err);
      }
    }

    let analyzedCount = 0;
    let failedAnalyses = 0;
    const unanalyzed = importedProperties.filter(p => !p.isAnalyzed);
    syncProgress = `Analyzing ${unanalyzed.length} properties...`;

    for (let i = 0; i < unanalyzed.length; i++) {
      try {
        syncProgress = `Analyzing property ${i + 1} of ${unanalyzed.length}...`;
        await analyzeProperty(unanalyzed[i].id);
        analyzedCount++;
        if (i < unanalyzed.length - 1) {
          await delay(1200);
        }
      } catch (err) {
        failedAnalyses++;
        console.error(`[Sync] Failed to analyze property ${unanalyzed[i].id}:`, err);
      }
    }

    const allProps = await storage.getProperties();
    lastSyncTime = new Date().toISOString();
    lastSyncResult = {
      imported: importedCount,
      analyzed: analyzedCount,
      failed: failedImports + failedAnalyses,
      total: allProps.length,
    };

    const msg = `Synced ${importedCount} new, analyzed ${analyzedCount}` +
      (lastSyncResult.failed > 0 ? `, ${lastSyncResult.failed} failed` : "");
    console.log(`[Sync] Complete: ${msg}`);
  } catch (err: any) {
    console.error("[Sync] Error:", err);
    lastSyncResult = { imported: 0, analyzed: 0, failed: 1, total: 0 };
  } finally {
    syncProgress = null;
    syncInProgress = false;
  }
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

  app.put(api.properties.update.path, isAuthenticated, isAdmin, async (req, res) => {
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

  app.delete(api.properties.delete.path, isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.deleteProperty(Number(req.params.id));
      res.status(204).send();
    } catch (err) {
      res.status(404).json({ message: 'Property not found' });
    }
  });

  app.post(api.properties.reanalyzeAll.path, async (_req, res) => {
    try {
      const allProps = await storage.getProperties();
      let analyzed = 0;
      let failed = 0;
      for (const prop of allProps) {
        try {
          await analyzeProperty(prop.id);
          analyzed++;
        } catch {
          failed++;
        }
      }
      res.json({ analyzed, failed });
    } catch (err) {
      console.error("[ReanalyzeAll] Error:", err);
      res.status(500).json({ message: "Failed to reanalyze properties" });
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

  app.post(api.sync.run.path, async (_req, res) => {
    if (syncInProgress) {
      return res.json({
        imported: 0,
        analyzed: 0,
        total: 0,
        message: "Sync already in progress, check status for updates",
      });
    }

    runSync();

    res.json({
      imported: 0,
      analyzed: 0,
      total: 0,
      message: "Sync started",
    });
  });

  app.get(api.sync.status.path, async (_req, res) => {
    res.json({
      syncing: syncInProgress,
      lastSync: lastSyncTime,
      progress: syncProgress,
    });
  });

  app.post(api.quickAnalyze.path, async (req, res) => {
    try {
      const input = api.quickAnalyze.input.parse(req.body);
      const estimate = getFallbackEstimate(
        input.listingPrice, input.bedrooms, input.city,
        input.lotSizeSqft, input.lat, input.lng
      );

      const price = input.listingPrice;
      const annualRevenue = estimate.annualRevenue;

      const propertyMgmtFees = Math.round(annualRevenue * PM_FEE_RATE);
      const cleaningFees = MONTHLY_CLEANING * 12;
      const totalVariableCosts = propertyMgmtFees + cleaningFees;

      const wifiBill = MONTHLY_WIFI * 12;
      const utilitiesBill = MONTHLY_UTILITIES * 12;
      const lawnDriveway = MONTHLY_LAWN * 12;
      const propertyTaxes = Math.round(price * PROPERTY_TAX_RATE);
      const insuranceBill = Math.round(price * INSURANCE_RATE);
      const totalFixedCosts = wifiBill + utilitiesBill + lawnDriveway + propertyTaxes + insuranceBill;

      const noiPreFinancing = annualRevenue - totalVariableCosts - totalFixedCosts;

      const loanAmount = Math.round(price * LTV_RATIO);
      const monthlyMortgagePayment = calculateMonthlyMortgage(loanAmount, MORTGAGE_RATE, MORTGAGE_TERM_YEARS);
      const annualMortgage = Math.round(monthlyMortgagePayment * 12);
      const downPayment = Math.round(price * (1 - LTV_RATIO));
      const noiPostFinancing = noiPreFinancing - annualMortgage;
      const cashOnCashReturn = downPayment > 0 ? (noiPostFinancing / downPayment) * 100 : 0;

      let imageUrl: string | null = null;
      let listingUrl: string | null = null;
      try {
        const lookupResult = await lookupPropertyListing(input.address, input.city, input.state);
        imageUrl = lookupResult.imageUrl;
        listingUrl = lookupResult.listingUrl;
      } catch (lookupErr) {
        console.log("[QuickAnalyze] Listing lookup failed (non-fatal):", lookupErr);
      }

      res.json({
        annualRevenue,
        averageDailyRate: estimate.averageDailyRate,
        occupancyRate: estimate.occupancyRate,
        propertyMgmtFees,
        cleaningFees,
        wifiBill,
        utilitiesBill,
        lawnDriveway,
        propertyTaxes,
        insuranceBill,
        totalVariableCosts,
        totalFixedCosts,
        noiPreFinancing,
        annualMortgage,
        downPayment,
        noiPostFinancing,
        cashOnCashReturn: Math.round(cashOnCashReturn * 100) / 100,
        mortgageRate: MORTGAGE_RATE,
        loanAmount,
        listingPrice: price,
        vacationMarket: estimate.vacationMarket,
        imageUrl,
        listingUrl,
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      console.error("[QuickAnalyze] Error:", err);
      res.status(500).json({ message: "Failed to analyze property" });
    }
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
      console.error("[Search] Error:", err);
      res.status(500).json({ message: err.message || "Failed to search" });
    }
  });

  app.post(api.zillow.import.path, async (req, res) => {
    try {
      const data = api.zillow.import.input.parse(req.body);
      const property = await importResult(data);
      res.status(201).json(property);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      console.error("[Import] Error:", err);
      res.status(400).json({ message: "Failed to import property" });
    }
  });

  app.get("/api/saved", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const saved = await storage.getSavedProperties(userId);
      res.json(saved);
    } catch (err) {
      console.error("[Saved] Error:", err);
      res.status(500).json({ message: "Failed to fetch saved properties" });
    }
  });

  app.post("/api/saved", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const body = z.object({
        propertyId: z.number().nullable().optional(),
        address: z.string(),
        city: z.string(),
        state: z.string(),
        zip: z.string().nullable().optional(),
        listingPrice: z.number(),
        bedrooms: z.number().nullable().optional(),
        bathrooms: z.number().nullable().optional(),
        imageUrl: z.string().nullable().optional(),
        listingUrl: z.string().nullable().optional(),
        estimatedAnnualRevenue: z.number().nullable().optional(),
        cashOnCashReturn: z.number().nullable().optional(),
        source: z.string().default("dashboard"),
      }).parse(req.body);

      const saved = await storage.saveProperty({
        userId,
        propertyId: body.propertyId ?? null,
        address: body.address,
        city: body.city,
        state: body.state,
        zip: body.zip ?? null,
        listingPrice: body.listingPrice,
        bedrooms: body.bedrooms ?? null,
        bathrooms: body.bathrooms ? String(body.bathrooms) : null,
        imageUrl: body.imageUrl ?? null,
        listingUrl: body.listingUrl ?? null,
        estimatedAnnualRevenue: body.estimatedAnnualRevenue ?? null,
        cashOnCashReturn: body.cashOnCashReturn ? String(body.cashOnCashReturn) : null,
        source: body.source,
      });
      res.status(201).json(saved);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      console.error("[Save] Error:", err);
      res.status(500).json({ message: "Failed to save property" });
    }
  });

  app.delete("/api/saved/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const savedId = Number(req.params.id);
      await storage.unsaveProperty(userId, savedId);
      res.json({ success: true });
    } catch (err) {
      console.error("[Unsave] Error:", err);
      res.status(500).json({ message: "Failed to remove saved property" });
    }
  });

  app.get("/api/saved/check/:propertyId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const propertyId = Number(req.params.propertyId);
      const record = await storage.getSavedByPropertyId(userId, propertyId);
      res.json({ saved: !!record, savedId: record?.id ?? null });
    } catch (err) {
      res.json({ saved: false, savedId: null });
    }
  });

  return httpServer;
}
