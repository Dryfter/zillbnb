import { pgTable, serial, text, integer, boolean, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const properties = pgTable("properties", {
  id: serial("id").primaryKey(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  zip: text("zip").notNull(),
  listingPrice: integer("listing_price").notNull(),
  imageUrl: text("image_url"),
  
  // Financial & Analysis
  isAnalyzed: boolean("is_analyzed").default(false).notNull(),
  estimatedAnnualRevenue: integer("estimated_annual_revenue"),
  estimatedOperatingExpenses: integer("estimated_operating_expenses"),
  cashOnCashReturn: numeric("cash_on_cash_return", { precision: 5, scale: 2 }),
  
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPropertySchema = createInsertSchema(properties).omit({ 
  id: true, 
  createdAt: true,
  isAnalyzed: true,
  estimatedAnnualRevenue: true,
  estimatedOperatingExpenses: true,
  cashOnCashReturn: true
});

export type Property = typeof properties.$inferSelect;
export type InsertProperty = z.infer<typeof insertPropertySchema>;

export type CreatePropertyRequest = InsertProperty;
export type UpdatePropertyRequest = Partial<InsertProperty>;

export type PropertyResponse = Property;
export type PropertiesListResponse = Property[];
