/**
 * Database migrations — versioned schema changes.
 * Each migration runs once in order. Never modify existing migrations.
 * Add new ones at the end.
 */

const MIGRATIONS = [
  {
    version: 1,
    description: 'Initial schema',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS schema_version (
          version INTEGER PRIMARY KEY,
          applied_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS widgets (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          csv_path TEXT NOT NULL,
          column_mapping TEXT NOT NULL DEFAULT '{}',
          date_format TEXT NOT NULL DEFAULT 'auto',
          position_x INTEGER NOT NULL DEFAULT 100,
          position_y INTEGER NOT NULL DEFAULT 100,
          width INTEGER NOT NULL DEFAULT 320,
          height INTEGER NOT NULL DEFAULT 480,
          opacity REAL NOT NULL DEFAULT 0.92,
          theme TEXT NOT NULL DEFAULT 'dark',
          accent_color TEXT NOT NULL DEFAULT '#6366f1',
          always_on_top INTEGER NOT NULL DEFAULT 1,
          click_through INTEGER NOT NULL DEFAULT 0,
          lock_position INTEGER NOT NULL DEFAULT 0,
          hide_title INTEGER NOT NULL DEFAULT 0,
          compact_mode INTEGER NOT NULL DEFAULT 0,
          is_active INTEGER NOT NULL DEFAULT 1,
          sound_id TEXT,
          max_visible_items INTEGER NOT NULL DEFAULT 10,
          expire_behavior TEXT NOT NULL DEFAULT 'expired',
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS notification_rules (
          id TEXT PRIMARY KEY,
          widget_id TEXT NOT NULL,
          offset_minutes INTEGER NOT NULL,
          enabled INTEGER NOT NULL DEFAULT 1,
          FOREIGN KEY (widget_id) REFERENCES widgets(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS notification_log (
          id TEXT PRIMARY KEY,
          widget_id TEXT NOT NULL,
          task_name TEXT NOT NULL,
          deadline TEXT NOT NULL,
          offset_minutes INTEGER NOT NULL,
          fired_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS logs (
          id TEXT PRIMARY KEY,
          level TEXT NOT NULL,
          category TEXT NOT NULL,
          message TEXT NOT NULL,
          data TEXT,
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_widgets_active ON widgets(is_active);
        CREATE INDEX IF NOT EXISTS idx_notif_rules_widget ON notification_rules(widget_id);
        CREATE INDEX IF NOT EXISTS idx_notif_log_widget ON notification_log(widget_id);
        CREATE INDEX IF NOT EXISTS idx_logs_created ON logs(created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_logs_level ON logs(level);
      `)
    },
  },
  {
    version: 2,
    description: 'Remove 0-minute notification rules',
    up: (db) => {
      db.prepare('DELETE FROM notification_rules WHERE offset_minutes = 0').run()
    }
  }
]

function getCurrentVersion(db) {
  try {
    const row = db.prepare('SELECT MAX(version) as v FROM schema_version').get()
    return row?.v ?? 0
  } catch {
    return 0
  }
}

function runMigrations(db) {
  const current = getCurrentVersion(db)

  const pending = MIGRATIONS.filter((m) => m.version > current)
  if (pending.length === 0) return

  for (const migration of pending) {
    const runMigration = db.transaction(() => {
      migration.up(db)
      db.prepare('INSERT INTO schema_version (version, applied_at) VALUES (?, ?)')
        .run(migration.version, new Date().toISOString())
    })
    runMigration()
    console.log(`[DB] Migration v${migration.version} applied: ${migration.description}`)
  }
}

module.exports = { runMigrations }
