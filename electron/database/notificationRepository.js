const { v4: uuidv4 } = require('uuid')
const { getDb } = require('./db')

let stmts = null

function getStmts() {
  if (stmts) return stmts
  const db = getDb()
  stmts = {
    getRulesByWidget: db.prepare('SELECT * FROM notification_rules WHERE widget_id = ?'),
    deleteRulesByWidget: db.prepare('DELETE FROM notification_rules WHERE widget_id = ?'),
    insertRule: db.prepare(
      'INSERT INTO notification_rules (id, widget_id, offset_minutes, enabled) VALUES (?, ?, ?, ?)'
    ),
    // Check if notification already fired
    hasLogEntry: db.prepare(`
      SELECT 1 FROM notification_log
      WHERE widget_id = ? AND task_name = ? AND deadline = ? AND offset_minutes = ?
      LIMIT 1
    `),
    insertLog: db.prepare(`
      INSERT INTO notification_log (id, widget_id, task_name, deadline, offset_minutes, fired_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `),
    getAllLog: db.prepare('SELECT * FROM notification_log ORDER BY fired_at DESC LIMIT 500'),
    clearLog: db.prepare('DELETE FROM notification_log'),
  }
  return stmts
}

function getRulesByWidget(widgetId) {
  return getStmts().getRulesByWidget.all(widgetId)
}

function setRulesByWidget(widgetId, rules) {
  const db = getDb()
  const setRules = db.transaction(() => {
    getStmts().deleteRulesByWidget.run(widgetId)
    for (const rule of rules) {
      getStmts().insertRule.run(uuidv4(), widgetId, rule.offsetMinutes, rule.enabled ? 1 : 0)
    }
  })
  setRules()
}

function hasNotificationFired(widgetId, taskName, deadline, offsetMinutes) {
  return !!getStmts().hasLogEntry.get(widgetId, taskName, deadline, offsetMinutes)
}

function logNotification(widgetId, taskName, deadline, offsetMinutes) {
  getStmts().insertLog.run(
    uuidv4(), widgetId, taskName, deadline, offsetMinutes, new Date().toISOString()
  )
}

function getAllNotificationLog() {
  return getStmts().getAllLog.all()
}

function clearNotificationLog() {
  getStmts().clearLog.run()
}

module.exports = {
  getRulesByWidget,
  setRulesByWidget,
  hasNotificationFired,
  logNotification,
  getAllNotificationLog,
  clearNotificationLog,
}
