import React, { useState, useEffect } from 'react'

export default function TitleBar() {
  const [isMaximized, setIsMaximized] = useState(false)

  useEffect(() => {
    window.electronAPI.window.isMaximized().then(setIsMaximized)
  }, [])

  return (
    <div
      id="title-bar"
      className="drag-region flex items-center justify-between h-11 px-4 bg-bg-base border-b border-white/5 flex-shrink-0"
    >
      {/* Logo + Title */}
      <div className="flex items-center gap-2.5 no-drag">
        <div className="w-7 h-7 rounded-lg bg-brand-500 flex items-center justify-center shadow-glow-sm">
          <svg viewBox="0 0 24 24" className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth={2.5}>
            <circle cx="12" cy="12" r="9" />
            <polyline points="12 7 12 12 15 15" />
          </svg>
        </div>
        <span className="text-sm font-semibold text-text-primary tracking-tight">WidgetAlert</span>
        <span className="text-xs text-text-muted font-mono">v1.0</span>
      </div>

      {/* Window Controls */}
      <div className="flex items-center gap-1.5 no-drag">
        <button
          id="btn-minimize"
          onClick={() => window.electronAPI.window.minimize()}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-white/8 transition-all"
          title="Minimize"
        >
          <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="currentColor">
            <path d="M2 8h12v1H2z" />
          </svg>
        </button>

        <button
          id="btn-maximize"
          onClick={async () => {
            await window.electronAPI.window.maximize()
            const m = await window.electronAPI.window.isMaximized()
            setIsMaximized(m)
          }}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-white/8 transition-all"
          title={isMaximized ? 'Restore' : 'Maximize'}
        >
          {isMaximized ? (
            <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={1.5}>
              <rect x="1" y="4" width="9" height="9" rx="1" />
              <path d="M5 4V2a1 1 0 011-1h8a1 1 0 011 1v8a1 1 0 01-1 1h-2" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={1.5}>
              <rect x="2" y="2" width="12" height="12" rx="1.5" />
            </svg>
          )}
        </button>

        <button
          id="btn-close"
          onClick={() => window.electronAPI.window.close()}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:text-red-400 hover:bg-red-500/10 transition-all"
          title="Close to tray"
        >
          <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={1.5}>
            <path d="M3 3l10 10M13 3L3 13" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  )
}
