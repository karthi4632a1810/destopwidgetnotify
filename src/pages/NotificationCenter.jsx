import React, { useEffect, useState } from 'react'
import { useApp } from '../contexts/AppContext'
import Button from '../components/ui/Button'
import { formatDateTime } from '../utils/dateUtils'

export default function NotificationCenter() {
  const { notifications } = useApp()
  const [log, setLog] = useState([])

  useEffect(() => {
    window.electronAPI.notifications.getLog().then(setLog)
  }, [])

  const clearLog = async () => {
    await window.electronAPI.notifications.clearLog()
    setLog([])
  }

  const allItems = [
    ...notifications.map((n) => ({ ...n, source: 'live' })),
    ...log.map((l) => ({
      widgetName: 'Widget', taskName: l.task_name, firedAt: l.fired_at,
      offsetMinutes: l.offset_minutes, source: 'db'
    })),
  ].sort((a, b) => new Date(b.firedAt) - new Date(a.firedAt))

  return (
    <div className="p-6 space-y-5 page-enter">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">Notification Center</h1>
          <p className="text-sm text-text-muted mt-1">{allItems.length} notifications</p>
        </div>
        {allItems.length > 0 && (
          <Button variant="ghost" onClick={clearLog}>Clear All</Button>
        )}
      </div>

      {allItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="text-4xl mb-4">🔔</div>
          <p className="text-text-secondary font-medium">No notifications yet</p>
          <p className="text-sm text-text-muted mt-1">Notifications will appear here when deadlines approach</p>
        </div>
      ) : (
        <div className="space-y-2">
          {allItems.map((item, i) => (
            <div key={i} className="glass-sm rounded-xl px-5 py-4 flex items-start gap-4">
              <div className="w-9 h-9 rounded-xl bg-brand-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-lg">⏰</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-text-primary truncate">
                  {item.taskName}
                </p>
                <p className="text-xs text-text-muted mt-0.5">{item.widgetName}</p>
                <p className="text-xs text-brand-400 mt-1">
                  Fired {formatDateTime(item.firedAt)} · {formatOffset(item.offsetMinutes)} before deadline
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function formatOffset(min) {
  if (min >= 10080) return `${Math.floor(min/10080)}w`
  if (min >= 1440)  return `${Math.floor(min/1440)}d`
  if (min >= 60)    return `${Math.floor(min/60)}h`
  return `${min}m`
}
