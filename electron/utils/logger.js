// Simple logger that writes to both console and SQLite.
// Dynamically imports database writer to avoid circular dependencies during initialization.
const logger = {
  info: (category, message, data) => {
    console.log(`[INFO][${category}] ${message}`, data || '')
    try {
      const { insertLog } = require('../database/logRepository')
      insertLog('info', category, message, data)
    } catch {}
  },
  warn: (category, message, data) => {
    console.warn(`[WARN][${category}] ${message}`, data || '')
    try {
      const { insertLog } = require('../database/logRepository')
      insertLog('warn', category, message, data)
    } catch {}
  },
  error: (category, message, data) => {
    console.error(`[ERROR][${category}] ${message}`, data || '')
    try {
      const { insertLog } = require('../database/logRepository')
      insertLog('error', category, message, data)
    } catch {}
  },
  debug: (category, message, data) => {
    if (process.env.NODE_ENV === 'development') {
      console.debug(`[DEBUG][${category}] ${message}`, data || '')
    }
    try {
      const { insertLog } = require('../database/logRepository')
      insertLog('debug', category, message, data)
    } catch {}
  },
}

module.exports = logger
