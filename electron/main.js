const { app, BrowserWindow, ipcMain, shell, Tray, Menu, nativeImage } = require('electron')
const path = require('path')
const fs = require('fs')
const { setupDatabase } = require('./database/db')
const { registerWidgetHandlers } = require('./ipc/widgetHandlers')
const { registerCsvHandlers } = require('./ipc/csvHandlers')
const { registerSettingsHandlers } = require('./ipc/settingsHandlers')
const { registerNotificationHandlers } = require('./ipc/notificationHandlers')
const { registerLogHandlers } = require('./ipc/logHandlers')
const { FileWatcher } = require('./services/fileWatcher')
const { NotificationService } = require('./services/notificationService')
const logger = require('./utils/logger')

const isDev = process.env.NODE_ENV === 'development'
const DEV_URL = 'http://localhost:5173'

// Global references
let mainWindow = null
let tray = null
const widgetWindows = new Map() // widgetId -> BrowserWindow

// Prevent multiple instances
const gotLock = app.requestSingleInstanceLock()
if (!gotLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (!mainWindow.isVisible()) mainWindow.show()
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.focus()
    }
  })
}

// ─── Main Window ─────────────────────────────────────────────────────────────

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 780,
    minWidth: 900,
    minHeight: 600,
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#0a0a0f',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
    icon: path.join(__dirname, '../public/icon.ico'),
  })

  if (isDev) {
    mainWindow.loadURL(DEV_URL)
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show()
    mainWindow.focus()
  })

  mainWindow.on('close', (e) => {
    // Minimize to tray instead of closing
    e.preventDefault()
    mainWindow.hide()
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  // Handle external links
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  logger.info('system', 'Main window created')
}

// ─── Widget Windows ───────────────────────────────────────────────────────────

function createWidgetWindow(widget) {
  if (widgetWindows.has(widget.id)) {
    const existing = widgetWindows.get(widget.id)
    if (!existing.isDestroyed()) {
      existing.focus()
      return existing
    }
  }

  const win = new BrowserWindow({
    x: widget.positionX || 100,
    y: widget.positionY || 100,
    width: widget.width || 320,
    height: widget.height || 480,
    minWidth: 240,
    minHeight: 200,
    frame: false,
    transparent: true,
    alwaysOnTop: widget.alwaysOnTop !== false,
    skipTaskbar: true,
    resizable: !widget.lockPosition,
    movable: !widget.lockPosition,
    hasShadow: false,
    roundedCorners: true,
    webPreferences: {
      preload: path.join(__dirname, 'widgetPreload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  })

  if (widget.clickThrough === true) {
    win.setIgnoreMouseEvents(true, { forward: true })
  } else {
    win.setIgnoreMouseEvents(false)
  }
  if (widget.opacity !== undefined) {
    win.setOpacity(widget.opacity)
  }

  const widgetUrl = isDev
    ? `${DEV_URL}/widget.html?widgetId=${widget.id}`
    : `file://${path.join(__dirname, '../dist/widget.html')}?widgetId=${widget.id}`

  win.loadURL(widgetUrl)

  // Save position/size on move/resize
  const saveBounds = debounce(() => {
    if (win.isDestroyed()) return
    const bounds = win.getBounds()
    const { updateWidgetBounds } = require('./database/widgetRepository')
    updateWidgetBounds(widget.id, bounds)
  }, 500)

  win.on('moved', () => {
    if (win.isDestroyed()) return

    // If lock position is active, reset bounds immediately
    if (widget.lockPosition) {
      win.setBounds({
        x: widget.positionX,
        y: widget.positionY,
        width: widget.width,
        height: widget.height,
      })
      return
    }

    // Edge snapping
    const { screen } = require('electron')
    const bounds = win.getBounds()
    const display = screen.getDisplayMatching(bounds)
    if (display) {
      const area = display.workArea
      const threshold = 20
      let newX = bounds.x
      let newY = bounds.y

      if (Math.abs(bounds.x - area.x) < threshold) {
        newX = area.x
      } else if (Math.abs((bounds.x + bounds.width) - (area.x + area.width)) < threshold) {
        newX = area.x + area.width - bounds.width
      }

      if (Math.abs(bounds.y - area.y) < threshold) {
        newY = area.y
      } else if (Math.abs((bounds.y + bounds.height) - (area.y + area.height)) < threshold) {
        newY = area.y + area.height - bounds.height
      }

      if (newX !== bounds.x || newY !== bounds.y) {
        win.setBounds({ x: newX, y: newY, width: bounds.width, height: bounds.height })
      }
    }

    saveBounds()
  })

  win.on('resized', () => {
    if (win.isDestroyed()) return
    if (widget.lockPosition) {
      win.setBounds({
        x: widget.positionX,
        y: widget.positionY,
        width: widget.width,
        height: widget.height,
      })
      return
    }
    saveBounds()
  })

  win.on('closed', () => {
    widgetWindows.delete(widget.id)
    logger.info('widget', `Widget window closed: ${widget.id}`)
  })

  widgetWindows.set(widget.id, win)
  logger.info('widget', `Widget window created: ${widget.id} - ${widget.name}`)
  return win
}

function closeWidgetWindow(widgetId) {
  const win = widgetWindows.get(widgetId)
  if (win && !win.isDestroyed()) {
    win.destroy()
  }
  widgetWindows.delete(widgetId)
}

function broadcastToWidget(widgetId, channel, data) {
  const win = widgetWindows.get(widgetId)
  if (win && !win.isDestroyed()) {
    win.webContents.send(channel, data)
  }
}

function broadcastToMain(channel, data) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send(channel, data)
  }
}

// ─── System Tray ─────────────────────────────────────────────────────────────

function createTray() {
  let iconPath = path.join(__dirname, '../public/icon.ico')
  if (!fs.existsSync(iconPath)) {
    // Packaged production fallback
    iconPath = path.join(__dirname, '../dist/icon.ico')
  }

  let icon
  try {
    icon = nativeImage.createFromPath(iconPath)
  } catch (err) {
    logger.warn('system', 'Failed to load tray icon image, using empty', { error: err.message })
    icon = nativeImage.createEmpty()
  }

  tray = new Tray(icon)
  tray.setToolTip('WidgetAlert')

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Open WidgetAlert',
      click: () => {
        if (mainWindow) {
          mainWindow.show()
          mainWindow.focus()
        }
      },
    },
    { type: 'separator' },
    {
      label: 'Show All Widgets',
      click: () => {
        widgetWindows.forEach((win) => {
          if (!win.isDestroyed()) win.show()
        })
      },
    },
    {
      label: 'Hide All Widgets',
      click: () => {
        widgetWindows.forEach((win) => {
          if (!win.isDestroyed()) win.hide()
        })
      },
    },
    { type: 'separator' },
    {
      label: 'Quit WidgetAlert',
      click: () => {
        app.exit(0)
      },
    },
  ])

  tray.setContextMenu(contextMenu)
  tray.on('double-click', () => {
    if (mainWindow) {
      mainWindow.show()
      mainWindow.focus()
    }
  })
}

// ─── IPC: Window Controls ─────────────────────────────────────────────────────

function registerWindowHandlers() {
  ipcMain.on('window:minimize',     () => mainWindow?.minimize())
  ipcMain.on('window:maximize',     () => {
    if (mainWindow?.isMaximized()) mainWindow.unmaximize()
    else mainWindow?.maximize()
  })
  ipcMain.on('window:close',        () => mainWindow?.hide())
  ipcMain.handle('window:isMaximized', () => mainWindow?.isMaximized() ?? false)

  // Widget window controls
  ipcMain.handle('widget:open',  (_, widget) => {
    createWidgetWindow(widget)
    return { success: true }
  })
  ipcMain.handle('widget:close', (_, widgetId) => {
    closeWidgetWindow(widgetId)
    return { success: true }
  })
  ipcMain.on('widget:setClickThrough', (_, { widgetId, enabled }) => {
    const win = widgetWindows.get(widgetId)
    if (win && !win.isDestroyed()) {
      if (enabled) {
        win.setIgnoreMouseEvents(true, { forward: true })
      } else {
        win.setIgnoreMouseEvents(false)
      }
    }
  })
  ipcMain.on('widget:setAlwaysOnTop', (_, { widgetId, enabled }) => {
    const win = widgetWindows.get(widgetId)
    if (win && !win.isDestroyed()) {
      win.setAlwaysOnTop(enabled)
    }
  })
  ipcMain.on('widget:setOpacity', (_, { widgetId, opacity }) => {
    const win = widgetWindows.get(widgetId)
    if (win && !win.isDestroyed()) {
      win.setOpacity(opacity)
    }
  })

  // Relay CSV updates to widget windows
  ipcMain.on('csv:updated', (_, { widgetId, data }) => {
    broadcastToWidget(widgetId, 'csv:updated', data)
    broadcastToMain('csv:updated', { widgetId, data })
  })

  // Open file dialog
  const { dialog } = require('electron')
  ipcMain.handle('dialog:openFile', async (_, options) => {
    const result = await dialog.showOpenDialog(mainWindow, options)
    return result
  })

  // Open folder in explorer
  ipcMain.on('shell:openPath', (_, filePath) => {
    shell.showItemInFolder(filePath)
  })
}

// ─── File Watcher Integration ─────────────────────────────────────────────────

function setupFileWatcher() {
  const fileWatcher = new FileWatcher()

  fileWatcher.on('csv:changed', ({ widgetId, csvPath }) => {
    logger.info('watcher', `CSV changed for widget ${widgetId}: ${csvPath}`)
    broadcastToWidget(widgetId, 'csv:reload', { csvPath })
    broadcastToMain('watcher:changed', { widgetId, csvPath })
  })

  fileWatcher.on('csv:deleted', ({ widgetId, csvPath }) => {
    logger.warn('watcher', `CSV deleted for widget ${widgetId}: ${csvPath}`)
    broadcastToWidget(widgetId, 'csv:missing', { csvPath })
    broadcastToMain('watcher:deleted', { widgetId, csvPath })
  })

  fileWatcher.on('csv:renamed', ({ widgetId, newPath }) => {
    logger.warn('watcher', `CSV renamed for widget ${widgetId}: ${newPath}`)
    broadcastToMain('watcher:renamed', { widgetId, newPath })
  })

  // Expose file watcher globally so IPC handlers can add/remove watches
  global.fileWatcher = fileWatcher
  return fileWatcher
}

// ─── Notification Service ─────────────────────────────────────────────────────

function setupNotificationService() {
  const notificationService = new NotificationService((channel, data) => {
    broadcastToMain(channel, data)
    if (channel === 'notification:fired' && data.widgetId) {
      broadcastToWidget(data.widgetId, 'notification:fired', data)

      // Temporarily focus and bring widget window to the top of all work apps
      const win = widgetWindows.get(data.widgetId)
      if (win && !win.isDestroyed()) {
        win.show()
        win.focus()
        win.setAlwaysOnTop(true, 'screen-saver')

        // Restore default always-on-top configuration after 60 seconds
        setTimeout(() => {
          if (!win.isDestroyed()) {
            const { getWidgetById } = require('./database/widgetRepository')
            const dbWidget = getWidgetById(data.widgetId)
            const defaultAlwaysOnTop = dbWidget ? dbWidget.always_on_top === 1 : true
            win.setAlwaysOnTop(defaultAlwaysOnTop)
          }
        }, 60000)
      }
    }
  })
  global.notificationService = notificationService
  notificationService.startScheduler()
  return notificationService
}

// ─── Utilities ────────────────────────────────────────────────────────────────

function debounce(fn, delay) {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}

// ─── App Lifecycle ────────────────────────────────────────────────────────────

app.whenReady().then(async () => {
  try {
    // Init database
    setupDatabase()
    logger.info('system', 'Database initialized')

    // Register all IPC handlers
    registerWindowHandlers()
    registerWidgetHandlers()
    registerCsvHandlers()
    registerSettingsHandlers()
    registerNotificationHandlers()
    registerLogHandlers()
    logger.info('system', 'IPC handlers registered')

    // Setup services
    setupFileWatcher()
    setupNotificationService()

    // Create UI
    createMainWindow()
    createTray()

    // Re-open active widgets from DB
    const { getAllActiveWidgets } = require('./database/widgetRepository')
    const activeWidgets = getAllActiveWidgets()
    for (const widget of activeWidgets) {
      if (widget.is_active) {
        createWidgetWindow(widget)
      }
    }
    logger.info('system', `Restored ${activeWidgets.length} active widgets`)
  } catch (err) {
    logger.error('system', 'Fatal startup error', { error: err.message })
    console.error('Fatal startup error:', err)
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createMainWindow()
  }
})

app.on('before-quit', () => {
  logger.info('system', 'Application quitting')
  if (global.notificationService) {
    global.notificationService.stopScheduler()
  }
  if (global.fileWatcher) {
    global.fileWatcher.closeAll()
  }
})

// Prevent app from closing when all windows closed (tray app)
app.on('window-all-closed', (e) => {
  e.preventDefault()
})

// Expose window helpers for IPC handlers
module.exports = { createWidgetWindow, closeWidgetWindow, broadcastToWidget, broadcastToMain, widgetWindows }
