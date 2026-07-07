import React, { useState, useEffect } from 'react'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'

const ACCENT_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444',
  '#f97316', '#eab308', '#22c55e', '#14b8a6',
  '#06b6d4', '#3b82f6',
]

export default function Step3Name({ config, updateConfig, csv, onNext, onBack }) {
  const [nameError, setNameError] = useState('')

  // Auto-suggest name from CSV filename
  useEffect(() => {
    if (!config.name && config.csvPath) {
      const filename = config.csvPath.split(/[/\\]/).pop().replace(/\.[^.]+$/, '')
      const suggested = filename
        .replace(/[-_]/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase())
      updateConfig({ name: suggested })
    }
  }, [config.csvPath])

  const handleNext = () => {
    if (!config.name.trim()) {
      setNameError('Widget name is required')
      return
    }
    if (config.name.trim().length < 2) {
      setNameError('Name must be at least 2 characters')
      return
    }
    setNameError('')
    onNext()
  }

  return (
    <div className="max-w-sm space-y-6 animate-fade-in">
      <div>
        <h2 className="text-lg font-semibold text-text-primary">Name Your Widget</h2>
        <p className="text-sm text-text-muted mt-1">Give your widget a descriptive name so you can identify it easily</p>
      </div>

      <Input
        id="widget-name"
        label="Widget Name"
        value={config.name}
        onChange={(e) => {
          updateConfig({ name: e.target.value })
          setNameError('')
        }}
        error={nameError}
        placeholder="e.g. Project Deadlines"
        autoFocus
        onKeyDown={(e) => { if (e.key === 'Enter') handleNext() }}
        hint="This name appears in the widget header"
      />

      {/* Accent color picker */}
      <div className="space-y-2">
        <p className="text-sm font-medium text-text-secondary">Accent Color</p>
        <div className="flex flex-wrap gap-2">
          {ACCENT_COLORS.map((color) => (
            <button
              key={color}
              id={`color-${color.replace('#','')}`}
              onClick={() => updateConfig({ accentColor: color })}
              style={{ background: color }}
              className={`
                w-8 h-8 rounded-xl transition-all duration-150
                ${config.accentColor === color
                  ? 'ring-2 ring-white ring-offset-2 ring-offset-bg-base scale-110'
                  : 'hover:scale-110 opacity-70 hover:opacity-100'
                }
              `}
              title={color}
            />
          ))}
          {/* Custom color */}
          <label className="w-8 h-8 rounded-xl border-2 border-dashed border-white/20 hover:border-white/40 cursor-pointer flex items-center justify-center transition-all" title="Custom color">
            <input
              type="color"
              value={config.accentColor}
              onChange={(e) => updateConfig({ accentColor: e.target.value })}
              className="sr-only"
            />
            <span className="text-xs text-text-muted">+</span>
          </label>
        </div>

        {/* Preview */}
        <div className="flex items-center gap-2 mt-1">
          <div className="w-3 h-3 rounded-full" style={{ background: config.accentColor, boxShadow: `0 0 8px ${config.accentColor}` }} />
          <span className="text-xs text-text-muted font-mono">{config.accentColor}</span>
        </div>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <Button variant="secondary" onClick={onBack}>Back</Button>
        <Button onClick={handleNext}>Continue</Button>
      </div>
    </div>
  )
}
