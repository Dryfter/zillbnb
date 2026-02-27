import { db } from "./db";
import { properties, savedProperties, type Property, type InsertProperty, type UpdatePropertyRequest, type SavedProperty, type InsertSavedProperty } from "@shared/schema";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  getProperties(): Promise<Property[]>;
  getProperty(id: number): Promise<Property | undefined>;
  getPropertyByZpid(zpid: string): Promise<Property | undefined>;
  createProperty(property: InsertProperty): Promise<Property>;
  updateProperty(id: number, updates: UpdatePropertyRequest): Promise<Property | undefined>;
  deleteProperty(id: number): Promise<void>;
  clearAllProperties(): Promise<void>;
  getSavedProperties(userId: string): Promise<SavedProperty[]>;
  saveProperty(data: InsertSavedProperty): Promise<SavedProperty>;
  unsaveProperty(userId: string, savedPropertyId: number): Promise<void>;
  isSaved(userId: string, propertyId: number): Promise<boolean>;
  getSavedByPropertyId(userId: string, propertyId: number): Promise<SavedProperty | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getProperties(): Promise<Property[]> {
    return await db.select().from(properties);
  }

  async getProperty(id: number): Promise<Property | undefined> {
    const [property] = await db.select().from(properties).where(eq(properties.id, id));
    return property;
  }

  async getPropertyByZpid(zpid: string): Promise<Property | undefined> {
    const [property] = await db.select().from(properties).where(eq(properties.zpid, zpid));
    return property;
  }

  async createProperty(property: InsertProperty): Promise<Property> {
    const [newProperty] = await db.insert(properties).values(property).returning();
    return newProperty;
  }

  async updateProperty(id: number, updates: UpdatePropertyRequest): Promise<Property | undefined> {
    const [updatedProperty] = await db.update(properties)
      .set(updates)
      .where(eq(properties.id, id))
      .returning();
    return updatedProperty;
  }

  async deleteProperty(id: number): Promise<void> {
    await db.delete(properties).where(eq(properties.id, id));
  }

  async clearAllProperties(): Promise<void> {
    await db.delete(properties);
  }

  async getSavedProperties(userId: string): Promise<SavedProperty[]> {
    return await db.select().from(savedProperties).where(eq(savedProperties.userId, userId));
  }

  async saveProperty(data: InsertSavedProperty): Promise<SavedProperty> {
    const [saved] = await db.insert(savedProperties).values(data).returning();
    return saved;
  }

  async unsaveProperty(userId: string, savedPropertyId: number): Promise<void> {
    await db.delete(savedProperties).where(
      and(eq(savedProperties.id, savedPropertyId), eq(savedProperties.userId, userId))
    );
  }

  async isSaved(userId: string, propertyId: number): Promise<boolean> {
    const [row] = await db.select().from(savedProperties).where(
      and(eq(savedProperties.userId, userId), eq(savedProperties.propertyId, propertyId))
    );
    return !!row;
  }

  async getSavedByPropertyId(userId: string, propertyId: number): Promise<SavedProperty | undefined> {
    const [row] = await db.select().from(savedProperties).where(
      and(eq(savedProperties.userId, userId), eq(savedProperties.propertyId, propertyId))
    );
    return row;
  }
}

export const storage = new DatabaseStorage();
