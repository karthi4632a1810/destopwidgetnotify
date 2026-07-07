import React, { useState } from 'react'

export default function WidgetHeader({
  widget,
  taskCount,
  missing,
  compactMode,
  onToggleCompact,
  onToggleAlwaysOnTop,
  search,
  onSearch,
  accentColor,
}) {
  const [showSearch, setShowSearch] = useState(false)
  const [clickThrough, setClickThrough] = useState(widget.clickThrough)

  const toggleClickThrough = () => {
    const next = !clickThrough
    setClickThrough(next)
    window.widgetAPI.widget.setClickThrough(widget.id, next)
  }

  const closeWidget = () => {
    window.widgetAPI.widget.close(widget.id)
  }

  return (
    <div className="widget-header">
      {/* Accent line on left edge */}
      <div
        className="absolute left-0 top-4 bottom-4 w-0.5 rounded-r-full"
        style={{ background: accentColor, boxShadow: `0 0 8px ${accentColor}` }}
      />

      {showSearch ? (
        <input
          autoFocus
          type="text"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          onBlur={() => { if (!search) setShowSearch(false) }}
          placeholder="Search tasks…"
          className="flex-1 bg-transparent text-xs text-white/80 placeholder-white/30 outline-none"
          style={{ WebkitAppRegion: 'no-drag' }}
        />
      ) : (
        <div className="widget-title">
          {widget.hideTitle ? null : widget.name}
        </div>
      )}

      {/* Status indicator */}
      {missing && (
        <span className="flex-shrink-0 w-2 h-2 rounded-full bg-red-500 animate-pulse" title="CSV file missing" />
      )}

      {/* Task count */}
      {!showSearch && (
        <span className="flex-shrink-0 text-2xs text-white/30 font-mono mr-1">{taskCount}</span>
      )}

      {/* Controls */}
      <div className="flex items-center gap-1" style={{ WebkitAppRegion: 'no-drag' }}>
        {/* Search */}
        <button
          onClick={() => setShowSearch((p) => !p)}
          className="w-5 h-5 flex items-center justify-center rounded text-white/30 hover:text-white/70 transition-colors"
          title="Search"
        >
          <svg viewBox="0 0 12 12" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={1.5}>
            <circle cx="5" cy="5" r="3" />
            <path d="M8 8l2 2" strokeLinecap="round" />
          </svg>
        </button>

        {/* Compact toggle */}
        <button
          onClick={onToggleCompact}
          className="w-5 h-5 flex items-center justify-center rounded text-white/30 hover:text-white/70 transition-colors"
          title={compactMode ? 'Expand' : 'Compact'}
        >
          <svg viewBox="0 0 12 12" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={1.5}>
            {compactMode ? (
              <path d="M2 4h8M2 8h8" strokeLinecap="round" />
            ) : (
              <path d="M1 3h10M1 6h10M1 9h10" strokeLinecap="round" />
            )}
          </svg>
        </button>

        {/* Always on top Pin toggle */}
        <button
          onClick={onToggleAlwaysOnTop}
          className={`w-5 h-5 flex items-center justify-center rounded transition-colors ${widget.alwaysOnTop ? 'text-brand-400' : 'text-white/25 hover:text-white/60'}`}
          title={widget.alwaysOnTop ? 'Unpin (Always on Top ON)' : 'Pin (Always on Top OFF)'}
        >
          <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill={widget.alwaysOnTop ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.5}>
            <path d="M8 2v10M5 4h6M6 4v5l-2 2h8l-2-2V4M3 12h10" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        {/* Click-through toggle */}
        <button
          onClick={toggleClickThrough}
          className={`w-5 h-5 flex items-center justify-center rounded transition-colors ${clickThrough ? 'text-white/60' : 'text-white/25 hover:text-white/60'}`}
          title={clickThrough ? 'Click-through ON (click to disable)' : 'Click-through OFF'}
        >
          <svg viewBox="0 0 12 12" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={1.5}>
            <path d="M6 1v10M1 6h10" strokeLinecap="round" />
          </svg>
        </button>

        {/* Close */}
        <button
          onClick={closeWidget}
          className="w-5 h-5 flex items-center justify-center rounded text-white/20 hover:text-red-400 transition-colors"
          title="Close widget"
        >
          <svg viewBox="0 0 12 12" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={1.5}>
            <path d="M2 2l8 8M10 2L2 10" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  )
}
