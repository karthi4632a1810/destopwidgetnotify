import React, { useState, useEffect } from 'react'
import { useApp } from '../contexts/AppContext'
import { useWidgets } from '../hooks/useWidgets'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import Toggle from '../components/ui/Toggle'
import { EmptyState } from '../components/ui/Card'
import { formatDate } from '../utils/dateUtils'
import { soundService } from '../services/ipcService'

const GridIcon = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
    <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
  </svg>
)

export default function ManageWidgets() {
  const { widgets } = useApp()
  const { openWidget, closeWidget, deleteWidget, updateWidget } = useWidgets()
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [openWidgets, setOpenWidgets]   = useState(new Set())

  const handleDelete = async () => {
    if (!deleteTarget) return
    await deleteWidget(deleteTarget.id)
    setDeleteTarget(null)
  }

  const handleToggle = async (widget) => {
    if (openWidgets.has(widget.id)) {
      await closeWidget(widget.id)
      setOpenWidgets((prev) => { const s = new Set(prev); s.delete(widget.id); return s })
    } else {
      await openWidget(widget)
      setOpenWidgets((prev) => new Set([...prev, widget.id]))
    }
  }

  return (
    <div className="p-6 space-y-5 page-enter">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">Manage Widgets</h1>
          <p className="text-sm text-text-muted mt-1">{widgets.length} widget{widgets.length !== 1 ? 's' : ''} total</p>
        </div>
      </div>

      {widgets.length === 0 ? (
        <EmptyState
          icon={GridIcon}
          title="No widgets yet"
          description="Create a widget from the Dashboard or Create Widget page."
        />
      ) : (
        <div className="space-y-3">
          {widgets.map((widget) => (
            <WidgetCard
              key={widget.id}
              widget={widget}
              isOpen={openWidgets.has(widget.id)}
              onToggle={() => handleToggle(widget)}
              onDelete={() => setDeleteTarget(widget)}
              onUpdate={(updates) => {
                updateWidget(widget.id, updates)
                if (updates.alwaysOnTop !== undefined) {
                  window.electronAPI.widgets.setAlwaysOnTop(widget.id, updates.alwaysOnTop)
                }
                if (updates.clickThrough !== undefined) {
                  window.electronAPI.widgets.setClickThrough(widget.id, updates.clickThrough)
                }
                if (updates.opacity !== undefined) {
                  window.electronAPI.widgets.setOpacity(widget.id, updates.opacity)
                }
              }}
            />
          ))}
        </div>
      )}

      {/* Delete confirmation modal */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete Widget"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete}>Delete Widget</Button>
          </>
        }
      >
        <p className="text-sm text-text-secondary">
          Are you sure you want to delete <strong className="text-text-primary">"{deleteTarget?.name}"</strong>?
          This will close the widget window and remove all its settings. Your CSV file will not be affected.
        </p>
      </Modal>
    </div>
  )
}

function WidgetCard({ widget, isOpen, onToggle, onDelete, onUpdate }) {
  const [expanded, setExpanded] = useState(false)
  const [soundsList, setSoundsList] = useState([])
  const [previewPlaying, setPreviewPlaying] = useState(null)

  useEffect(() => {
    if (expanded) {
      window.electronAPI.sound.getList().then(setSoundsList).catch(console.error)
    }
  }, [expanded])

  const handlePreviewSound = async (soundId) => {
    if (previewPlaying === soundId) {
      soundService.stop()
      setPreviewPlaying(null)
    } else {
      setPreviewPlaying(soundId)
      await soundService.play(soundId, 0.7)
      setTimeout(() => setPreviewPlaying(null), 3000)
    }
  }

  return (
    <div className="glass-sm rounded-2xl overflow-hidden">
      {/* Main row */}
      <div className="flex items-center gap-4 px-5 py-4">
        {/* Accent indicator */}
        <div
          className="w-3 h-10 rounded-full flex-shrink-0"
          style={{ background: widget.accentColor, boxShadow: `0 0 10px ${widget.accentColor}50` }}
        />

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-text-primary">{widget.name}</p>
          <p className="text-xs text-text-muted mt-0.5 truncate">{widget.csvPath}</p>
          <p className="text-2xs text-text-muted mt-1">
            Created {formatDate(widget.createdAt)} · Updated {formatDate(widget.updatedAt)}
          </p>
        </div>

        {/* Property badges */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {widget.alwaysOnTop  && <span className="badge badge-brand text-2xs">Always On Top</span>}
          {widget.clickThrough && <span className="badge badge-brand text-2xs">Click-Through</span>}
          {widget.lockPosition && <span className="badge badge-brand text-2xs">Locked</span>}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => setExpanded((p) => !p)}
            className="btn-icon"
            title="Settings"
          >
            <svg viewBox="0 0 16 16" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5}>
              <path d="M8 10.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" />
              <path d="M13.5 8a5.5 5.5 0 11-11 0 5.5 5.5 0 0111 0z" />
            </svg>
          </button>
          <button
            onClick={onDelete}
            className="btn-icon text-red-400 hover:bg-red-500/10"
            title="Delete"
          >
            <svg viewBox="0 0 16 16" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5}>
              <path d="M3 5h10M8 8v4M5 5l.5-2.5h5L11 5M6 8v4" strokeLinecap="round" />
            </svg>
          </button>
          <button
            onClick={onToggle}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              isOpen ? 'bg-brand-500/20 text-brand-400' : 'bg-white/8 text-text-secondary hover:bg-white/12'
            }`}
          >
            {isOpen ? 'Hide' : 'Show'}
          </button>
        </div>
      </div>

      {/* Expanded settings */}
      {expanded && (
        <div className="px-5 py-4 border-t border-white/5 bg-white/2 space-y-4">
          <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">Quick Settings</p>
          <div className="grid grid-cols-2 gap-3">
            <Toggle
              id={`aot-${widget.id}`}
              checked={widget.alwaysOnTop}
              onChange={(v) => onUpdate({ alwaysOnTop: v })}
              label="Always On Top"
              description="Float above all other windows"
            />
            <Toggle
              id={`ct-${widget.id}`}
              checked={widget.clickThrough}
              onChange={(v) => onUpdate({ clickThrough: v })}
              label="Click-Through"
              description="Mouse clicks pass through widget"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-2xs font-semibold text-text-muted uppercase tracking-wider block mb-1">Background Style</label>
              <select
                value={widget.theme || 'glass'}
                onChange={(e) => onUpdate({ theme: e.target.value })}
                className="select-custom text-xs w-full py-1.5 px-3 bg-white/5 border border-white/10 rounded-xl text-text-secondary focus:border-brand-500 focus:outline-none"
              >
                <option value="glass">Glass Blur (Default)</option>
                <option value="transparent">Fully Transparent</option>
                <option value="solid">Opaque Solid Dark</option>
                <option value="dark">Translucent Dark (No Blur)</option>
                <option value="black">Opaque Full Black</option>
              </select>
            </div>

            <div>
              <label className="text-2xs font-semibold text-text-muted uppercase tracking-wider block mb-1">Alarm Sound</label>
              <div className="flex gap-2 min-w-0">
                <select
                  value={widget.soundId || 'bell'}
                  onChange={(e) => onUpdate({ soundId: e.target.value })}
                  className="select-custom text-xs flex-1 min-w-0 truncate py-1.5 px-3 bg-white/5 border border-white/10 rounded-xl text-text-secondary focus:border-brand-500 focus:outline-none"
                >
                  {soundsList.map((sound) => (
                    <option key={sound.id} value={sound.id}>
                      {sound.name} {sound.isCustom ? ' (Custom)' : ''}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => handlePreviewSound(widget.soundId || 'bell')}
                  className="px-3 py-1.5 rounded-xl bg-white/8 hover:bg-white/12 text-xs font-medium transition-all text-text-secondary"
                >
                  {previewPlaying === (widget.soundId || 'bell') ? '⏹️ Stop' : '▶️ Play'}
                </button>
              </div>
            </div>
          </div>

          <div className="pt-1">
            <label className="text-2xs font-semibold text-text-muted uppercase tracking-wider block mb-1.5">Accent Color</label>
            <div className="flex items-center gap-2 flex-wrap">
              {[
                { hex: '#6366f1', label: 'Indigo' },
                { hex: '#8b5cf6', label: 'Violet' },
                { hex: '#3b82f6', label: 'Blue' },
                { hex: '#06b6d4', label: 'Cyan' },
                { hex: '#10b981', label: 'Green' },
                { hex: '#f59e0b', label: 'Yellow' },
                { hex: '#f97316', label: 'Orange' },
                { hex: '#ef4444', label: 'Red' },
              ].map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => onUpdate({ accentColor: c.hex })}
                  className="w-6.5 h-6.5 rounded-full border-2 transition-transform active:scale-95 flex-shrink-0"
                  style={{
                    backgroundColor: c.hex,
                    borderColor: widget.accentColor === c.hex ? 'white' : 'transparent',
                    boxShadow: widget.accentColor === c.hex ? `0 0 8px ${c.hex}` : 'none',
                  }}
                  title={c.label}
                />
              ))}

              <div className="flex items-center gap-1.5 ml-auto border border-white/10 rounded-xl px-2 py-0.5 bg-white/3">
                <span className="text-3xs text-text-muted uppercase">Custom</span>
                <input
                  type="color"
                  value={widget.accentColor || '#6366f1'}
                  onChange={(e) => onUpdate({ accentColor: e.target.value })}
                  className="w-5 h-5 bg-transparent border-0 cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <span className="text-xs text-text-muted">CSV:</span>
            <code className="text-xs text-brand-400 font-mono truncate">{widget.csvPath}</code>
            <button
              onClick={() => window.electronAPI.shell.openPath(widget.csvPath)}
              className="text-2xs text-text-muted hover:text-text-primary transition-colors ml-auto flex-shrink-0"
            >
              Open in Explorer
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
