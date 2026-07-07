import React, { useState, useEffect, useCallback, useRef } from 'react'
import dayjs from 'dayjs'
import '../styles/widget.css'
import TaskList from './TaskList'
import WidgetHeader from './WidgetHeader'
import WidgetFrame from './WidgetFrame'
import { sortTasks } from '../services/countdownService'
import { csvService, soundService } from '../services/ipcService'

export default function WidgetWindow() {
  const [widget, setWidget]       = useState(null)
  const [tasks, setTasks]         = useState([])
  const [loading, setLoading]     = useState(true)
  const [missing, setMissing]     = useState(false)
  const [search, setSearch]       = useState('')
  const [compactMode, setCompact] = useState(false)

  // Get widgetId from URL query string
  const widgetId = new URLSearchParams(window.location.search).get('widgetId')

  // ─── Load widget config ───────────────────────────────────────────────────
  useEffect(() => {
    if (!widgetId) return
    async function init() {
      try {
        const w = await window.widgetAPI.widget.getById(widgetId)
        if (!w) return
        setWidget(w)
        setCompact(w.compactMode)
        await loadCSV(w)

        // Start watching CSV
        await window.widgetAPI.csv.watchStart(widgetId, w.csvPath)
      } catch (err) {
        console.error('Widget init error:', err)
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [widgetId])

  // ─── Load / reload CSV ────────────────────────────────────────────────────
  const loadCSV = useCallback(async (w) => {
    if (!w) return
    try {
      const result = await window.widgetAPI.csv.parse(w.csvPath, {
        columnMapping: w.columnMapping,
        dateFormat: w.dateFormat,
      })
      if (result.error === 'FILE_NOT_FOUND') {
        setMissing(true)
        return
      }
      setMissing(false)
      const sorted = sortTasks(result.rows)
      setTasks(sorted)
    } catch (err) {
      console.error('CSV load error:', err)
      setMissing(true)
    }
  }, [])

  // ─── Listen for CSV reload signal ────────────────────────────────────────
  useEffect(() => {
    if (!widget) return
    const unsub = window.widgetAPI.on('csv:reload', () => {
      loadCSV(widget)
    })
    const unsubMissing = window.widgetAPI.on('csv:missing', () => {
      setMissing(true)
    })
    return () => { unsub?.(); unsubMissing?.() }
  }, [widget, loadCSV])

  // ─── Listen for widget config updates ────────────────────────────────────
  useEffect(() => {
    if (!widgetId) return
    const unsub = window.widgetAPI.on('widget:config-updated', (updatedWidget) => {
      setWidget(updatedWidget)
      setCompact(updatedWidget.compactMode)
    })
    return () => unsub?.()
  }, [widgetId])

  // ─── Filtered tasks ───────────────────────────────────────────────────────
  const [activeAlarms, setActiveAlarms] = useState([])
  const [volume, setVolume] = useState(0.7)

  // Load volume configuration
  useEffect(() => {
    window.widgetAPI.settings.get('volume').then((v) => {
      if (v) setVolume(parseFloat(v))
    }).catch(console.error)
  }, [])




  const handleStopAlarm = useCallback((alarmId) => {
    soundService.stop()
    setActiveAlarms((prev) => {
      const remaining = prev.filter((a) => a.id !== alarmId)
      if (remaining.length === 0 && widget) {
        window.widgetAPI.widget.setAlwaysOnTop(widget.id, widget.alwaysOnTop)
      }
      return remaining
    })
  }, [widget])

  // ─── Listen for notification alarms ──────────────────────────────────────
  useEffect(() => {
    if (!widget) return
    const unsub = window.widgetAPI.on('notification:fired', (data) => {
      if (data.widgetId === widget.id) {
        const soundId = data.soundId || widget.soundId || 'bell'
        const alarmInstanceId = `${data.taskName}-${Date.now()}`

        setActiveAlarms((prev) => {
          if (prev.some((a) => a.taskName === data.taskName)) return prev
          
          let alarmMsg = 'Due now!'
          const offset = data.offsetMinutes !== undefined ? data.offsetMinutes : 0
          if (offset > 0) {
            if (offset >= 1440) {
              alarmMsg = `Due in ${Math.round(offset / 1440)} day(s)`
            } else if (offset >= 60) {
              alarmMsg = `Due in ${Math.round(offset / 60)} hour(s)`
            } else {
              alarmMsg = `Due in ${offset} minute(s)`
            }
          }

          return [...prev, {
            id: alarmInstanceId,
            taskName: data.taskName,
            soundId,
            message: alarmMsg
          }]
        })

        soundService.play(soundId, volume, true).catch(console.error)

        // Auto-close and stop sound after 1 minute (60 seconds)
        setTimeout(() => {
          handleStopAlarm(alarmInstanceId)
        }, 60000)
      }
    })
    return () => unsub?.()
  }, [widget, volume, handleStopAlarm])

  // ─── Filtered tasks ───────────────────────────────────────────────────────
  const filteredTasks = search
    ? tasks.filter((t) => t.taskName?.toLowerCase().includes(search.toLowerCase()))
    : tasks

  // ─── Apply opacity ────────────────────────────────────────────────────────
  useEffect(() => {
    if (widget?.opacity) {
      document.body.style.opacity = widget.opacity
    }
  }, [widget?.opacity])

  // ─── Temporary Click-Through Bypass via Modifier Keys ──────────────────────
  useEffect(() => {
    if (!widget || !widget.clickThrough) return

    const handleKeyDown = (e) => {
      if (e.key === 'Control' || e.key === 'Shift') {
        window.widgetAPI.widget.setClickThrough(widget.id, false)
      }
    }

    const handleKeyUp = (e) => {
      if (e.key === 'Control' || e.key === 'Shift') {
        window.widgetAPI.widget.setClickThrough(widget.id, true)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [widget])

  const handleUpdateWidget = async (updates) => {
    setWidget((prev) => {
      const updated = { ...prev, ...updates }
      // Persist to database
      window.widgetAPI.widget.update(widget.id, updates).catch(console.error)
      return updated
    })
  }

  if (loading) {
    return (
      <div className="widget-root">
        <div className="widget-shell flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-white/10 border-t-white/50 rounded-full animate-spin" />
        </div>
      </div>
    )
  }

  if (!widget) {
    return (
      <div className="widget-root">
        <div className="widget-shell widget-missing">
          <p className="text-sm text-white/50">Widget not found</p>
        </div>
      </div>
    )
  }

  return (
    <div className="widget-root">
      {/* Active Alarm Toast Overlay Stack */}
      {activeAlarms.length > 0 && (
        <div className="absolute top-12 left-3 right-3 z-50 flex flex-col gap-2 max-h-[70%] overflow-y-auto pr-1 select-none">
          {activeAlarms.map((alarm) => {
            const liveTask = tasks.find(
              (t) => t.taskName.trim().toLowerCase() === alarm.taskName.trim().toLowerCase()
            )
            const liveDeadline = liveTask ? liveTask.deadlineDate : alarm.deadline

            return (
              <div
                key={alarm.id}
                className="glass border border-red-500/40 bg-red-950/90 rounded-2xl p-3 shadow-glow-sm flex items-center justify-between gap-3 animate-in slide-in-from-top-4 duration-200"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <span className="text-lg flex-shrink-0 animate-bounce">🚨</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-white truncate">{alarm.taskName}</p>
                    <AlarmMessage deadline={liveDeadline} offsetMinutes={alarm.offsetMinutes} />
                  </div>
                </div>
                <button
                  onClick={() => handleStopAlarm(alarm.id)}
                  className="px-3 py-1.5 bg-red-500 hover:bg-red-400 text-white rounded-xl text-2xs font-extrabold shadow-sm active:scale-95 transition-all uppercase tracking-wider flex-shrink-0"
                >
                  Stop
                </button>
              </div>
            )
          })}
        </div>
      )}

      <WidgetFrame
        widget={widget}
        onUpdateWidget={handleUpdateWidget}
        compactMode={compactMode}
        onToggleCompact={() => {
          const next = !compactMode
          setCompact(next)
          handleUpdateWidget({ compactMode: next })
        }}
      >
        <div
          className={`widget-shell theme-${widget.theme || 'glass'} ${compactMode ? 'widget-compact' : ''}`}
          style={{ borderColor: `${widget.accentColor}25` }}
        >
          <WidgetHeader
            widget={widget}
            taskCount={filteredTasks.length}
            missing={missing}
            compactMode={compactMode}
            onToggleCompact={() => {
              const next = !compactMode
              setCompact(next)
              handleUpdateWidget({ compactMode: next })
            }}
            onToggleAlwaysOnTop={() => {
              const next = !widget.alwaysOnTop
              handleUpdateWidget({ alwaysOnTop: next })
              window.widgetAPI.widget.setAlwaysOnTop(widget.id, next)
            }}
            search={search}
            onSearch={setSearch}
            accentColor={widget.accentColor}
          />

          {missing ? (
            <MissingFile widget={widget} onReconnect={() => loadCSV(widget)} />
          ) : (
            <div className="widget-content">
              <TaskList
                tasks={filteredTasks}
                maxItems={widget.maxVisibleItems || 10}
                accentColor={widget.accentColor}
                expireBehavior={widget.expireBehavior}
                compactMode={compactMode}
              />
            </div>
          )}
        </div>
      </WidgetFrame>
    </div>
  )
}

function MissingFile({ widget, onReconnect }) {
  return (
    <div className="widget-missing">
      <div className="text-3xl opacity-50">📄</div>
      <div className="space-y-1 text-center">
        <p className="text-sm font-semibold text-white/70">CSV file not found</p>
        <p className="text-xs text-white/30 max-w-48 leading-relaxed">
          {widget.csvPath.split(/[/\\]/).pop()} is missing or moved.
        </p>
      </div>
      <button
        onClick={onReconnect}
        className="mt-2 px-4 py-2 rounded-xl bg-white/8 hover:bg-white/12 text-xs text-white/60 hover:text-white/80 transition-all"
      >
        Retry Connection
      </button>
    </div>
  )
}

function AlarmMessage({ deadline, offsetMinutes }) {
  const [timeLeft, setTimeLeft] = useState('')

  useEffect(() => {
    if (!deadline) {
      setTimeLeft(offsetMinutes > 0 ? `${offsetMinutes}:00` : '0:00')
      return
    }

    const update = () => {
      const now = dayjs()
      const target = dayjs(deadline)
      const diffMs = target.diff(now)

      if (diffMs <= 0) {
        setTimeLeft('0:00')
        return
      }

      const totalSeconds = Math.floor(diffMs / 1000)
      const sec = totalSeconds % 60
      const totalMinutes = Math.floor(totalSeconds / 60)
      const min = totalMinutes % 60
      const hrs = Math.floor(totalMinutes / 60)

      const paddedSec = sec.toString().padStart(2, '0')

      if (hrs > 0) {
        const paddedMin = min.toString().padStart(2, '0')
        setTimeLeft(`Due in ${hrs}:${paddedMin}:${paddedSec}`)
      } else {
        setTimeLeft(`Due in ${min}:${paddedSec}`)
      }
    }

    update()
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  }, [deadline, offsetMinutes])

  return <p className="text-xs font-bold text-white mt-1 font-mono tracking-wider">{timeLeft}</p>
}
