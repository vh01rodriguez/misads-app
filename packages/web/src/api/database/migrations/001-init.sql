-- Migration: Initialize database schema
-- 2026-06-16

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  name TEXT,
  role TEXT NOT NULL DEFAULT 'user',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1
);

-- Builds table
CREATE TABLE IF NOT EXISTS builds (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  build_name TEXT NOT NULL,
  app_name TEXT NOT NULL,
  app_bundle TEXT NOT NULL,
  version TEXT NOT NULL DEFAULT '1.0.0',
  primary_color TEXT NOT NULL DEFAULT '#2563EB',
  secondary_color TEXT NOT NULL DEFAULT '#10B981',
  app_icon TEXT,
  wortise_banner_id TEXT,
  wortise_interstitial_id TEXT,
  wortise_rewarded_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  download_url TEXT,
  qr_code_url TEXT,
  build_log TEXT,
  error_message TEXT,
  file_size INTEGER,
  eas_build_id TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  download_count INTEGER NOT NULL DEFAULT 0
);

-- Build Configs table
CREATE TABLE IF NOT EXISTS build_configs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  name TEXT NOT NULL,
  template TEXT NOT NULL,
  config_json TEXT NOT NULL,
  is_public INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- App Templates table
CREATE TABLE IF NOT EXISTS app_templates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  description TEXT,
  default_icon TEXT,
  default_colors TEXT,
  repo_url TEXT,
  created_at INTEGER NOT NULL
);

-- Build Logs table
CREATE TABLE IF NOT EXISTS build_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  build_id INTEGER NOT NULL,
  level TEXT NOT NULL,
  message TEXT NOT NULL,
  timestamp INTEGER NOT NULL
);

-- API Keys table
CREATE TABLE IF NOT EXISTS api_keys (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  key TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  last_used_at INTEGER,
  created_at INTEGER NOT NULL
);

-- Audit Logs table
CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  admin_id INTEGER NOT NULL,
  action TEXT NOT NULL,
  target_id INTEGER,
  target_type TEXT,
  details TEXT,
  created_at INTEGER NOT NULL
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_builds_user_id ON builds(user_id);
CREATE INDEX IF NOT EXISTS idx_builds_status ON builds(status);
CREATE INDEX IF NOT EXISTS idx_build_logs_build_id ON build_logs(build_id);
CREATE INDEX IF NOT EXISTS idx_api_keys_user_id ON api_keys(user_id);
