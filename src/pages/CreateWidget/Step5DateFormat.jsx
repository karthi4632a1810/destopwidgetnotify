import React, { useState, useEffect } from 'react'
import Button from '../../components/ui/Button'

const DATE_FORMATS = [
  { value: 'auto',       label: 'Auto Detect',   example: 'Any recognizable format' },
  { value: 'DD-MM-YYYY', label: 'DD-MM-YYYY',    example: '25-12-2026' },
  { value: 'MM-DD-YYYY', label: 'MM-DD-YYYY',    example: '12-25-2026' },
  { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD',    example: '2026-12-25' },
  { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY',    example: '25/12/2026' },
  { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY',    example: '12/25/2026' },
  { value: 'DD.MM.YYYY', label: 'DD.MM.YYYY',    example: '25.12.2026' },
]

export default function Step5DateFormat({ config, updateConfig, csv, onNext, onBack }) {
  const [detected, setDetected] = useState(null)
  const [detecting, setDetecting] = useState(false)

  // Auto-detect date format from preview data
  useEffect(() => {
    async function detect() {
      if (!csv.preview?.rows?.length || !config.columnMapping.deadline) return
      setDetecting(true)
      try {
        const samples = csv.preview.rows
          .slice(0, 5)
          .map((r) => r[config.columnMapping.deadline])
          .filter(Boolean)

        const format = await csv.detectDateFormat(samples)
        setDetected(format)
        if (!config.dateFormat || config.dateFormat === 'auto') {
          updateConfig({ dateFormat: format })
        }
      } finally {
        setDetecting(false)
      }
    }
    detect()
  }, [config.columnMapping.deadline])

  return (
    <div className="max-w-md space-y-5 animate-fade-in">
      <div>
        <h2 className="text-lg font-semibold text-text-primary">Date Format</h2>
        <p className="text-sm text-text-muted mt-1">
          Specify how dates are written in your CSV so WidgetAlert can parse them correctly
        </p>
      </div>

      {/* Auto-detection result */}
      {detected && detected !== 'auto' && (
        <div className="px-4 py-3 rounded-xl bg-green-500/10 border border-green-500/20 text-sm text-green-300">
          🔍 Auto-detected: <strong>{detected}</strong>
        </div>
      )}

      {detecting && (
        <p className="text-xs text-text-muted animate-pulse">Detecting date format…</p>
      )}

      {/* Format options */}
      <div className="space-y-2">
        {DATE_FORMATS.map((fmt) => (
          <label
            key={fmt.value}
            htmlFor={`fmt-${fmt.value}`}
            className={`
              flex items-center gap-3 p-3.5 rounded-xl cursor-pointer border transition-all
              ${config.dateFormat === fmt.value
                ? 'border-brand-500/50 bg-brand-500/10'
                : 'border-white/6 bg-white/3 hover:bg-white/6 hover:border-white/10'
              }
            `}
          >
            <input
              type="radio"
              id={`fmt-${fmt.value}`}
              name="dateFormat"
              value={fmt.value}
              checked={config.dateFormat === fmt.value}
              onChange={() => updateConfig({ dateFormat: fmt.value })}
              className="sr-only"
            />
            <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
              config.dateFormat === fmt.value ? 'border-brand-500 bg-brand-500' : 'border-white/20'
            }`}>
              {config.dateFormat === fmt.value && (
                <div className="w-1.5 h-1.5 rounded-full bg-white" />
              )}
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-text-primary">{fmt.label}</p>
              <p className="text-xs text-text-muted">{fmt.example}</p>
            </div>
            {detected === fmt.value && (
              <span className="text-2xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 font-medium">Detected</span>
            )}
          </label>
        ))}
      </div>

      <div className="flex items-center gap-3 pt-2">
        <Button variant="secondary" onClick={onBack}>Back</Button>
        <Button onClick={onNext}>Continue</Button>
      </div>
    </div>
  )
}
