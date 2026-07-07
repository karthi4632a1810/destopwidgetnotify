import React from 'react'

const SOURCES = [
  {
    id: 'csv',
    label: 'CSV File',
    desc: 'Import tasks from a comma-separated values file',
    icon: '📄',
    available: true,
  },
  {
    id: 'excel',
    label: 'Excel',
    desc: 'Import from .xlsx or .xls spreadsheets',
    icon: '📊',
    available: false,
    badge: 'Coming Soon',
  },
  {
    id: 'google',
    label: 'Google Sheets',
    desc: 'Connect to a live Google Sheets document',
    icon: '🔗',
    available: false,
    badge: 'Coming Soon',
  },
  {
    id: 'json',
    label: 'JSON / API',
    desc: 'Fetch data from a REST API endpoint',
    icon: '⚡',
    available: false,
    badge: 'Coming Soon',
  },
]

export default function Step1Source({ config, updateConfig, onNext }) {
  return (
    <div className="max-w-xl space-y-6 animate-fade-in">
      <div>
        <h2 className="text-lg font-semibold text-text-primary">Choose Data Source</h2>
        <p className="text-sm text-text-muted mt-1">Select how you want to provide task data to your widget</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {SOURCES.map((src) => (
          <button
            key={src.id}
            id={`source-${src.id}`}
            disabled={!src.available}
            onClick={() => {
              if (src.available) {
                updateConfig({ source: src.id })
                onNext()
              }
            }}
            className={`
              relative text-left p-4 rounded-2xl border transition-all duration-200
              ${!src.available
                ? 'opacity-40 cursor-not-allowed border-white/6 bg-white/2'
                : config.source === src.id
                  ? 'border-brand-500/60 bg-brand-500/10 shadow-glow-sm'
                  : 'border-white/8 bg-white/3 hover:bg-white/6 hover:border-white/14 cursor-pointer'
              }
            `}
          >
            {src.badge && (
              <span className="absolute top-3 right-3 text-2xs px-2 py-0.5 rounded-full bg-white/8 text-text-muted font-medium">
                {src.badge}
              </span>
            )}
            <div className="text-2xl mb-2">{src.icon}</div>
            <p className="text-sm font-semibold text-text-primary">{src.label}</p>
            <p className="text-xs text-text-muted mt-1 leading-relaxed">{src.desc}</p>
          </button>
        ))}
      </div>

      <p className="text-xs text-text-muted">
        Select a source to continue. Additional data sources will be available in future releases.
      </p>
    </div>
  )
}
