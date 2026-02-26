import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { searchZillowProperties } from "./zillow";
import { getAirDNAEstimate, getFallbackEstimate } from "./airdna";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.properties.list.path, async (req, res) => {
    const properties = await storage.getProperties();
    res.json(properties);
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

      const fullAddress = `${property.address}, ${property.city}, ${property.state} ${property.zip}`;
      const bedrooms = property.bedrooms || 2;
      const bathrooms = Number(property.bathrooms) || 1;

      let estimate;
      try {
        estimate = await getAirDNAEstimate(fullAddress, bedrooms, bathrooms);
        if (!estimate.annualRevenue || estimate.annualRevenue === 0) {
          console.log("[Analyze] AirDNA returned zero revenue, using fallback");
          estimate = getFallbackEstimate(property.listingPrice, bedrooms);
        }
      } catch (apiErr) {
        console.error("[Analyze] AirDNA API failed, using fallback:", apiErr);
        estimate = getFallbackEstimate(property.listingPrice, bedrooms);
      }

      const estimatedOperatingExpenses = Math.floor(estimate.annualRevenue * 0.40);
      const cashInvested = property.listingPrice * 0.23;
      const netOperatingIncome = estimate.annualRevenue - estimatedOperatingExpenses;

      let cashOnCashReturn = "0.00";
      if (cashInvested > 0) {
        cashOnCashReturn = ((netOperatingIncome / cashInvested) * 100).toFixed(2);
      }

      const analyzedProperty = await storage.updateProperty(propertyId, {
        isAnalyzed: true,
        estimatedAnnualRevenue: estimate.annualRevenue,
        estimatedOperatingExpenses,
        cashOnCashReturn: cashOnCashReturn,
        averageDailyRate: estimate.averageDailyRate.toFixed(2),
        occupancyRate: estimate.occupancyRate.toFixed(2),
      });

      res.json(analyzedProperty);
    } catch (err) {
      console.error("[Analyze] Error:", err);
      res.status(500).json({ message: 'Failed to analyze property' });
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
      console.error("[Zillow Search] Error:", err);
      res.status(500).json({ message: err.message || "Failed to search Zillow" });
    }
  });

  app.post(api.zillow.import.path, async (req, res) => {
    try {
      const data = api.zillow.import.input.parse(req.body);

      const property = await storage.createProperty({
        address: data.address || "Unknown Address",
        city: data.city || "Unknown",
        state: data.state || "Unknown",
        zip: data.zip || "00000",
        listingPrice: data.price,
        imageUrl: data.imageUrl,
        bedrooms: data.bedrooms,
        bathrooms: data.bathrooms != null ? String(data.bathrooms) : null,
        livingArea: data.livingArea,
        lotSize: data.lotSize,
        homeType: data.homeType,
        yearBuilt: data.yearBuilt,
        zpid: data.zpid || undefined,
        zestimate: data.zestimate,
        rentZestimate: data.rentZestimate,
      });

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
