import { pgTable, serial, text, integer, boolean, numeric, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export * from "./models/auth";

export const properties = pgTable("properties", {
  id: serial("id").primaryKey(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  zip: text("zip").notNull(),
  listingPrice: integer("listing_price").notNull(),
  imageUrl: text("image_url"),

  bedrooms: integer("bedrooms"),
  bathrooms: numeric("bathrooms", { precision: 3, scale: 1 }),
  livingArea: integer("living_area"),
  lotSize: integer("lot_size"),
  homeType: text("home_type"),
  yearBuilt: integer("year_built"),
  zpid: text("zpid"),
  listingUrl: text("listing_url"),
  zestimate: integer("zestimate"),
  rentZestimate: integer("rent_zestimate"),

  isAnalyzed: boolean("is_analyzed").default(false).notNull(),
  estimatedAnnualRevenue: integer("estimated_annual_revenue"),
  estimatedOperatingExpenses: integer("estimated_operating_expenses"),
  cashOnCashReturn: numeric("cash_on_cash_return", { precision: 5, scale: 2 }),
  averageDailyRate: numeric("average_daily_rate", { precision: 7, scale: 2 }),
  occupancyRate: numeric("occupancy_rate", { precision: 5, scale: 2 }),
  propertyMgmtFees: integer("property_mgmt_fees"),
  cleaningFees: integer("cleaning_fees"),
  wifiBill: integer("wifi_bill"),
  utilitiesBill: integer("utilities_bill"),
  lawnDriveway: integer("lawn_driveway"),
  propertyTaxes: integer("property_taxes"),
  insuranceBill: integer("insurance_bill"),
  annualMortgage: integer("annual_mortgage"),
  downPayment: integer("down_payment"),
  noiPreFinancing: integer("noi_pre_financing"),
  noiPostFinancing: integer("noi_post_financing"),
  mortgageRate: numeric("mortgage_rate", { precision: 4, scale: 2 }),

  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPropertySchema = createInsertSchema(properties).omit({
  id: true,
  createdAt: true,
  isAnalyzed: true,
  estimatedAnnualRevenue: true,
  estimatedOperatingExpenses: true,
  cashOnCashReturn: true,
  averageDailyRate: true,
  occupancyRate: true,
  propertyMgmtFees: true,
  cleaningFees: true,
  wifiBill: true,
  utilitiesBill: true,
  lawnDriveway: true,
  propertyTaxes: true,
  insuranceBill: true,
  annualMortgage: true,
  downPayment: true,
  noiPreFinancing: true,
  noiPostFinancing: true,
  mortgageRate: true,
});

export type Property = typeof properties.$inferSelect;
export type InsertProperty = z.infer<typeof insertPropertySchema>;

export type CreatePropertyRequest = InsertProperty;
export type UpdatePropertyRequest = Partial<InsertProperty>;

export type PropertyResponse = Property;
export type PropertiesListResponse = Property[];

export const zillowSearchResultSchema = z.object({
  zpid: z.string(),
  address: z.string(),
  city: z.string(),
  state: z.string(),
  zip: z.string(),
  price: z.number(),
  bedrooms: z.number().nullable(),
  bathrooms: z.number().nullable(),
  livingArea: z.number().nullable(),
  lotSize: z.number().nullable(),
  homeType: z.string().nullable(),
  yearBuilt: z.number().nullable(),
  imageUrl: z.string().nullable(),
  listingUrl: z.string().nullable(),
  zestimate: z.number().nullable(),
  rentZestimate: z.number().nullable(),
});

export type ZillowSearchResult = z.infer<typeof zillowSearchResultSchema>;

export const savedProperties = pgTable("saved_properties", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  propertyId: integer("property_id"),
  address: text("address").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  zip: text("zip"),
  listingPrice: integer("listing_price").notNull(),
  bedrooms: integer("bedrooms"),
  bathrooms: numeric("bathrooms", { precision: 3, scale: 1 }),
  imageUrl: text("image_url"),
  listingUrl: text("listing_url"),
  estimatedAnnualRevenue: integer("estimated_annual_revenue"),
  cashOnCashReturn: numeric("cash_on_cash_return", { precision: 5, scale: 2 }),
  source: text("source").notNull().default("dashboard"),
  savedAt: timestamp("saved_at").defaultNow(),
});

export const insertSavedPropertySchema = createInsertSchema(savedProperties).omit({
  id: true,
  savedAt: true,
});

export type SavedProperty = typeof savedProperties.$inferSelect;
export type InsertSavedProperty = z.infer<typeof insertSavedPropertySchema>;
