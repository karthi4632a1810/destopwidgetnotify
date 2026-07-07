const { Notification } = require('electron')
const dayjs = require('dayjs')
const { getAllWidgets } = require('../database/widgetRepository')
const { getRulesByWidget, hasNotificationFired, logNotification } = require('../database/notificationRepository')
const { parseCSV } = require('./csvParser')
const logger = require('../utils/logger')

// Check interval: every 30 seconds
const CHECK_INTERVAL_MS = 30_000

class NotificationService {
  constructor(broadcastToMain) {
    this._broadcastToMain = broadcastToMain
    this._intervalId = null
  }

  startScheduler() {
    if (this._intervalId) return
    this._intervalId = setInterval(() => this._check(), CHECK_INTERVAL_MS)
    logger.info('notification', 'Notification scheduler started')
  }

  stopScheduler() {
    if (this._intervalId) {
      clearInterval(this._intervalId)
      this._intervalId = null
    }
    logger.info('notification', 'Notification scheduler stopped')
  }

  async _check() {
    try {
      const widgets = getAllWidgets()
      const now = dayjs()

      for (const widget of widgets) {
        if (!widget.isActive) continue

        const rules = getRulesByWidget(widget.id).filter((r) => r.enabled)
        if (rules.length === 0) continue

        const { rows } = parseCSV(widget.csvPath, {
          columnMapping: widget.columnMapping,
          dateFormat: widget.dateFormat,
        })

        for (const row of rows) {
          if (!row.deadlineDate) continue

          const deadline = dayjs(row.deadlineDate)
          if (deadline.isBefore(now)) continue // Past deadlines — skip

          const minutesUntil = deadline.diff(now, 'minute')

          for (const rule of rules) {
            // Fire if we're within the window: offsetMinutes ± CHECK_INTERVAL (1 min buffer)
            const inWindow = minutesUntil <= rule.offset_minutes && minutesUntil > (rule.offset_minutes - CHECK_INTERVAL_MS / 60_000 - 1)

            if (!inWindow) continue

            // Deduplication check
            if (hasNotificationFired(widget.id, row.taskName, row.deadlineDate, rule.offset_minutes)) continue

            // Fire notification
            this._fire(widget, row, rule)
            logNotification(widget.id, row.taskName, row.deadlineDate, rule.offset_minutes)
          }
        }
      }
    } catch (err) {
      logger.error('notification', 'Scheduler check error', { error: err.message })
    }
  }

  _fire(widget, task, rule) {
    const label = this._formatOffset(rule.offset_minutes)
    const title = `⏰ ${widget.name}`
    const body = rule.offset_minutes === 0
      ? `"${task.taskName}" is due now!`
      : `"${task.taskName}" is due in ${label}`

    try {
      const notification = new Notification({
        title,
        body,
        urgency: rule.offset_minutes <= 30 ? 'critical' : 'normal',
        timeoutType: 'default',
      })
      notification.show()

      logger.info('notification', `Fired: ${title} — ${body}`)
      this._broadcastToMain('notification:fired', {
        widgetId: widget.id,
        widgetName: widget.name,
        soundId: widget.soundId,
        taskName: task.taskName,
        deadline: task.deadlineDate,
        offsetMinutes: rule.offset_minutes,
        firedAt: new Date().toISOString(),
      })
    } catch (err) {
      logger.error('notification', 'Failed to show notification', { error: err.message })
    }
  }

  _formatOffset(minutes) {
    if (minutes === 0) return 'now'
    if (minutes >= 10080) return `${Math.floor(minutes / 10080)} week(s)`
    if (minutes >= 1440)  return `${Math.floor(minutes / 1440)} day(s)`
    if (minutes >= 60)    return `${Math.floor(minutes / 60)} hour(s)`
    return `${minutes} minute(s)`
  }
}

module.exports = { NotificationService }
