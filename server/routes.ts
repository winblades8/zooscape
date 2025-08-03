import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  loginSchema,
  insertDailyChecklistSchema,
  insertBeatInspectionSchema,
  insertActivitySchema 
} from "@shared/schema";
import { z } from "zod";

// Extend Express Request type to include session
declare module 'express-session' {
  interface SessionData {
    userId: string;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Authentication middleware
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.session?.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  };

  // Auth routes
  app.post("/api/login", async (req, res) => {
    try {
      console.log("Login request body:", req.body);
      const { username, password } = loginSchema.parse(req.body);
      console.log("Parsed credentials:", { username, password });
      
      const user = await storage.getUserByUsername(username);
      console.log("Found user:", user ? { id: user.id, username: user.username } : null);
      
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      req.session.userId = user.id;
      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      console.error("Login error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(400).json({ message: "Invalid request data" });
    }
  });

  app.post("/api/logout", (req, res) => {
    req.session.destroy(() => {
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/user", requireAuth, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json({ ...user, password: undefined });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Dashboard stats
  app.get("/api/dashboard/stats", requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const checklists = await storage.getDailyChecklistsByUser(userId);
      const inspections = await storage.getBeatInspectionsByUser(userId);
      const alerts = await storage.getAlertsByUser(userId);

      // Calculate stats for today
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const todayChecklists = checklists.filter(c => c.date >= today && c.date < tomorrow);
      const todayInspections = inspections.filter(i => i.date >= today && i.date < tomorrow);

      const completedTasks = todayChecklists.filter(c => c.status === "submitted").length +
                            todayInspections.filter(i => i.status === "submitted").length;
      const pendingTasks = todayChecklists.filter(c => c.status === "draft").length +
                          todayInspections.filter(i => i.status === "draft").length;
      const unreadAlerts = alerts.filter(a => !a.isRead).length;

      res.json({
        completed: completedTasks,
        pending: pendingTasks,
        animals: 28, // Static for demo
        alerts: unreadAlerts,
        checklistProgress: todayChecklists.length > 0 ? 
          (todayChecklists.filter(c => c.status === "submitted").length / todayChecklists.length) * 100 : 0,
        inspectionCompleted: todayInspections.filter(i => i.status === "submitted").length,
        inspectionRemaining: Math.max(0, 12 - todayInspections.filter(i => i.status === "submitted").length)
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Daily checklist routes
  app.get("/api/daily-checklists", requireAuth, async (req: any, res) => {
    try {
      const checklists = await storage.getDailyChecklistsByUser(req.session.userId);
      res.json(checklists);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch checklists" });
    }
  });

  app.get("/api/daily-checklists/today", requireAuth, async (req: any, res) => {
    try {
      const checklist = await storage.getTodaysChecklist(req.session.userId);
      res.json(checklist);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch today's checklist" });
    }
  });

  app.post("/api/daily-checklists", requireAuth, async (req: any, res) => {
    try {
      const data = insertDailyChecklistSchema.parse({
        ...req.body,
        userId: req.session.userId,
        date: new Date()
      });
      
      const checklist = await storage.createDailyChecklist(data);
      
      // Create activity
      if (data.status === "submitted") {
        await storage.createActivity({
          userId: req.session.userId,
          type: "checklist_submitted",
          description: "Daily checklist submitted",
          metadata: { checklistId: checklist.id }
        });
      }
      
      res.json(checklist);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create checklist" });
    }
  });

  app.put("/api/daily-checklists/:id", requireAuth, async (req: any, res) => {
    try {
      const data = insertDailyChecklistSchema.partial().parse(req.body);
      const checklist = await storage.updateDailyChecklist(req.params.id, data);
      
      // Create activity if submitted
      if (data.status === "submitted") {
        await storage.createActivity({
          userId: req.session.userId,
          type: "checklist_submitted",
          description: "Daily checklist submitted",
          metadata: { checklistId: checklist.id }
        });
      }
      
      res.json(checklist);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update checklist" });
    }
  });

  // Beat inspection routes
  app.get("/api/beat-inspections", requireAuth, async (req: any, res) => {
    try {
      const inspections = await storage.getBeatInspectionsByUser(req.session.userId);
      res.json(inspections);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch inspections" });
    }
  });

  app.get("/api/beat-inspections/today", requireAuth, async (req: any, res) => {
    try {
      const inspection = await storage.getTodaysBeatInspection(req.session.userId);
      res.json(inspection);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch today's inspection" });
    }
  });

  app.post("/api/beat-inspections", requireAuth, async (req: any, res) => {
    try {
      const data = insertBeatInspectionSchema.parse({
        ...req.body,
        userId: req.session.userId,
        date: new Date()
      });
      
      const inspection = await storage.createBeatInspection(data);
      
      // Create activity
      if (data.status === "submitted") {
        await storage.createActivity({
          userId: req.session.userId,
          type: "inspection_submitted",
          description: "Beat inspection submitted",
          metadata: { inspectionId: inspection.id }
        });
      }
      
      res.json(inspection);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create inspection" });
    }
  });

  app.put("/api/beat-inspections/:id", requireAuth, async (req: any, res) => {
    try {
      const data = insertBeatInspectionSchema.partial().parse(req.body);
      const inspection = await storage.updateBeatInspection(req.params.id, data);
      
      // Create activity if submitted
      if (data.status === "submitted") {
        await storage.createActivity({
          userId: req.session.userId,
          type: "inspection_submitted",
          description: "Beat inspection submitted",
          metadata: { inspectionId: inspection.id }
        });
      }
      
      res.json(inspection);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update inspection" });
    }
  });

  // Activity routes
  app.get("/api/activities", requireAuth, async (req: any, res) => {
    try {
      const activities = await storage.getActivitiesByUser(req.session.userId);
      res.json(activities);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch activities" });
    }
  });

  // Alert routes
  app.get("/api/alerts", requireAuth, async (req: any, res) => {
    try {
      const alerts = await storage.getAlertsByUser(req.session.userId);
      res.json(alerts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch alerts" });
    }
  });

  app.put("/api/alerts/:id/read", requireAuth, async (req: any, res) => {
    try {
      await storage.markAlertAsRead(req.params.id);
      res.json({ message: "Alert marked as read" });
    } catch (error) {
      res.status(500).json({ message: "Failed to update alert" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
