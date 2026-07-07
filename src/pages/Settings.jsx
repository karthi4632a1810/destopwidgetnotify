import React, { useState, useEffect } from 'react'
import { useSettings } from '../hooks/useSettings'
import Toggle from '../components/ui/Toggle'
import { Select } from '../components/ui/Input'
import Button from '../components/ui/Button'

const ACCENT_PRESETS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444',
  '#f97316', '#eab308', '#22c55e', '#06b6d4',
]

const NOTIFICATION_OFFSETS = [
  { minutes: 10080, label: '7 Days' },
  { minutes: 4320,  label: '3 Days' },
  { minutes: 1440,  label: '1 Day' },
  { minutes: 720,   label: '12 Hours' },
  { minutes: 360,   label: '6 Hours' },
  { minutes: 60,    label: '1 Hour' },
  { minutes: 30,    label: '30 Minutes' },
  { minutes: 10,    label: '10 Minutes' },
  { minutes: 5,     label: '5 Minutes' },
]

export default function Settings() {
  const { settings, updateSetting } = useSettings()
  const [saved, setSaved] = useState(false)

  const handleSave = async (key, value) => {
    await updateSetting(key, value)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const section = (title, children) => (
    <section className="space-y-4">
      <h2 className="text-xs font-semibold text-text-muted uppercase tracking-widest">{title}</h2>
      <div className="glass-sm rounded-2xl overflow-hidden divide-y divide-white/5">
        {children}
      </div>
    </section>
  )

  const row = (label, desc, control) => (
    <div className="flex items-center justify-between gap-4 px-5 py-4">
      <div>
        <p className="text-sm font-medium text-text-primary">{label}</p>
        {desc && <p className="text-xs text-text-muted mt-0.5">{desc}</p>}
      </div>
      <div className="flex-shrink-0">{control}</div>
    </div>
  )

  const accentColor = settings.accentColor || '#6366f1'

  return (
    <div className="p-6 space-y-7 max-w-2xl page-enter">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">Settings</h1>
          <p className="text-sm text-text-muted mt-1">Configure WidgetAlert to your preferences</p>
        </div>
        {saved && (
          <span className="text-xs text-green-400 flex items-center gap-1 animate-fade-in">
            <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="currentColor">
              <path fillRule="evenodd" d="M8 15A7 7 0 108 1a7 7 0 000 14zm3.707-9.293a1 1 0 00-1.414-1.414L7 7.586 5.707 6.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Saved
          </span>
        )}
      </div>

      {/* Appearance */}
      {section('Appearance', <>
        {row('Accent Color', 'Primary color for buttons and highlights',
          <div className="flex items-center gap-2">
            {ACCENT_PRESETS.map((c) => (
              <button
                key={c}
                onClick={() => handleSave('accentColor', c)}
                style={{ background: c }}
                className={`w-6 h-6 rounded-lg transition-all ${accentColor === c ? 'ring-2 ring-white ring-offset-1 ring-offset-bg-raised scale-110' : 'opacity-70 hover:opacity-100 hover:scale-110'}`}
              />
            ))}
          </div>
        )}
        {row('Animation Speed', 'Controls all UI transition speeds',
          <Select
            id="setting-animation-speed"
            value={settings.animationSpeed || 'normal'}
            onChange={(e) => handleSave('animationSpeed', e.target.value)}
            containerClassName="w-40"
          >
            <option value="slow">Slow</option>
            <option value="normal">Normal</option>
            <option value="fast">Fast</option>
            <option value="instant">Instant (off)</option>
          </Select>
        )}
        {row('Notification Duration', 'How long system notifications stay visible',
          <Select
            id="setting-notif-duration"
            value={settings.notificationDuration || '5000'}
            onChange={(e) => handleSave('notificationDuration', e.target.value)}
            containerClassName="w-40"
          >
            <option value="3000">3 seconds</option>
            <option value="5000">5 seconds</option>
            <option value="8000">8 seconds</option>
            <option value="0">Until dismissed</option>
          </Select>
        )}
      </>)}

      {/* System */}
      {section('System', <>
        {row('Auto Start with Windows', 'Launch WidgetAlert when you log in',
          <Toggle
            id="setting-auto-start"
            checked={settings.autoStart === 'true' || settings.autoStart === true}
            onChange={(v) => handleSave('autoStart', v)}
          />
        )}
        {row('Auto Update', 'Automatically download and install updates',
          <Toggle
            id="setting-auto-update"
            checked={settings.autoUpdate !== 'false'}
            onChange={(v) => handleSave('autoUpdate', v)}
          />
        )}
      </>)}

      {/* Widget Defaults */}
      {section('Widget Defaults', <>
        {row('Always On Top', 'New widgets float above other windows by default',
          <Toggle
            id="setting-default-aot"
            checked={settings.defaultAlwaysOnTop !== 'false'}
            onChange={(v) => handleSave('defaultAlwaysOnTop', v)}
          />
        )}
        {row('Click-Through', 'Mouse clicks pass through new widgets by default',
          <Toggle
            id="setting-default-ct"
            checked={settings.defaultClickThrough === 'true'}
            onChange={(v) => handleSave('defaultClickThrough', v)}
          />
        )}
        {row('Compact Mode', 'New widgets use compact layout by default',
          <Toggle
            id="setting-default-compact"
            checked={settings.defaultCompactMode === 'true'}
            onChange={(v) => handleSave('defaultCompactMode', v)}
          />
        )}
        {row('Max Visible Items', 'Maximum tasks shown per widget',
          <Select
            id="setting-max-items"
            value={settings.defaultMaxItems || '10'}
            onChange={(e) => handleSave('defaultMaxItems', e.target.value)}
            containerClassName="w-32"
          >
            {[5, 8, 10, 15, 20, 50].map((n) => (
              <option key={n} value={n}>{n} items</option>
            ))}
          </Select>
        )}
        {row('Expired Task Behavior', 'What happens when a deadline passes',
          <Select
            id="setting-expire-behavior"
            value={settings.defaultExpireBehavior || 'expired'}
            onChange={(e) => handleSave('defaultExpireBehavior', e.target.value)}
            containerClassName="w-40"
          >
            <option value="expired">Mark as Expired</option>
            <option value="completed">Mark as Completed</option>
            <option value="hide">Hide from widget</option>
          </Select>
        )}
      </>)}

      {/* Sound */}
      {section('Sound', <>
        {row('Default Sound', 'Sound played for notifications',
          <Select
            id="setting-sound"
            value={settings.defaultSoundId || 'bell'}
            onChange={(e) => handleSave('defaultSoundId', e.target.value)}
            containerClassName="w-40"
          >
            <option value="bell">Bell</option>
            <option value="alarm">Alarm</option>
            <option value="digital">Digital</option>
            <option value="piano">Soft Piano</option>
            <option value="success">Success</option>
            <option value="warning">Warning</option>
          </Select>
        )}
        {row('Default Volume', 'Notification sound volume',
          <input
            type="range"
            id="setting-volume"
            min="0" max="1" step="0.05"
            value={settings.defaultVolume || 0.7}
            onChange={(e) => handleSave('defaultVolume', e.target.value)}
            className="w-32 accent-brand-500"
          />
        )}
      </>)}
    </div>
  )
}
