import React from 'react'
import { Select } from '../../components/ui/Input'
import Button from '../../components/ui/Button'

const FIELD_DEFS = [
  {
    key: 'taskName',
    label: 'Task Name',
    desc: 'The name or title of each task',
    icon: '📝',
    required: true,
  },
  {
    key: 'deadline',
    label: 'Deadline',
    desc: 'The due date/time for each task',
    icon: '📅',
    required: true,
  },
  {
    key: 'priority',
    label: 'Priority',
    desc: 'Task urgency level (optional)',
    icon: '⚡',
    required: false,
  },
  {
    key: 'owner',
    label: 'Owner',
    desc: 'Responsible person (optional)',
    icon: '👤',
    required: false,
  },
]

export default function Step4Mapping({ config, updateConfig, csv, onNext, onBack }) {
  const { columns, suggestions } = csv

  // Auto-sync suggestions to config state on mount/load
  React.useEffect(() => {
    const updatedMapping = { ...config.columnMapping }
    let changed = false

    if (!config.columnMapping.taskName && suggestions.taskName) {
      updatedMapping.taskName = suggestions.taskName
      changed = true
    }
    if (!config.columnMapping.deadline && suggestions.deadline) {
      updatedMapping.deadline = suggestions.deadline
      changed = true
    }
    if (!config.columnMapping.priority && suggestions.priority) {
      updatedMapping.priority = suggestions.priority
      changed = true
    }
    if (!config.columnMapping.owner && suggestions.owner) {
      updatedMapping.owner = suggestions.owner
      changed = true
    }

    if (changed) {
      updateConfig({ columnMapping: updatedMapping })
    }
  }, [suggestions])

  const handleChange = (field, value) => {
    updateConfig({
      columnMapping: { ...config.columnMapping, [field]: value },
    })
  }

  const isValid = config.columnMapping.taskName && config.columnMapping.deadline

  return (
    <div className="max-w-lg space-y-5 animate-fade-in">
      <div>
        <h2 className="text-lg font-semibold text-text-primary">Map Columns</h2>
        <p className="text-sm text-text-muted mt-1">
          Tell WidgetAlert which CSV columns contain task names and deadlines
        </p>
      </div>

      {/* Auto-suggestion notice */}
      {Object.values(suggestions).some(Boolean) && (
        <div className="px-4 py-3 rounded-xl bg-brand-500/10 border border-brand-500/20 text-sm text-brand-300">
          ✨ We detected likely column mappings based on your column names. Review and adjust below.
        </div>
      )}

      {/* Column mapping rows */}
      <div className="space-y-3">
        {FIELD_DEFS.map((field) => {
          const value = config.columnMapping[field.key] || suggestions[field.key] || ''
          return (
            <div key={field.key} className="glass-sm rounded-xl p-4 flex items-center gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-lg">
                {field.icon}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-text-primary">{field.label}</p>
                  {field.required && (
                    <span className="text-2xs text-red-400 font-medium">Required</span>
                  )}
                </div>
                <p className="text-xs text-text-muted">{field.desc}</p>
              </div>
              <div className="w-44">
                <div className="relative">
                  <select
                    id={`map-${field.key}`}
                    value={value}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                    className="select-input w-full pr-7 text-sm"
                  >
                    <option value="">— Select column —</option>
                    {columns.map((col) => (
                      <option key={col} value={col}>{col}</option>
                    ))}
                  </select>
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-text-muted">
                    <svg viewBox="0 0 12 12" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={1.5}>
                      <path d="M2 4l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {!isValid && (
        <p className="text-xs text-red-400">Please map at least the Task Name and Deadline columns to continue.</p>
      )}

      <div className="flex items-center gap-3 pt-2">
        <Button variant="secondary" onClick={onBack}>Back</Button>
        <Button disabled={!isValid} onClick={onNext}>Continue</Button>
      </div>
    </div>
  )
}
