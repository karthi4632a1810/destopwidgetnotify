import React from 'react'

export default function About() {
  return (
    <div className="p-6 space-y-6 max-w-lg page-enter">
      <div>
        <h1 className="text-2xl font-bold text-text-primary tracking-tight">About WidgetAlert</h1>
        <p className="text-sm text-text-muted mt-1">Desktop countdown widget system</p>
      </div>

      {/* App info card */}
      <div className="glass rounded-2xl p-6 flex gap-5">
        <div className="w-16 h-16 rounded-2xl bg-brand-500 flex items-center justify-center flex-shrink-0 shadow-glow">
          <svg viewBox="0 0 24 24" className="w-9 h-9 text-white" fill="none" stroke="currentColor" strokeWidth={2}>
            <circle cx="12" cy="12" r="9" />
            <polyline points="12 7 12 12 15 15" />
          </svg>
        </div>
        <div>
          <h2 className="text-lg font-bold text-text-primary">WidgetAlert</h2>
          <p className="text-sm text-text-muted">Version 1.0.0</p>
          <div className="flex flex-wrap gap-2 mt-3">
            <span className="badge badge-brand">Electron</span>
            <span className="badge badge-brand">React</span>
            <span className="badge badge-brand">Vite</span>
            <span className="badge badge-brand">SQLite</span>
          </div>
        </div>
      </div>

      {/* Tech stack */}
      <div className="glass-sm rounded-2xl overflow-hidden divide-y divide-white/5">
        {[
          ['Electron',          'Desktop application framework'],
          ['React 18',          'UI rendering'],
          ['Vite',              'Build tool'],
          ['TailwindCSS',       'Styling'],
          ['better-sqlite3',    'Database'],
          ['PapaParse',         'CSV parsing'],
          ['Chokidar',          'File watching'],
          ['Day.js',            'Date handling'],
        ].map(([name, desc]) => (
          <div key={name} className="flex items-center justify-between px-5 py-3">
            <span className="text-sm font-medium text-text-primary">{name}</span>
            <span className="text-xs text-text-muted">{desc}</span>
          </div>
        ))}
      </div>

      <p className="text-xs text-text-muted text-center">
        Built with ❤️ for productivity. Widgets stay on your desktop so deadlines stay top of mind.
      </p>
    </div>
  )
}
