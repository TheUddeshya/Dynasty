import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const familyFiles = mysqlTable("family_files", {
  id: int("id").autoincrement().primaryKey(),
  familyMemberName: varchar("family_member_name", { length: 255 }).notNull(),
  fileName: varchar("file_name", { length: 255 }).notNull(),
  fileType: mysqlEnum("file_type", ["image", "document", "text"]).notNull(),
  mimeType: varchar("mime_type", { length: 100 }),
  fileKey: varchar("file_key", { length: 500 }).notNull(),
  fileUrl: text("file_url"),
  fileSize: int("file_size"),
  description: text("description"),
  uploadedBy: int("uploaded_by").notNull(),
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type FamilyFile = typeof familyFiles.$inferSelect;
export type InsertFamilyFile = typeof familyFiles.$inferInsert;

/**
 * Core domain tables for the nepotism / influence knowledge graph.
 * Phase 2 introduces typed people / families / relationships / sources.
 */

export const families = mysqlTable("families", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 190 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  summary: text("summary"),
  domainFocus: varchar("domainFocus", { length: 64 }), // e.g. "Bollywood", "Politics"
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DbFamily = typeof families.$inferSelect;
export type InsertDbFamily = typeof families.$inferInsert;

export const people = mysqlTable("people", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 190 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  familyId: int("familyId"), // optional for non-dynasty entities
  aliases: text("aliases"), // JSON array of strings
  domains: text("domains"), // JSON array of domains, e.g. ["Bollywood"]
  roles: text("roles"), // JSON array of role labels
  bio: text("bio"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DbPerson = typeof people.$inferSelect;
export type InsertDbPerson = typeof people.$inferInsert;

export const sources = mysqlTable("sources", {
  id: int("id").autoincrement().primaryKey(),
  title: text("title").notNull(),
  url: varchar("url", { length: 1024 }),
  publication: varchar("publication", { length: 255 }),
  publishedAt: varchar("publishedAt", { length: 32 }), // ISO date string when available
  reliability: mysqlEnum("reliability", ["A", "B", "C"]).default("B").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DbSource = typeof sources.$inferSelect;
export type InsertDbSource = typeof sources.$inferInsert;

export const relationships = mysqlTable("relationships", {
  id: int("id").autoincrement().primaryKey(),
  fromPersonId: int("fromPersonId").notNull(),
  toPersonId: int("toPersonId").notNull(),
  relationshipType: mysqlEnum("relationshipType", [
    "parent",
    "child",
    "sibling",
    "spouse",
    "relative",
    "collaborator",
    "employer",
    "employee",
    "boardMember",
    "founder",
    "owner",
    "appointedBy",
    "adviser",
    "other",
  ]).notNull(),
  label: varchar("label", { length: 255 }), // human-readable label, optional
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DbRelationship = typeof relationships.$inferSelect;
export type InsertDbRelationship = typeof relationships.$inferInsert;

export const relationshipEvidence = mysqlTable("relationship_evidence", {
  id: int("id").autoincrement().primaryKey(),
  relationshipId: int("relationshipId").notNull(),
  sourceId: int("sourceId").notNull(),
  quote: text("quote"),
  confidence: mysqlEnum("confidence", ["low", "medium", "high"]).default("medium").notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DbRelationshipEvidence = typeof relationshipEvidence.$inferSelect;
export type InsertDbRelationshipEvidence = typeof relationshipEvidence.$inferInsert;
