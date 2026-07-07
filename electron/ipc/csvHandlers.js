const { ipcMain } = require('electron')
const { parseCSV, previewCSV, detectColumns, detectDateFormat } = require('../services/csvParser')
const logger = require('../utils/logger')

function registerCsvHandlers() {
  ipcMain.handle('csv:parse', (_, csvPath, options) => {
    try {
      const result = parseCSV(csvPath, options)
      logger.info('csv', `Parsed CSV: ${csvPath} — ${result.validRows} valid rows`)
      return result
    } catch (err) {
      logger.error('csv', `Parse error: ${csvPath}`, { error: err.message })
      return { error: err.message, rows: [], headers: [] }
    }
  })

  ipcMain.handle('csv:preview', (_, csvPath) => {
    try {
      return previewCSV(csvPath)
    } catch (err) {
      logger.error('csv', `Preview error: ${csvPath}`, { error: err.message })
      return { error: err.message, rows: [], headers: [] }
    }
  })

  ipcMain.handle('csv:detectColumns', (_, csvPath) => {
    try {
      return detectColumns(csvPath)
    } catch (err) {
      logger.error('csv', `Column detect error: ${csvPath}`, { error: err.message })
      return { error: err.message, headers: [] }
    }
  })

  ipcMain.handle('csv:detectDateFormat', (_, samples) => {
    return detectDateFormat(samples)
  })

  ipcMain.handle('csv:watchStart', (_, widgetId, csvPath) => {
    if (global.fileWatcher) {
      global.fileWatcher.watch(widgetId, csvPath)
      return { success: true }
    }
    return { success: false, error: 'File watcher not initialized' }
  })

  ipcMain.handle('csv:watchStop', (_, widgetId) => {
    if (global.fileWatcher) {
      global.fileWatcher.unwatch(widgetId)
      return { success: true }
    }
    return { success: false }
  })

  ipcMain.handle('csv:reconnect', (_, widgetId, csvPath) => {
    if (global.fileWatcher) {
      global.fileWatcher.unwatch(widgetId)
      global.fileWatcher.watch(widgetId, csvPath)
      return { success: true }
    }
    return { success: false }
  })
}

module.exports = { registerCsvHandlers }
