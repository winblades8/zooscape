import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  role: text("role").notNull().default("caretaker"),
  profileImageUrl: text("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const dailyChecklists = pgTable("daily_checklists", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  date: timestamp("date").notNull(),
  
  // Feeding section
  feedEaten: boolean("feed_eaten"),
  feedDetails: text("feed_details"),
  waterDrunk: boolean("water_drunk"),
  waterDetails: text("water_details"),
  
  // Health monitoring
  stoolPassed: boolean("stool_passed"),
  stoolDetails: text("stool_details"),
  urinated: boolean("urinated"),
  urinationDetails: text("urination_details"),
  
  // Breeding
  childBorn: boolean("child_born"),
  birthDetails: text("birth_details"),
  femaleInHeat: boolean("female_in_heat"),
  heatDetails: text("heat_details"),
  
  // Health concerns
  animalDied: boolean("animal_died"),
  deathDetails: text("death_details"),
  animalSick: boolean("animal_sick"),
  sicknessDetails: text("sickness_details"),
  strangeBehavior: boolean("strange_behavior"),
  behaviorDetails: text("behavior_details"),
  medicationRemarks: text("medication_remarks"),
  
  // Duty instructions
  dutyInstructions: text("duty_instructions"),
  
  // Status and metadata
  status: text("status").notNull().default("draft"), // draft, submitted
  submittedAt: timestamp("submitted_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const beatInspections = pgTable("beat_inspections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  date: timestamp("date").notNull(),
  
  // Inspection questions
  checkedList: boolean("checked_list"),
  houseCleaned: boolean("house_cleaned"),
  wasteDisposal: boolean("waste_disposal"),
  footbathMaintained: boolean("footbath_maintained"),
  disinfectionFollowed: boolean("disinfection_followed"),
  pestControlFollowed: boolean("pest_control_followed"),
  machineryWorking: boolean("machinery_working"),
  
  // Remarks
  beatRemarks: text("beat_remarks"),
  officerRemarks: text("officer_remarks"),
  vetRemarks: text("vet_remarks"),
  directorRemarks: text("director_remarks"),
  
  // Status and metadata
  status: text("status").notNull().default("draft"), // draft, submitted
  submittedAt: timestamp("submitted_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const activities = pgTable("activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: text("type").notNull(), // checklist_submitted, inspection_submitted, draft_saved
  description: text("description").notNull(),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const alerts = pgTable("alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  type: text("type").notNull(), // warning, error, info
  title: text("title").notNull(),
  description: text("description").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertDailyChecklistSchema = createInsertSchema(dailyChecklists).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  submittedAt: true,
});

export const insertBeatInspectionSchema = createInsertSchema(beatInspections).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  submittedAt: true,
});

export const insertActivitySchema = createInsertSchema(activities).omit({
  id: true,
  createdAt: true,
});

export const insertAlertSchema = createInsertSchema(alerts).omit({
  id: true,
  createdAt: true,
});

// Login schema
export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertDailyChecklist = z.infer<typeof insertDailyChecklistSchema>;
export type DailyChecklist = typeof dailyChecklists.$inferSelect;
export type InsertBeatInspection = z.infer<typeof insertBeatInspectionSchema>;
export type BeatInspection = typeof beatInspections.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Activity = typeof activities.$inferSelect;
export type InsertAlert = z.infer<typeof insertAlertSchema>;
export type Alert = typeof alerts.$inferSelect;
export type LoginData = z.infer<typeof loginSchema>;
