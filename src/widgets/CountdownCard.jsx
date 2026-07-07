import React, { memo } from 'react'
import { useCountdown } from '../hooks/useCountdown'
import { getStatusBgColor, pad } from '../services/countdownService'

/**
 * Single countdown task card. Memoized to prevent re-render when other tasks update.
 */
const CountdownCard = memo(function CountdownCard({ task, accentColor, expireBehavior, isExpired, compactMode }) {
  const cd = useCountdown(task.deadlineDate)

  if (isExpired) {
    if (expireBehavior === 'hide') return null
    return (
      <div className="countdown-card status-expired">
        <div className="flex items-center gap-2">
          <div className="priority-dot" style={{ background: '#6b7280' }} />
          <p className="text-xs font-semibold text-white/40 flex-1 truncate">{task.taskName}</p>
          <span className="text-2xs text-white/20 uppercase tracking-wider">
            {expireBehavior === 'completed' ? 'Done' : 'Expired'}
          </span>
        </div>
        {task.priority && (
          <PriorityBadge priority={task.priority} />
        )}
      </div>
    )
  }

  if (!cd || !task.deadlineDate) {
    return (
      <div className="countdown-card" style={{ background: `${accentColor}08`, borderColor: `${accentColor}18` }}>
        <p className="text-xs font-semibold text-white/60 truncate">{task.taskName}</p>
        <p className="text-2xs text-white/25 mt-1">No deadline</p>
      </div>
    )
  }

  const color = getStatusBgColor(cd.status)
  const cardClass = `countdown-card status-${cd.status}`

  return (
    <div className={cardClass}>
      {/* Task name row */}
      <div className="flex items-center gap-2">
        <div
          className="priority-dot flex-shrink-0"
          style={{ background: color, boxShadow: `0 0 4px ${color}80` }}
        />
        <p className="text-xs font-semibold text-white/90 flex-1 truncate" title={task.taskName}>
          {task.taskName}
        </p>
        {task.owner && (
          <span className="text-2xs text-white/30 flex-shrink-0 truncate max-w-16" title={task.owner}>
            {task.owner}
          </span>
        )}
      </div>

      {/* Priority badge */}
      {task.priority && !compactMode && (
        <PriorityBadge priority={task.priority} />
      )}

      {/* Time units */}
      <div className="time-units mt-1.5">
        <TimeUnit value={pad(cd.days)}    label="days" color={accentColor} />
        <TimeUnit value={pad(cd.hours)}   label="hrs"  color={accentColor} />
        <TimeUnit value={pad(cd.minutes)} label="min"  color={accentColor} />
        <TimeUnit value={pad(cd.seconds)} label="sec"  color={accentColor} />
      </div>
    </div>
  )
})

function TimeUnit({ value, label, color }) {
  return (
    <div className="time-unit">
      <span className="time-value" style={{ color, textShadow: `0 0 10px ${color}35` }}>
        {value}
      </span>
      <span className="time-label">{label}</span>
    </div>
  )
}

function PriorityBadge({ priority }) {
  const p = priority?.toLowerCase()
  const colors = {
    high:   { bg: 'rgba(239,68,68,0.15)',  text: '#ef4444', label: 'HIGH' },
    medium: { bg: 'rgba(234,179,8,0.15)',  text: '#eab308', label: 'MED' },
    low:    { bg: 'rgba(34,197,94,0.15)',  text: '#22c55e', label: 'LOW' },
  }
  const c = colors[p] || { bg: 'rgba(255,255,255,0.06)', text: 'rgba(255,255,255,0.35)', label: priority }
  return (
    <span
      className="inline-block mt-1 text-2xs px-1.5 py-0.5 rounded font-semibold tracking-wider"
      style={{ background: c.bg, color: c.text }}
    >
      {c.label}
    </span>
  )
}

export default CountdownCard
