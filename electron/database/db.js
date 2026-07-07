const path = require('path')
const { app } = require('electron')
const Database = require('better-sqlite3')
const logger = require('../utils/logger')
const { runMigrations } = require('./migrations')

let db = null

function getDbPath() {
  return path.join(app.getPath('userData'), 'widgetalert.db')
}

function getDb() {
  if (!db) throw new Error('Database not initialized. Call setupDatabase() first.')
  return db
}

function setupDatabase() {
  const dbPath = getDbPath()
  db = new Database(dbPath)

  // Enable WAL mode for better concurrent performance
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')
  db.pragma('synchronous = NORMAL')
  db.pragma('cache_size = -64000') // 64MB cache

  runMigrations(db)
  logger.info('database', `SQLite database ready at: ${dbPath}`)
  return db
}

function closeDatabase() {
  if (db) {
    db.close()
    db = null
  }
}

module.exports = { setupDatabase, getDb, closeDatabase }
