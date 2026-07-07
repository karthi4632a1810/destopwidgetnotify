const { ipcMain } = require('electron')
const {
  getAllWidgets,
  getWidgetById,
  createWidget,
  updateWidget,
  deleteWidget,
  setWidgetActive,
} = require('../database/widgetRepository')
const { getRulesByWidget, setRulesByWidget } = require('../database/notificationRepository')
const logger = require('../utils/logger')

function registerWidgetHandlers() {
  ipcMain.handle('widgets:getAll', () => {
    return getAllWidgets()
  })

  ipcMain.handle('widgets:getById', (_, id) => {
    return getWidgetById(id)
  })

  ipcMain.handle('widgets:create', (_, data) => {
    try {
      const widget = createWidget(data)

      // Auto-start watching the CSV
      if (global.fileWatcher) {
        global.fileWatcher.watch(widget.id, widget.csvPath)
      }

      // Set default notification rules if provided
      if (data.notificationRules?.length) {
        setRulesByWidget(widget.id, data.notificationRules)
      }

      logger.info('widget', `Widget created: ${widget.id} - ${widget.name}`)
      return { success: true, widget }
    } catch (err) {
      logger.error('widget', 'Failed to create widget', { error: err.message })
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('widgets:update', (_, id, data) => {
    try {
      const widget = updateWidget(id, data)

      // Update file watcher if CSV path changed
      if (data.csvPath && global.fileWatcher) {
        global.fileWatcher.unwatch(id)
        global.fileWatcher.watch(id, data.csvPath)
      }

      // Propagate visual properties to active BrowserWindow if it exists
      const { widgetWindows } = require('../main')
      const win = widgetWindows.get(id)
      if (win && !win.isDestroyed()) {
        if (data.alwaysOnTop !== undefined) {
          win.setAlwaysOnTop(data.alwaysOnTop)
        }
        if (data.clickThrough !== undefined) {
          if (data.clickThrough) {
            win.setIgnoreMouseEvents(true, { forward: true })
          } else {
            win.setIgnoreMouseEvents(false)
          }
        }
        if (data.lockPosition !== undefined) {
          win.setMovable(!data.lockPosition)
          win.setResizable(!data.lockPosition)
        }
        if (data.opacity !== undefined) {
          win.setOpacity(data.opacity)
        }
        win.webContents.send('widget:config-updated', widget)
      }

      logger.info('widget', `Widget updated: ${id}`)
      return { success: true, widget }
    } catch (err) {
      logger.error('widget', `Failed to update widget ${id}`, { error: err.message })
      return { success: false, error: err.message }
    }
  })

  ipcMain.handle('widgets:delete', (_, id) => {
    try {
      // Stop watching
      if (global.fileWatcher) {
        global.fileWatcher.unwatch(id)
      }

      // Close window if open
      const { closeWidgetWindow } = require('../main')
      closeWidgetWindow(id)

      deleteWidget(id)
      logger.info('widget', `Widget deleted: ${id}`)
      return { success: true }
    } catch (err) {
      logger.error('widget', `Failed to delete widget ${id}`, { error: err.message })
      return { success: false, error: err.message }
    }
  })
}

module.exports = { registerWidgetHandlers }
