import { db } from "./db";
import { properties, type Property, type InsertProperty, type UpdatePropertyRequest } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getProperties(): Promise<Property[]>;
  getProperty(id: number): Promise<Property | undefined>;
  getPropertyByZpid(zpid: string): Promise<Property | undefined>;
  createProperty(property: InsertProperty): Promise<Property>;
  updateProperty(id: number, updates: UpdatePropertyRequest): Promise<Property | undefined>;
  deleteProperty(id: number): Promise<void>;
  clearAllProperties(): Promise<void>;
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
}

export const storage = new DatabaseStorage();
