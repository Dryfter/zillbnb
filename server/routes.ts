import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

async function seedDatabase() {
  const existing = await storage.getProperties();
  if (existing.length === 0) {
    await storage.createProperty({
      address: "123 Maple Street",
      city: "Rutland",
      state: "VT",
      zip: "05701",
      listingPrice: 275000,
    });
    
    await storage.createProperty({
      address: "456 Pine Avenue",
      city: "Rutland",
      state: "VT",
      zip: "05701",
      listingPrice: 350000,
    });

    await storage.createProperty({
      address: "789 Oak Road",
      city: "Killington",
      state: "VT",
      zip: "05751",
      listingPrice: 425000,
    });
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Try seeding data
  try {
    await seedDatabase();
  } catch (err) {
    console.error("Failed to seed database:", err);
  }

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
      // Coerce listingPrice if it comes as string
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

      // Simulate AirDNA analysis based on property listing price
      // E.g., annual revenue is ~10-15% of listing price
      const estimatedAnnualRevenue = Math.floor(property.listingPrice * (0.10 + Math.random() * 0.05));
      
      // Operating expenses are ~35-45% of revenue
      const estimatedOperatingExpenses = Math.floor(estimatedAnnualRevenue * (0.35 + Math.random() * 0.10));
      
      // Cash on cash return: (NOI / Cash Invested)
      // Assume 20% down payment + 3% closing costs = 23% of listing price
      const cashInvested = property.listingPrice * 0.23;
      const netOperatingIncome = estimatedAnnualRevenue - estimatedOperatingExpenses;
      
      let cashOnCashReturn = "0.00";
      if (cashInvested > 0) {
        cashOnCashReturn = ((netOperatingIncome / cashInvested) * 100).toFixed(2);
      }

      const analyzedProperty = await storage.updateProperty(propertyId, {
        isAnalyzed: true,
        estimatedAnnualRevenue,
        estimatedOperatingExpenses,
        cashOnCashReturn: cashOnCashReturn as any
      });

      res.json(analyzedProperty);
    } catch (err) {
      res.status(500).json({ message: 'Failed to analyze property' });
    }
  });

  return httpServer;
}
