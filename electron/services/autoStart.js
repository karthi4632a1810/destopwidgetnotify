const { app } = require('electron')
const path = require('path')
const logger = require('../utils/logger')

const APP_NAME = 'WidgetAlert'

function getAutoStartPath() {
  return app.getPath('exe')
}

function enableAutoStart() {
  try {
    app.setLoginItemSettings({
      openAtLogin: true,
      name: APP_NAME,
      path: getAutoStartPath(),
      args: ['--autostart'],
    })
    logger.info('autostart', 'Auto-start enabled')
    return { success: true }
  } catch (err) {
    logger.error('autostart', 'Failed to enable auto-start', { error: err.message })
    return { success: false, error: err.message }
  }
}

function disableAutoStart() {
  try {
    app.setLoginItemSettings({
      openAtLogin: false,
      name: APP_NAME,
    })
    logger.info('autostart', 'Auto-start disabled')
    return { success: true }
  } catch (err) {
    logger.error('autostart', 'Failed to disable auto-start', { error: err.message })
    return { success: false, error: err.message }
  }
}

function getAutoStartStatus() {
  return app.getLoginItemSettings().openAtLogin
}

module.exports = { enableAutoStart, disableAutoStart, getAutoStartStatus }
