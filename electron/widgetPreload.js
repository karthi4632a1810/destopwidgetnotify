const { contextBridge, ipcRenderer } = require('electron')

// ─── Secure IPC Bridge for Widget Windows ─────────────────────────────────────

contextBridge.exposeInMainWorld('widgetAPI', {
  // Widget data
  widget: {
    getById:       (id)    => ipcRenderer.invoke('widgets:getById', id),
    update:        (id, d) => ipcRenderer.invoke('widgets:update', id, d),
    setClickThrough: (id, en) => ipcRenderer.send('widget:setClickThrough', { widgetId: id, enabled: en }),
    setAlwaysOnTop:  (id, en) => ipcRenderer.send('widget:setAlwaysOnTop', { widgetId: id, enabled: en }),
    setOpacity:      (id, op) => ipcRenderer.send('widget:setOpacity', { widgetId: id, opacity: op }),
    close:           (id)     => ipcRenderer.invoke('widget:close', id),
  },

  // CSV
  csv: {
    parse:        (csvPath, options) => ipcRenderer.invoke('csv:parse', csvPath, options),
    watchStart:   (widgetId, path)   => ipcRenderer.invoke('csv:watchStart', widgetId, path),
    watchStop:    (widgetId)         => ipcRenderer.invoke('csv:watchStop', widgetId),
  },

  // Notifications
  notifications: {
    getRules: (widgetId) => ipcRenderer.invoke('notifications:getRules', widgetId),
  },

  // Settings
  settings: {
    get:    (key) => ipcRenderer.invoke('settings:get', key),
    getAll: ()    => ipcRenderer.invoke('settings:getAll'),
  },

  // Sound
  sound: {
    play: (soundId, volume) => ipcRenderer.invoke('sound:play', soundId, volume),
    getAudioDataUrl: (soundId) => ipcRenderer.invoke('sound:getAudioDataUrl', soundId),
  },

  // Events
  on: (channel, callback) => {
    const ALLOWED = ['csv:reload', 'csv:missing', 'csv:updated', 'settings:changed', 'widget:config-updated', 'notification:fired']
    if (!ALLOWED.includes(channel)) return
    const sub = (_, ...args) => callback(...args)
    ipcRenderer.on(channel, sub)
    return () => ipcRenderer.removeListener(channel, sub)
  },
})
