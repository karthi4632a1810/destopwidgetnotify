const { ipcMain } = require('electron')
const { getDb } = require('../database/db')
const { enableAutoStart, disableAutoStart, getAutoStartStatus } = require('../services/autoStart')
const logger = require('../utils/logger')

// Default settings
const DEFAULTS = {
  theme:               'dark',
  accentColor:         '#6366f1',
  opacity:             '0.92',
  animationSpeed:      'normal',
  font:                'Inter',
  language:            'en',
  notificationDuration:'5000',
  autoStart:           'false',
  autoUpdate:          'true',
  defaultSoundId:      'bell',
  defaultVolume:       '0.7',
  defaultAlwaysOnTop:  'true',
  defaultClickThrough: 'false',
  defaultCompactMode:  'false',
  defaultMaxItems:     '10',
  defaultExpireBehavior: 'expired',
}

function getStmt() {
  const db = getDb()
  return {
    get: db.prepare('SELECT value FROM settings WHERE key = ?'),
    set: db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)'),
    getAll: db.prepare('SELECT key, value FROM settings'),
  }
}

function registerSettingsHandlers() {
  ipcMain.handle('settings:get', (_, key) => {
    try {
      const row = getStmt().get.get(key)
      return row ? row.value : (DEFAULTS[key] ?? null)
    } catch (err) {
      return DEFAULTS[key] ?? null
    }
  })

  ipcMain.handle('settings:set', (_, key, value) => {
    try {
      getStmt().set.run(key, String(value))

      // Side-effects
      if (key === 'autoStart') {
        if (value === 'true' || value === true) enableAutoStart()
        else disableAutoStart()
      }

      logger.info('settings', `Setting updated: ${key}=${value}`)
      return { success: true }
    } catch (err) {
      logger.error('settings', `Failed to set ${key}`, { error: err.message })
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('settings:getAll', () => {
    try {
      const rows = getStmt().getAll.all()
      const settings = { ...DEFAULTS }
      for (const row of rows) {
        settings[row.key] = row.value
      }
      // Include autostart OS status
      settings.autoStart = String(getAutoStartStatus())
      return settings
    } catch (err) {
      return DEFAULTS
    }
  })
}

module.exports = { registerSettingsHandlers }
