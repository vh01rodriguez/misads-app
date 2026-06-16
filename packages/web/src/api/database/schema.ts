import { integer, sqliteTable, text, real, primaryKey } from "drizzle-orm/sqlite-core";
import { relations } from "drizzle-orm";

/**
 * Users table - Store user accounts and authentication
 */
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  password: text("password").notNull(), // hashed
  name: text("name"),
  role: text("role").notNull().default("user"), // "user" or "admin"
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
});

/**
 * Builds table - Store APK build requests and results
 */
export const builds = sqliteTable("builds", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  buildName: text("build_name").notNull(), // "MisAds" or custom
  appName: text("app_name").notNull(), // Display name of the app
  appBundle: text("app_bundle").notNull(), // com.example.app
  version: text("version").notNull().default("1.0.0"), // App version
  primaryColor: text("primary_color").notNull().default("#2563EB"), // Hex color
  secondaryColor: text("secondary_color").notNull().default("#10B981"),
  appIcon: text("app_icon"), // URL or base64
  
  // Wortise Ad Configuration
  wortiseBannerId: text("wortise_banner_id"),
  wortiseInterstitialId: text("wortise_interstitial_id"),
  wortiseRewardedId: text("wortise_rewarded_id"),
  
  // Build Output
  status: text("status").notNull().default("pending"), // pending, building, success, failed
  downloadUrl: text("download_url"), // Direct download link
  qrCodeUrl: text("qr_code_url"), // QR code image URL
  buildLog: text("build_log"), // Build output for debugging
  errorMessage: text("error_message"),
  fileSize: integer("file_size"), // APK file size in bytes
  easBuildId: text("eas_build_id"), // ID from Expo EAS (deprecated)
  
  // Metadata
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  downloadCount: integer("download_count").notNull().default(0),
});

/**
 * Build Configs table - Store configuration templates
 */
export const buildConfigs = sqliteTable("build_configs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id"),
  name: text("name").notNull(), // "MisAds Config", "My Custom Config"
  template: text("template").notNull(), // "misads" or "generic"
  configJson: text("config_json").notNull(), // Stringified JSON with all settings
  isPublic: integer("is_public", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

/**
 * App Templates table - Store available app templates
 */
export const appTemplates = sqliteTable("app_templates", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull().unique(), // "misads", "generic"
  displayName: text("display_name").notNull(), // "MisAds - Ad Network", "Generic App Builder"
  description: text("description"),
  defaultIcon: text("default_icon"), // URL to default icon
  defaultColors: text("default_colors"), // JSON with default colors
  repoUrl: text("repo_url"), // GitHub repo or source code URL
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

/**
 * Build Logs table - Detailed logs for debugging
 */
export const buildLogs = sqliteTable("build_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  buildId: integer("build_id").notNull(),
  level: text("level").notNull(), // "info", "warn", "error"
  message: text("message").notNull(),
  timestamp: integer("timestamp", { mode: "timestamp" }).notNull(),
});

/**
 * API Keys table - For programmatic access
 */
export const apiKeys = sqliteTable("api_keys", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull(),
  key: text("key").notNull().unique(), // Generated API key
  name: text("name").notNull(),
  lastUsedAt: integer("last_used_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

/**
 * Audit Logs table - Track admin actions
 */
export const auditLogs = sqliteTable("audit_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  adminId: integer("admin_id").notNull(),
  action: text("action").notNull(), // "delete_user", "modify_build", etc
  targetId: integer("target_id"), // ID of affected resource
  targetType: text("target_type"), // "user", "build", etc
  details: text("details"), // JSON with additional info
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

/**
 * Relations
 */
export const usersRelations = relations(users, ({ many }) => ({
  builds: many(builds),
  configs: many(buildConfigs),
  apiKeys: many(apiKeys),
}));

export const buildsRelations = relations(builds, ({ one, many }) => ({
  user: one(users, { fields: [builds.userId], references: [users.id] }),
  logs: many(buildLogs),
}));

export const buildConfigsRelations = relations(buildConfigs, ({ one }) => ({
  user: one(users, { fields: [buildConfigs.userId], references: [users.id] }),
}));

export const buildLogsRelations = relations(buildLogs, ({ one }) => ({
  build: one(builds, { fields: [buildLogs.buildId], references: [builds.id] }),
}));

export const apiKeysRelations = relations(apiKeys, ({ one }) => ({
  user: one(users, { fields: [apiKeys.userId], references: [users.id] }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  admin: one(users, { fields: [auditLogs.adminId], references: [users.id] }),
}));
