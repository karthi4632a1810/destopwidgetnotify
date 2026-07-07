const chokidar = require('chokidar')
const { EventEmitter } = require('events')
const logger = require('../utils/logger')

/**
 * FileWatcher manages Chokidar watchers for all active widget CSV files.
 * Emits: csv:changed, csv:deleted, csv:renamed
 */
class FileWatcher extends EventEmitter {
  constructor() {
    super()
    // widgetId -> { watcher, csvPath }
    this._watchers = new Map()
  }

  /**
   * Start watching a CSV file for a widget.
   */
  watch(widgetId, csvPath) {
    if (this._watchers.has(widgetId)) {
      this.unwatch(widgetId)
    }

    logger.info('watcher', `Starting watch: widget=${widgetId} path=${csvPath}`)

    const watcher = chokidar.watch(csvPath, {
      persistent: true,
      ignoreInitial: true,
      awaitWriteFinish: {
        stabilityThreshold: 300,
        pollInterval: 100,
      },
    })

    watcher.on('change', (filePath) => {
      logger.info('watcher', `CSV changed: ${filePath}`)
      this.emit('csv:changed', { widgetId, csvPath: filePath })
    })

    watcher.on('unlink', (filePath) => {
      logger.warn('watcher', `CSV deleted: ${filePath}`)
      this.emit('csv:deleted', { widgetId, csvPath: filePath })
    })

    watcher.on('rename', (filePath) => {
      logger.warn('watcher', `CSV renamed: ${filePath}`)
      this.emit('csv:renamed', { widgetId, newPath: filePath })
    })

    watcher.on('error', (err) => {
      logger.error('watcher', `Watcher error for widget ${widgetId}`, { error: err.message })
    })

    this._watchers.set(widgetId, { watcher, csvPath })
  }

  /**
   * Stop watching for a specific widget.
   */
  unwatch(widgetId) {
    const entry = this._watchers.get(widgetId)
    if (entry) {
      entry.watcher.close()
      this._watchers.delete(widgetId)
      logger.info('watcher', `Stopped watch for widget: ${widgetId}`)
    }
  }

  /**
   * Close all watchers (on app quit).
   */
  closeAll() {
    for (const [widgetId, entry] of this._watchers) {
      entry.watcher.close()
      logger.info('watcher', `Closed watcher for widget: ${widgetId}`)
    }
    this._watchers.clear()
  }

  /**
   * Get list of currently watched widgets.
   */
  getWatched() {
    return Array.from(this._watchers.entries()).map(([widgetId, { csvPath }]) => ({
      widgetId,
      csvPath,
    }))
  }

  isWatching(widgetId) {
    return this._watchers.has(widgetId)
  }
}

module.exports = { FileWatcher }
