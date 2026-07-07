import React from 'react'
import Button from '../../components/ui/Button'
import Toggle from '../../components/ui/Toggle'
import Spinner from '../../components/ui/Spinner'

const NOTIFICATION_OFFSETS = [
  { minutes: 10080, label: '7 Days before' },
  { minutes: 4320,  label: '3 Days before' },
  { minutes: 1440,  label: '1 Day before' },
  { minutes: 720,   label: '12 Hours before' },
  { minutes: 360,   label: '6 Hours before' },
  { minutes: 180,   label: '3 Hours before' },
  { minutes: 60,    label: '1 Hour before' },
  { minutes: 30,    label: '30 Minutes before' },
  { minutes: 10,    label: '10 Minutes before' },
  { minutes: 5,     label: '5 Minutes before' },
  { minutes: 1,     label: '1 Minute before' },
]

export default function Step7Confirm({ config, updateConfig, creating, error, onConfirm, onBack }) {
  const toggleRule = (minutes) => {
    const existing = config.notificationRules.find((r) => r.offsetMinutes === minutes)
    const updated = existing
      ? config.notificationRules.map((r) =>
          r.offsetMinutes === minutes ? { ...r, enabled: !r.enabled } : r
        )
      : [...config.notificationRules, { offsetMinutes: minutes, enabled: true }]
    
    updateConfig({ notificationRules: updated })
  }

  const summary = [
    { label: 'Widget Name',   value: config.name },
    { label: 'CSV File',      value: config.csvPath.split(/[/\\]/).pop() },
    { label: 'Task Column',   value: config.columnMapping.taskName || '—' },
    { label: 'Deadline Col.', value: config.columnMapping.deadline || '—' },
    { label: 'Date Format',   value: config.dateFormat },
    { label: 'Accent Color',  value: config.accentColor },
  ]

  return (
    <div className="max-w-xl space-y-6 animate-fade-in">
      <div>
        <h2 className="text-lg font-semibold text-text-primary">Ready to Create!</h2>
        <p className="text-sm text-text-muted mt-1">Review your settings and click Create Widget to launch</p>
      </div>

      {/* Summary */}
      <div className="glass-sm rounded-2xl overflow-hidden">
        {summary.map((row, i) => (
          <div
            key={row.label}
            className={`flex items-center gap-4 px-4 py-3 ${i < summary.length - 1 ? 'border-b border-white/5' : ''}`}
          >
            <span className="text-xs text-text-muted w-28 flex-shrink-0">{row.label}</span>
            <span className="text-sm font-medium text-text-primary truncate flex-1">
              {row.label === 'Accent Color' ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full inline-block" style={{ background: row.value }} />
                  {row.value}
                </span>
              ) : row.value}
            </span>
          </div>
        ))}
      </div>

      {/* Notification reminders */}
      <div className="space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">Reminder Notifications</h3>
          <p className="text-xs text-text-muted mt-0.5">Enable notifications before each deadline</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {NOTIFICATION_OFFSETS.map(({ minutes, label }) => {
            const rule  = config.notificationRules.find((r) => r.offsetMinutes === minutes)
            const enabled = rule?.enabled ?? false
            return (
              <label
                key={minutes}
                className={`
                  flex items-center gap-3 p-2.5 rounded-xl cursor-pointer border transition-all text-xs
                  ${enabled ? 'border-brand-500/30 bg-brand-500/8' : 'border-white/6 bg-white/3 hover:bg-white/5'}
                `}
              >
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={() => toggleRule(minutes)}
                  className="sr-only"
                />
                <div className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                  enabled ? 'border-brand-500 bg-brand-500' : 'border-white/20'
                }`}>
                  {enabled && (
                    <svg viewBox="0 0 10 8" className="w-2.5 h-2" fill="white">
                      <path d="M1 4l3 3 5-6" stroke="white" strokeWidth={1.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                <span className={enabled ? 'text-text-primary' : 'text-text-muted'}>{label}</span>
              </label>
            )
          })}
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
          {error}
        </div>
      )}

      <div className="flex items-center gap-3 pt-2">
        <Button variant="secondary" onClick={onBack} disabled={creating}>Back</Button>
        <Button
          id="btn-create-confirm"
          onClick={onConfirm}
          loading={creating}
          className="px-8"
        >
          {creating ? 'Creating…' : '🚀 Create Widget'}
        </Button>
      </div>
    </div>
  )
}
