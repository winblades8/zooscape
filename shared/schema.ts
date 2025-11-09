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
  // animal: varchar("animal"),
  // Animal-specific tasks (JSON format for flexibility)
  animalTasks: jsonb("animal_tasks"), // { "Lion": { "feedEaten": true, ... }, "Tiger": {...}, "Giraffe": {...} }
  
  // Legacy individual fields for backward compatibility
  feedEaten: boolean("feed_eaten"),
  waterDrunk: boolean("water_drunk"),
  stoolPassed: boolean("stool_passed"),
  urinated: boolean("urinated"),
  childBorn: boolean("child_born"),
  femaleInHeat: boolean("female_in_heat"),
  animalDied: boolean("animal_died"),
  animalSick: boolean("animal_sick"),
  strangeBehavior: boolean("strange_behavior"),
  
  // Remarks and details
  generalRemarks: text("general_remarks"),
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
  
  // Animal-specific inspection tasks (JSON format for flexibility)
  animalTasks: jsonb("animal_tasks"), // { "Lion": { "checkedList": true, ... }, "Tiger": {...}, "Giraffe": {...} }
  
  // Legacy individual fields for backward compatibility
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

// export const insertDailyChecklistSchema = createInsertSchema(dailyChecklists, {
//   date: z.coerce.date(),
// }).omit({
//   id: true,
//   createdAt: true,
//   updatedAt: true,
//   submittedAt: true,
// });
// export const insertBeatInspectionSchema = createInsertSchema(beatInspections, {
//   date: z.coerce.date(),
// }).omit({
//   id: true,
//   createdAt: true,
//   updatedAt: true,
//   submittedAt: true,
// });

// Daily Checklist: coerce date and boolean-like inputs
export const insertDailyChecklistSchema = createInsertSchema(dailyChecklists, {
  date: z.coerce.date(),
  feedEaten: z.coerce.boolean().optional().nullable(),
  waterDrunk: z.coerce.boolean().optional().nullable(),
  stoolPassed: z.coerce.boolean().optional().nullable(),
  urinated: z.coerce.boolean().optional().nullable(),
  childBorn: z.coerce.boolean().optional().nullable(),
  femaleInHeat: z.coerce.boolean().optional().nullable(),
  animalDied: z.coerce.boolean().optional().nullable(),
  animalSick: z.coerce.boolean().optional().nullable(),
  strangeBehavior: z.coerce.boolean().optional().nullable(),
}).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  submittedAt: true,
});

// Beat Inspection: coerce date and booleans
export const insertBeatInspectionSchema = createInsertSchema(beatInspections, {
  date: z.coerce.date(),
  checkedList: z.coerce.boolean().optional().nullable(),
  houseCleaned: z.coerce.boolean().optional().nullable(),
  wasteDisposal: z.coerce.boolean().optional().nullable(),
  footbathMaintained: z.coerce.boolean().optional().nullable(),
  disinfectionFollowed: z.coerce.boolean().optional().nullable(),
  pestControlFollowed: z.coerce.boolean().optional().nullable(),
  machineryWorking: z.coerce.boolean().optional().nullable(),
}).omit({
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
