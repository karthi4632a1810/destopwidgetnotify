/**
 * Typed IPC service — wraps window.electronAPI for use in React components.
 * All methods return Promises and handle errors gracefully.
 */

const api = window.electronAPI || window.widgetAPI

// ─── Widgets ─────────────────────────────────────────────────────────────────

export const widgetService = {
  getAll:    ()          => api.widgets.getAll(),
  getById:   (id)        => api.widgets.getById(id),
  create:    (data)      => api.widgets.create(data),
  update:    (id, data)  => api.widgets.update(id, data),
  delete:    (id)        => api.widgets.delete(id),
  open:      (widget)    => api.widgets.open(widget),
  close:     (id)        => api.widgets.close(id),
  setClickThrough: (id, en) => api.widgets.setClickThrough(id, en),
  setAlwaysOnTop:  (id, en) => api.widgets.setAlwaysOnTop(id, en),
  setOpacity:      (id, op) => api.widgets.setOpacity(id, op),
}

// ─── CSV ─────────────────────────────────────────────────────────────────────

export const csvService = {
  parse:           (path, opts) => api.csv.parse(path, opts),
  preview:         (path)       => api.csv.preview(path),
  detectColumns:   (path)       => api.csv.detectColumns(path),
  detectDateFormat:(samples)    => api.csv.detectDateFormat(samples),
  watchStart:      (id, path)   => api.csv.watchStart(id, path),
  watchStop:       (id)         => api.csv.watchStop(id),
  reconnect:       (id, path)   => api.csv.reconnect(id, path),
}

// ─── Settings ─────────────────────────────────────────────────────────────────

export const settingsService = {
  get:    (key)        => api.settings.get(key),
  set:    (key, value) => api.settings.set(key, value),
  getAll: ()           => api.settings.getAll(),
}

// ─── Notifications ────────────────────────────────────────────────────────────

export const notificationService = {
  getAll:   ()               => api.notifications.getAll(),
  getRules: (widgetId)       => api.notifications.getRules(widgetId),
  setRules: (widgetId, rules)=> api.notifications.setRules(widgetId, rules),
  clearLog: ()               => api.notifications.clearLog(),
  getLog:   ()               => api.notifications.getLog(),
}

// ─── Logs ─────────────────────────────────────────────────────────────────────

export const logService = {
  getAll: (filters) => api.logs.getAll(filters),
  clear:  ()        => api.logs.clear(),
}

// ─── Sound ────────────────────────────────────────────────────────────────────

let _audioEl = null
let _synthInterval = null
let _currentPlayToken = 0

export const soundService = {
  getList: ()                    => api.sound.getList(),
  upload:  (filePath)            => api.sound.upload(filePath),

  play: async (soundId, volume = 0.7, loop = false) => {
    // Sounds are played via HTML5 Audio in the renderer process
    soundService.stop()
    const token = ++_currentPlayToken

    try {
      const dataUrl = await api.sound.getAudioDataUrl(soundId)
      if (token !== _currentPlayToken) return

      if (dataUrl) {
        _audioEl = new Audio(dataUrl)
        _audioEl.volume = volume
        _audioEl.loop = loop
        await _audioEl.play()
        return
      }
    } catch (err) {
      console.warn('HTML5 Audio playback failed, falling back to synthesis:', err)
    }

    if (token !== _currentPlayToken) return

    if (loop) {
      soundService._playTone(soundId, volume)
      _synthInterval = setInterval(() => {
        if (token === _currentPlayToken) {
          soundService._playTone(soundId, volume)
        }
      }, 2500)
    } else {
      soundService._playTone(soundId, volume)
    }
  },

  _playTone: (soundId, volume) => {
    try {
      const ctx = new AudioContext()
      const config = {
        bell:    { freq: 880, type: 'sine',     duration: 1.5, decay: 1.2 },
        alarm:   { freq: 440, type: 'sawtooth', duration: 0.8, decay: 0.6 },
        digital: { freq: 1200, type: 'square',  duration: 0.3, decay: 0.2 },
        piano:   { freq: 523, type: 'sine',     duration: 2.0, decay: 1.8 },
        success: { freq: [523, 659, 784], type: 'sine', duration: 1.0, decay: 0.8 },
        warning: { freq: [440, 330], type: 'triangle', duration: 0.8, decay: 0.6 },
      }
      const c = config[soundId] || config.bell
      const freqs = Array.isArray(c.freq) ? c.freq : [c.freq]

      freqs.forEach((freq, i) => {
        const osc  = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.type = c.type
        osc.frequency.value = freq
        gain.gain.setValueAtTime(volume * 0.4, ctx.currentTime + i * 0.15)
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.15 + c.decay)
        osc.start(ctx.currentTime + i * 0.15)
        osc.stop(ctx.currentTime + i * 0.15 + c.duration)
      })
    } catch (err) {
      console.warn('Sound play error:', err)
    }
  },

  stop: () => {
    _currentPlayToken++ // Invalidate any pending play promises
    if (_audioEl) {
      _audioEl.pause()
      _audioEl = null
    }
    if (_synthInterval) {
      clearInterval(_synthInterval)
      _synthInterval = null
    }
  },
}

// ─── Dialog ───────────────────────────────────────────────────────────────────

export const dialogService = {
  openCSVFile: () => api.dialog.openFile({
    title: 'Select CSV File',
    filters: [
      { name: 'CSV Files', extensions: ['csv', 'tsv'] },
      { name: 'All Files', extensions: ['*'] },
    ],
    properties: ['openFile'],
  }),
}

// ─── Event Subscriptions ──────────────────────────────────────────────────────

export const eventService = {
  on:             (ch, cb) => api.on(ch, cb),
  removeListener: (ch, cb) => api.removeListener(ch, cb),
}
