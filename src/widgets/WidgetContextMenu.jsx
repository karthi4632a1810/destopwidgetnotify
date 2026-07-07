import React, { useEffect } from 'react'

export default function WidgetContextMenu({
  x,
  y,
  visible,
  onClose,
  widget,
  compactMode,
  onToggleCompact,
  alwaysOnTop,
  onToggleAlwaysOnTop,
  clickThrough,
  onToggleClickThrough,
  lockPosition,
  onToggleLockPosition,
  onOpacityChange,
}) {
  useEffect(() => {
    if (!visible) return
    const handleOutsideClick = () => onClose()
    window.addEventListener('click', handleOutsideClick)
    return () => window.removeEventListener('click', handleOutsideClick)
  }, [visible, onClose])

  if (!visible) return null

  return (
    <div
      className="fixed z-50 w-48 rounded-xl glass-raised border border-white/10 p-1.5 shadow-glass-lg animate-scale-in text-xs"
      style={{ top: y, left: x }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="px-3 py-1.5 text-2xs font-semibold text-text-muted uppercase tracking-wider border-b border-white/5 mb-1">
        Widget Settings
      </div>

      {/* Compact Mode */}
      <button
        onClick={() => {
          onToggleCompact()
          onClose()
        }}
        className="w-full text-left px-3 py-2 rounded-lg text-text-primary hover:bg-white/10 transition-colors flex items-center justify-between"
      >
        <span>Compact Mode</span>
        {compactMode && <span className="text-brand-400">✓</span>}
      </button>

      {/* Always On Top */}
      <button
        onClick={() => {
          onToggleAlwaysOnTop()
          onClose()
        }}
        className="w-full text-left px-3 py-2 rounded-lg text-text-primary hover:bg-white/10 transition-colors flex items-center justify-between"
      >
        <span>Always On Top</span>
        {alwaysOnTop && <span className="text-brand-400">✓</span>}
      </button>

      {/* Click Through */}
      <button
        onClick={() => {
          onToggleClickThrough()
          onClose()
        }}
        className="w-full text-left px-3 py-2 rounded-lg text-text-primary hover:bg-white/10 transition-colors flex items-center justify-between"
      >
        <span>Click-Through</span>
        {clickThrough && <span className="text-brand-400">✓</span>}
      </button>

      {/* Lock Position */}
      <button
        onClick={() => {
          onToggleLockPosition()
          onClose()
        }}
        className="w-full text-left px-3 py-2 rounded-lg text-text-primary hover:bg-white/10 transition-colors flex items-center justify-between"
      >
        <span>Lock Position</span>
        {lockPosition && <span className="text-brand-400">✓</span>}
      </button>

      <div className="border-t border-white/5 my-1" />

      {/* Opacity slider */}
      <div className="px-3 py-2 space-y-1">
        <div className="flex justify-between text-2xs text-text-muted">
          <span>Opacity</span>
          <span>{Math.round((widget?.opacity || 0.92) * 100)}%</span>
        </div>
        <input
          type="range"
          min="0.2"
          max="1.0"
          step="0.05"
          value={widget?.opacity || 0.92}
          onChange={(e) => onOpacityChange(parseFloat(e.target.value))}
          className="w-full accent-brand-500 bg-white/10 h-1 rounded-lg cursor-pointer"
        />
      </div>

      <div className="border-t border-white/5 my-1" />

      {/* Close Widget */}
      <button
        onClick={() => {
          window.widgetAPI.widget.close(widget.id)
          onClose()
        }}
        className="w-full text-left px-3 py-2 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors flex items-center justify-between font-medium"
      >
        <span>Close Widget</span>
        <span>✕</span>
      </button>
    </div>
  )
}
