import {
  users,
  dailyChecklists,
  beatInspections,
  activities,
  alerts,
  type User,
  type InsertUser,
  type DailyChecklist,
  type InsertDailyChecklist,
  type BeatInspection,
  type InsertBeatInspection,
  type Activity,
  type InsertActivity,
  type Alert,
  type InsertAlert,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Daily checklist operations
  getDailyChecklist(id: string): Promise<DailyChecklist | undefined>;
  getDailyChecklistsByUser(userId: string): Promise<DailyChecklist[]>;
  getTodaysChecklist(userId: string): Promise<DailyChecklist | undefined>;
  createDailyChecklist(checklist: InsertDailyChecklist): Promise<DailyChecklist>;
  updateDailyChecklist(id: string, checklist: Partial<InsertDailyChecklist>): Promise<DailyChecklist>;
  
  // Beat inspection operations
  getBeatInspection(id: string): Promise<BeatInspection | undefined>;
  getBeatInspectionsByUser(userId: string): Promise<BeatInspection[]>;
  getTodaysBeatInspection(userId: string): Promise<BeatInspection | undefined>;
  createBeatInspection(inspection: InsertBeatInspection): Promise<BeatInspection>;
  updateBeatInspection(id: string, inspection: Partial<InsertBeatInspection>): Promise<BeatInspection>;
  
  // Activity operations
  getActivitiesByUser(userId: string, limit?: number): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;
  
  // Alert operations
  getAlertsByUser(userId: string): Promise<Alert[]>;
  createAlert(alert: InsertAlert): Promise<Alert>;
  markAlertAsRead(id: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private dailyChecklists: Map<string, DailyChecklist> = new Map();
  private beatInspections: Map<string, BeatInspection> = new Map();
  private activities: Map<string, Activity> = new Map();
  private alerts: Map<string, Alert> = new Map();

  constructor() {
    // Initialize with demo users
    this.initializeDemoData();
  }

  private initializeDemoData() {
    // Create demo users
    const anmol: User = {
      id: "anmol-id",
      username: "anmol",
      password: "password123", // In real app, this would be hashed
      firstName: "Anmol",
      lastName: "Singh",
      role: "caretaker",
      profileImageUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100",
      createdAt: new Date(),
    };

    const swastik: User = {
      id: "swastik-id",
      username: "swastik",
      password: "password123",
      firstName: "Swastik",
      lastName: "Kumar",
      role: "caretaker",
      profileImageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100",
      createdAt: new Date(),
    };

    this.users.set(anmol.id, anmol);
    this.users.set(swastik.id, swastik);

    // Create some demo activities
    const activity1: Activity = {
      id: randomUUID(),
      userId: anmol.id,
      type: "checklist_submitted",
      description: "Feeding completed for Lion enclosure",
      metadata: { enclosure: "lion" },
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    };

    const activity2: Activity = {
      id: randomUUID(),
      userId: anmol.id,
      type: "checklist_submitted",
      description: "Health check recorded for Elephant",
      metadata: { enclosure: "elephant" },
      createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
    };

    this.activities.set(activity1.id, activity1);
    this.activities.set(activity2.id, activity2);

    // Create some demo alerts
    const alert1: Alert = {
      id: randomUUID(),
      userId: anmol.id,
      type: "error",
      title: "Tiger enclosure water level low",
      description: "Requires immediate attention",
      isRead: false,
      createdAt: new Date(),
    };

    const alert2: Alert = {
      id: randomUUID(),
      userId: anmol.id,
      type: "warning",
      title: "Medication due for Giraffe",
      description: "Schedule for today 4:00 PM",
      isRead: false,
      createdAt: new Date(),
    };

    this.alerts.set(alert1.id, alert1);
    this.alerts.set(alert2.id, alert2);
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id, createdAt: new Date() };
    this.users.set(id, user);
    return user;
  }

  // Daily checklist operations
  async getDailyChecklist(id: string): Promise<DailyChecklist | undefined> {
    return this.dailyChecklists.get(id);
  }

  async getDailyChecklistsByUser(userId: string): Promise<DailyChecklist[]> {
    return Array.from(this.dailyChecklists.values())
      .filter(checklist => checklist.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getTodaysChecklist(userId: string): Promise<DailyChecklist | undefined> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return Array.from(this.dailyChecklists.values())
      .find(checklist => 
        checklist.userId === userId &&
        checklist.date >= today &&
        checklist.date < tomorrow
      );
  }

  async createDailyChecklist(insertChecklist: InsertDailyChecklist): Promise<DailyChecklist> {
    const id = randomUUID();
    const checklist: DailyChecklist = {
      ...insertChecklist,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
      submittedAt: insertChecklist.status === "submitted" ? new Date() : null,
    };
    this.dailyChecklists.set(id, checklist);
    return checklist;
  }

  async updateDailyChecklist(id: string, updates: Partial<InsertDailyChecklist>): Promise<DailyChecklist> {
    const existing = this.dailyChecklists.get(id);
    if (!existing) {
      throw new Error("Daily checklist not found");
    }

    const updated: DailyChecklist = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
      submittedAt: updates.status === "submitted" ? new Date() : existing.submittedAt,
    };
    this.dailyChecklists.set(id, updated);
    return updated;
  }

  // Beat inspection operations
  async getBeatInspection(id: string): Promise<BeatInspection | undefined> {
    return this.beatInspections.get(id);
  }

  async getBeatInspectionsByUser(userId: string): Promise<BeatInspection[]> {
    return Array.from(this.beatInspections.values())
      .filter(inspection => inspection.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getTodaysBeatInspection(userId: string): Promise<BeatInspection | undefined> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return Array.from(this.beatInspections.values())
      .find(inspection => 
        inspection.userId === userId &&
        inspection.date >= today &&
        inspection.date < tomorrow
      );
  }

  async createBeatInspection(insertInspection: InsertBeatInspection): Promise<BeatInspection> {
    const id = randomUUID();
    const inspection: BeatInspection = {
      ...insertInspection,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
      submittedAt: insertInspection.status === "submitted" ? new Date() : null,
    };
    this.beatInspections.set(id, inspection);
    return inspection;
  }

  async updateBeatInspection(id: string, updates: Partial<InsertBeatInspection>): Promise<BeatInspection> {
    const existing = this.beatInspections.get(id);
    if (!existing) {
      throw new Error("Beat inspection not found");
    }

    const updated: BeatInspection = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
      submittedAt: updates.status === "submitted" ? new Date() : existing.submittedAt,
    };
    this.beatInspections.set(id, updated);
    return updated;
  }

  // Activity operations
  async getActivitiesByUser(userId: string, limit = 10): Promise<Activity[]> {
    return Array.from(this.activities.values())
      .filter(activity => activity.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const id = randomUUID();
    const activity: Activity = {
      ...insertActivity,
      id,
      createdAt: new Date(),
    };
    this.activities.set(id, activity);
    return activity;
  }

  // Alert operations
  async getAlertsByUser(userId: string): Promise<Alert[]> {
    return Array.from(this.alerts.values())
      .filter(alert => !alert.userId || alert.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createAlert(insertAlert: InsertAlert): Promise<Alert> {
    const id = randomUUID();
    const alert: Alert = {
      ...insertAlert,
      id,
      createdAt: new Date(),
    };
    this.alerts.set(id, alert);
    return alert;
  }

  async markAlertAsRead(id: string): Promise<void> {
    const alert = this.alerts.get(id);
    if (alert) {
      alert.isRead = true;
      this.alerts.set(id, alert);
    }
  }
}

export const storage = new MemStorage();
