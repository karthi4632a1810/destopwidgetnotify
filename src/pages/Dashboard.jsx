import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../contexts/AppContext'
import { useWidgets } from '../hooks/useWidgets'
import { EmptyState } from '../components/ui/Card'
import Button from '../components/ui/Button'
import { StatusBadge } from '../components/ui/Badge'
import { formatDate, fromNow, isExpired } from '../utils/dateUtils'
import { getStatusBgColor } from '../services/countdownService'

const PlusIcon = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="w-full h-full">
    <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
  </svg>
)

const GridIcon = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-text-muted">
    <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
  </svg>
)

export default function Dashboard() {
  const navigate = useNavigate()
  const { widgets, notifications } = useApp()
  const { openWidget, closeWidget } = useWidgets()
  const [openWidgetIds, setOpenWidgetIds] = useState(new Set())

  const activeWidgets  = widgets.filter((w) => w.isActive)
  const totalTasks     = 0 // Will be populated dynamically
  const recentNotifs   = notifications.slice(0, 5)

  // Stat cards
  const stats = [
    { label: 'Total Widgets', value: widgets.length, color: '#6366f1', icon: '⬡' },
    { label: 'Active Widgets', value: activeWidgets.length, color: '#22c55e', icon: '▶' },
    { label: 'Notifications', value: notifications.length, color: '#eab308', icon: '🔔' },
    { label: 'CSV Sources', value: new Set(widgets.map((w) => w.csvPath)).size, color: '#38bdf8', icon: '📄' },
  ]

  const handleToggleWidget = async (widget) => {
    if (openWidgetIds.has(widget.id)) {
      await closeWidget(widget.id)
      setOpenWidgetIds((prev) => { const s = new Set(prev); s.delete(widget.id); return s })
    } else {
      await openWidget(widget)
      setOpenWidgetIds((prev) => new Set([...prev, widget.id]))
    }
  }

  return (
    <div className="p-6 space-y-6 page-enter">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">Dashboard</h1>
          <p className="text-sm text-text-muted mt-1">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <Button
          id="btn-create-widget"
          icon={PlusIcon}
          onClick={() => navigate('/create')}
        >
          Create Widget
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="glass-sm p-4 rounded-2xl flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-2xs text-text-muted uppercase tracking-wider font-medium">{s.label}</span>
              <span className="text-lg">{s.icon}</span>
            </div>
            <div className="text-3xl font-bold tracking-tight" style={{ color: s.color }}>
              {s.value}
            </div>
            <div className="w-full h-0.5 rounded-full" style={{ background: `${s.color}30` }}>
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{ width: `${Math.min((s.value / Math.max(widgets.length, 1)) * 100, 100)}%`, background: s.color }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-3 gap-5">
        {/* Widget list - 2/3 width */}
        <div className="col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wider">Your Widgets</h2>
            {widgets.length > 0 && (
              <button
                onClick={() => navigate('/manage')}
                className="text-xs text-brand-400 hover:text-brand-300 transition-colors"
              >
                Manage all →
              </button>
            )}
          </div>

          {widgets.length === 0 ? (
            <EmptyState
              icon={GridIcon}
              title="No widgets yet"
              description="Create your first countdown widget from a CSV file."
              action={
                <Button icon={PlusIcon} onClick={() => navigate('/create')}>
                  Create First Widget
                </Button>
              }
            />
          ) : (
            <div className="space-y-2">
              {widgets.map((widget) => (
                <WidgetRow
                  key={widget.id}
                  widget={widget}
                  isOpen={openWidgetIds.has(widget.id)}
                  onToggle={() => handleToggleWidget(widget)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right column - 1/3 width */}
        <div className="space-y-4">
          {/* Recent Activity */}
          <div>
            <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-3">
              Recent Notifications
            </h2>
            {recentNotifs.length === 0 ? (
              <div className="glass-sm p-4 rounded-xl text-center">
                <p className="text-xs text-text-muted">No notifications yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {recentNotifs.map((n, i) => (
                  <div key={i} className="glass-sm p-3 rounded-xl">
                    <p className="text-xs font-medium text-text-primary truncate">{n.taskName}</p>
                    <p className="text-2xs text-text-muted mt-0.5">{n.widgetName}</p>
                    <p className="text-2xs text-brand-400 mt-1">{fromNow(n.firedAt)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Tips */}
          <div className="glass-sm p-4 rounded-xl space-y-2">
            <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Quick Tips</h3>
            <p className="text-xs text-text-muted leading-relaxed">
              💡 Widgets stay on top of all windows by default. Right-click a widget to access settings.
            </p>
            <p className="text-xs text-text-muted leading-relaxed">
              📁 Edit your CSV file and the widget updates automatically within seconds.
            </p>
            <p className="text-xs text-text-muted leading-relaxed">
              🔔 Configure reminders in widget settings to never miss a deadline.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function WidgetRow({ widget, isOpen, onToggle }) {
  const statusColor = getStatusBgColor('safe')

  return (
    <div className="glass-sm rounded-xl px-4 py-3 flex items-center gap-4 group hover:bg-white/8 transition-all">
      {/* Color dot */}
      <div
        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
        style={{ background: widget.accentColor, boxShadow: `0 0 8px ${widget.accentColor}60` }}
      />

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-text-primary truncate">{widget.name}</p>
        <p className="text-xs text-text-muted truncate mt-0.5" title={widget.csvPath}>
          {widget.csvPath.split(/[/\\]/).pop()}
        </p>
      </div>

      {/* Properties */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {widget.alwaysOnTop && (
          <span className="text-2xs text-text-muted px-1.5 py-0.5 bg-white/5 rounded">AOT</span>
        )}
        {widget.clickThrough && (
          <span className="text-2xs text-text-muted px-1.5 py-0.5 bg-white/5 rounded">CT</span>
        )}
      </div>

      {/* Toggle button */}
      <button
        onClick={onToggle}
        className={`
          flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all
          ${isOpen
            ? 'bg-brand-500/20 text-brand-400 hover:bg-brand-500/30'
            : 'bg-white/5 text-text-secondary hover:bg-white/10 hover:text-text-primary'
          }
        `}
      >
        {isOpen ? 'Hide' : 'Show'}
      </button>
    </div>
  )
}
