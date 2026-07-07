import React, { useEffect, useState } from 'react'
import Button from '../../components/ui/Button'
import { calculateCountdown, getStatusBgColor, pad } from '../../services/countdownService'
import dayjs from 'dayjs'

export default function Step6Preview({ config, updateConfig, csv, onNext, onBack }) {
  const [parsedTasks, setParsedTasks] = useState([])
  const [loading, setLoading]         = useState(false)
  const [error, setError]             = useState(null)

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const result = await window.electronAPI.csv.parse(config.csvPath, {
          columnMapping: config.columnMapping,
          dateFormat: config.dateFormat,
        })
        if (result.error) {
          setError(result.error)
        } else {
          setParsedTasks(result.rows.slice(0, 8))
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [config.csvPath, config.columnMapping, config.dateFormat])

  return (
    <div className="max-w-lg space-y-5 animate-fade-in">
      <div>
        <h2 className="text-lg font-semibold text-text-primary">Preview Widget</h2>
        <p className="text-sm text-text-muted mt-1">This is how your widget will look on the desktop</p>
      </div>

      {/* Widget preview card */}
      <div
        className="rounded-2xl overflow-hidden border"
        style={{
          background: 'rgba(10,10,20,0.92)',
          borderColor: 'rgba(255,255,255,0.12)',
          boxShadow: '0 24px 64px rgba(0,0,0,0.6)',
          width: 300,
        }}
      >
        {/* Widget header */}
        <div
          className="flex items-center gap-2 px-3 py-2.5 border-b"
          style={{ borderColor: 'rgba(255,255,255,0.06)' }}
        >
          <div
            className="w-2 h-2 rounded-full"
            style={{ background: config.accentColor, boxShadow: `0 0 6px ${config.accentColor}` }}
          />
          <span className="text-sm font-semibold text-white flex-1 truncate">{config.name || 'My Widget'}</span>
          <span className="text-xs text-white/30">{parsedTasks.length} tasks</span>
        </div>

        {/* Tasks */}
        <div className="p-2 space-y-1.5">
          {loading ? (
            <div className="flex items-center justify-center h-20">
              <div className="w-5 h-5 border-2 border-white/10 border-t-white/50 rounded-full animate-spin" />
            </div>
          ) : error ? (
            <p className="text-xs text-red-400 p-3">{error}</p>
          ) : parsedTasks.length === 0 ? (
            <p className="text-xs text-white/30 p-3 text-center">No valid tasks found</p>
          ) : (
            parsedTasks.map((task, i) => {
              const cd = task.deadlineDate ? calculateCountdown(task.deadlineDate) : null
              const color = cd ? getStatusBgColor(cd.status) : '#6b7280'
              return (
                <PreviewCard key={i} task={task} cd={cd} color={color} accentColor={config.accentColor} />
              )
            })
          )}
        </div>
      </div>

      <p className="text-xs text-text-muted">
        Showing up to 8 tasks. All {parsedTasks.length} tasks will be visible in the live widget.
      </p>

      <div className="flex items-center gap-3 pt-2">
        <Button variant="secondary" onClick={onBack}>Back</Button>
        <Button onClick={onNext} disabled={loading || !!error}>
          Looks Good →
        </Button>
      </div>
    </div>
  )
}

function PreviewCard({ task, cd, color, accentColor }) {
  return (
    <div
      className="rounded-lg p-2.5"
      style={{
        background: `${color}12`,
        border: `1px solid ${color}25`,
      }}
    >
      <div className="flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: color }} />
        <p className="text-xs font-semibold text-white/90 flex-1 truncate">{task.taskName}</p>
      </div>
      {cd && !cd.isExpired ? (
        <div className="grid grid-cols-4 gap-1 mt-2">
          {[
            { v: pad(cd.days),    l: 'd' },
            { v: pad(cd.hours),   l: 'h' },
            { v: pad(cd.minutes), l: 'm' },
            { v: pad(cd.seconds), l: 's' },
          ].map(({ v, l }) => (
            <div key={l} className="flex flex-col items-center">
              <span
                className="text-sm font-bold font-mono"
                style={{ color, fontVariantNumeric: 'tabular-nums' }}
              >
                {v}
              </span>
              <span className="text-2xs text-white/25 uppercase">{l}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-white/30 mt-1">Expired</p>
      )}
    </div>
  )
}
