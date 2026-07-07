const { v4: uuidv4 } = require('uuid')
const { getDb } = require('./db')

let stmts = null

function getStmts() {
  if (stmts) return stmts
  const db = getDb()
  stmts = {
    insert: db.prepare(
      'INSERT INTO logs (id, level, category, message, data, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    ),
    getAll: db.prepare('SELECT * FROM logs ORDER BY created_at DESC LIMIT ?'),
    getFiltered: db.prepare(
      'SELECT * FROM logs WHERE level = ? ORDER BY created_at DESC LIMIT ?'
    ),
    getByCat: db.prepare(
      'SELECT * FROM logs WHERE category = ? ORDER BY created_at DESC LIMIT ?'
    ),
    clear: db.prepare('DELETE FROM logs'),
    // Keep last N rows, delete older ones (auto-cleanup)
    trim: db.prepare(`
      DELETE FROM logs WHERE id NOT IN (
        SELECT id FROM logs ORDER BY created_at DESC LIMIT ?
      )
    `),
  }
  return stmts
}

function insertLog(level, category, message, data = null) {
  getStmts().insert.run(
    uuidv4(),
    level,
    category,
    message,
    data ? JSON.stringify(data) : null,
    new Date().toISOString()
  )
  // Auto-trim to keep DB size manageable
  getStmts().trim.run(10000)
}

function getLogs({ level, category, limit = 500 } = {}) {
  if (level) return getStmts().getFiltered.all(level, limit)
  if (category) return getStmts().getByCat.all(category, limit)
  return getStmts().getAll.all(limit)
}

function clearLogs() {
  getStmts().clear.run()
}

module.exports = { insertLog, getLogs, clearLogs }
