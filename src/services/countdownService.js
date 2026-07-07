import dayjs from 'dayjs'

/**
 * Pure countdown calculation functions — no side effects, fully testable.
 */

// Status thresholds in minutes
const THRESHOLDS = {
  BLINK:   30,       // < 30 min
  URGENT:  720,      // < 12 hours
  DANGER:  1440,     // < 24 hours
  WARN:    10080,    // < 7 days (1 week)
  // > 10080 = SAFE
}

/**
 * Calculate countdown from now to a deadline ISO string.
 * @param {string} deadlineIso - ISO 8601 deadline
 * @returns {{ days, hours, minutes, seconds, totalSeconds, status, isExpired }}
 */
export function calculateCountdown(deadlineIso) {
  const now = dayjs()
  const deadline = dayjs(deadlineIso)
  const diffMs = deadline.diff(now)

  if (diffMs <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, totalSeconds: 0, status: 'expired', isExpired: true }
  }

  const totalSeconds = Math.floor(diffMs / 1000)
  const days    = Math.floor(totalSeconds / 86400)
  const hours   = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  const totalMinutes = Math.floor(totalSeconds / 60)
  const status = getStatus(totalMinutes)

  return { days, hours, minutes, seconds, totalSeconds, status, isExpired: false }
}

/**
 * Get status string based on minutes remaining.
 */
export function getStatus(totalMinutes) {
  if (totalMinutes < THRESHOLDS.BLINK)  return 'blink'
  if (totalMinutes < THRESHOLDS.URGENT) return 'urgent'
  if (totalMinutes < THRESHOLDS.DANGER) return 'danger'
  if (totalMinutes < THRESHOLDS.WARN)   return 'warn'
  return 'safe'
}

/**
 * Get Tailwind color class for a status.
 */
export function getStatusColor(status) {
  const map = {
    safe:    'text-green-400',
    warn:    'text-yellow-400',
    danger:  'text-orange-400',
    urgent:  'text-red-400',
    blink:   'text-red-400',
    expired: 'text-gray-500',
  }
  return map[status] || 'text-gray-400'
}

export function getStatusBgColor(status) {
  const map = {
    safe:    '#22c55e',
    warn:    '#eab308',
    danger:  '#f97316',
    urgent:  '#ef4444',
    blink:   '#ef4444',
    expired: '#6b7280',
  }
  return map[status] || '#6b7280'
}

/**
 * Sort tasks: active first (nearest deadline), expired last.
 */
export function sortTasks(tasks) {
  return [...tasks].sort((a, b) => {
    const aExpired = !a.deadlineDate || dayjs(a.deadlineDate).isBefore(dayjs())
    const bExpired = !b.deadlineDate || dayjs(b.deadlineDate).isBefore(dayjs())

    if (aExpired && !bExpired) return 1
    if (!aExpired && bExpired) return -1
    if (aExpired && bExpired) return 0

    return dayjs(a.deadlineDate).diff(dayjs(b.deadlineDate))
  })
}

/**
 * Format a duration for display (e.g. "2d 4h 30m").
 */
export function formatDuration({ days, hours, minutes, seconds }) {
  if (days > 0)    return `${days}d ${hours}h ${minutes}m`
  if (hours > 0)   return `${hours}h ${minutes}m ${seconds}s`
  if (minutes > 0) return `${minutes}m ${seconds}s`
  return `${seconds}s`
}

/**
 * Pad number to 2 digits.
 */
export function pad(n) {
  return String(n).padStart(2, '0')
}
