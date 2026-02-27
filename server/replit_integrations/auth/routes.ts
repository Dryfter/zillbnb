import type { Express } from "express";
import { authStorage } from "./storage";
import { isAuthenticated } from "./replitAuth";

const ADMIN_EMAILS = ["danbrett107@gmail.com"];

export function registerAuthRoutes(app: Express): void {
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await authStorage.getUser(userId);
      if (user) {
        const email = user.email || req.user.claims.email;
        const isAdmin = ADMIN_EMAILS.includes(email || "");
        if (isAdmin && !user.isAdmin) {
          await authStorage.setAdmin(userId, true);
        }
        res.json({ ...user, isAdmin });
      } else {
        res.status(404).json({ message: "User not found" });
      }
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
}
