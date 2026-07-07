const { ipcMain } = require('electron')
const {
  getRulesByWidget,
  setRulesByWidget,
  getAllNotificationLog,
  clearNotificationLog,
} = require('../database/notificationRepository')
const logger = require('../utils/logger')

function registerNotificationHandlers() {
  ipcMain.handle('notifications:getRules', (_, widgetId) => {
    return getRulesByWidget(widgetId)
  })

  ipcMain.handle('notifications:setRules', (_, widgetId, rules) => {
    try {
      setRulesByWidget(widgetId, rules)
      logger.info('notification', `Rules updated for widget: ${widgetId}`)
      return { success: true }
    } catch (err) {
      logger.error('notification', `Failed to set rules for ${widgetId}`, { error: err.message })
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('notifications:getLog', () => {
    return getAllNotificationLog()
  })

  ipcMain.handle('notifications:clearLog', () => {
    clearNotificationLog()
    return { success: true }
  })

  ipcMain.handle('notifications:getAll', () => {
    return getAllNotificationLog()
  })
}

module.exports = { registerNotificationHandlers }
