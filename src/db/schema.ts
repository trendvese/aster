import { pgTable, uuid, text, doublePrecision, timestamp, index, uniqueIndex } from "drizzle-orm/pg-core";

export const birthProfiles = pgTable("birth_profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: text("workspace_id").notNull(),
  name: text("name").notNull(),
  birthDate: text("birth_date").notNull(),
  birthTime: text("birth_time").notNull(),
  birthPlace: text("birth_place").notNull(),
  latitude: doublePrecision("latitude").notNull(),
  longitude: doublePrecision("longitude").notNull(),
  timezone: text("timezone").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [index("profiles_workspace_idx").on(t.workspaceId)]);

export const journalEntries = pgTable("journal_entries", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: text("workspace_id").notNull(),
  profileId: uuid("profile_id").references(() => birthProfiles.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  content: text("content").notNull(),
  mood: text("mood").notNull().default("Reflective"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [index("journal_workspace_idx").on(t.workspaceId)]);

export const savedReports = pgTable("saved_reports", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: text("workspace_id").notNull(),
  profileId: uuid("profile_id").notNull().references(() => birthProfiles.id, { onDelete: "cascade" }),
  reportKey: text("report_key").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [uniqueIndex("reports_profile_key_idx").on(t.workspaceId, t.profileId, t.reportKey)]);
