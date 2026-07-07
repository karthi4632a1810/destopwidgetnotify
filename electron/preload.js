const { contextBridge, ipcRenderer } = require('electron')

// ─── Secure IPC Bridge for Main Window ───────────────────────────────────────
// Only expose explicit, typed channels. Never expose ipcRenderer directly.

contextBridge.exposeInMainWorld('electronAPI', {
  // Window controls
  window: {
    minimize:    ()      => ipcRenderer.send('window:minimize'),
    maximize:    ()      => ipcRenderer.send('window:maximize'),
    close:       ()      => ipcRenderer.send('window:close'),
    isMaximized: ()      => ipcRenderer.invoke('window:isMaximized'),
  },

  // Dialog
  dialog: {
    openFile: (options) => ipcRenderer.invoke('dialog:openFile', options),
  },

  // Shell
  shell: {
    openPath: (filePath) => ipcRenderer.send('shell:openPath', filePath),
  },

  // Widget management
  widgets: {
    getAll:        ()       => ipcRenderer.invoke('widgets:getAll'),
    getById:       (id)     => ipcRenderer.invoke('widgets:getById', id),
    create:        (data)   => ipcRenderer.invoke('widgets:create', data),
    update:        (id, d)  => ipcRenderer.invoke('widgets:update', id, d),
    delete:        (id)     => ipcRenderer.invoke('widgets:delete', id),
    open:          (widget) => ipcRenderer.invoke('widget:open', widget),
    close:         (id)     => ipcRenderer.invoke('widget:close', id),
    setClickThrough: (id, en) => ipcRenderer.send('widget:setClickThrough', { widgetId: id, enabled: en }),
    setAlwaysOnTop:  (id, en) => ipcRenderer.send('widget:setAlwaysOnTop', { widgetId: id, enabled: en }),
    setOpacity:      (id, op) => ipcRenderer.send('widget:setOpacity', { widgetId: id, opacity: op }),
  },

  // CSV
  csv: {
    parse:           (csvPath, options) => ipcRenderer.invoke('csv:parse', csvPath, options),
    preview:         (csvPath)          => ipcRenderer.invoke('csv:preview', csvPath),
    detectColumns:   (csvPath)          => ipcRenderer.invoke('csv:detectColumns', csvPath),
    detectDateFormat:(sample)           => ipcRenderer.invoke('csv:detectDateFormat', sample),
    watchStart:      (widgetId, path)   => ipcRenderer.invoke('csv:watchStart', widgetId, path),
    watchStop:       (widgetId)         => ipcRenderer.invoke('csv:watchStop', widgetId),
    reconnect:       (widgetId, path)   => ipcRenderer.invoke('csv:reconnect', widgetId, path),
  },

  // Settings
  settings: {
    get:    (key)        => ipcRenderer.invoke('settings:get', key),
    set:    (key, value) => ipcRenderer.invoke('settings:set', key, value),
    getAll: ()           => ipcRenderer.invoke('settings:getAll'),
  },

  // Notifications
  notifications: {
    getAll:    ()           => ipcRenderer.invoke('notifications:getAll'),
    getRules:  (widgetId)   => ipcRenderer.invoke('notifications:getRules', widgetId),
    setRules:  (widgetId, rules) => ipcRenderer.invoke('notifications:setRules', widgetId, rules),
    clearLog:  ()           => ipcRenderer.invoke('notifications:clearLog'),
    getLog:    ()           => ipcRenderer.invoke('notifications:getLog'),
  },

  // Logs
  logs: {
    getAll:   (filters) => ipcRenderer.invoke('logs:getAll', filters),
    clear:    ()        => ipcRenderer.invoke('logs:clear'),
  },

  // Sound
  sound: {
    play:    (soundId, volume) => ipcRenderer.invoke('sound:play', soundId, volume),
    stop:    ()                => ipcRenderer.invoke('sound:stop'),
    getList: ()                => ipcRenderer.invoke('sound:getList'),
    getAudioDataUrl: (soundId) => ipcRenderer.invoke('sound:getAudioDataUrl', soundId),
    upload:  (filePath)        => ipcRenderer.invoke('sound:upload', filePath),
  },

  // Event listeners (main → renderer)
  on: (channel, callback) => {
    const ALLOWED = [
      'csv:updated', 'watcher:changed', 'watcher:deleted', 'watcher:renamed',
      'notification:fired', 'widget:status',
    ]
    if (!ALLOWED.includes(channel)) return
    const sub = (_, ...args) => callback(...args)
    ipcRenderer.on(channel, sub)
    return () => ipcRenderer.removeListener(channel, sub)
  },

  removeListener: (channel, callback) => {
    ipcRenderer.removeListener(channel, callback)
  },
})
