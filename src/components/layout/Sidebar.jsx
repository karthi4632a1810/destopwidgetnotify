import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useApp } from '../../contexts/AppContext'

const NAV_ITEMS = [
  {
    to: '/', label: 'Dashboard', exact: true,
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="w-4.5 h-4.5">
        <path d="M2 10a8 8 0 1116 0A8 8 0 012 10zm8-4a1 1 0 100 2 1 1 0 000-2z" />
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V5z" clipRule="evenodd" />
      </svg>
    ),
  },
  {
    to: '/create', label: 'Create Widget',
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="w-4.5 h-4.5">
        <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
      </svg>
    ),
    highlight: true,
  },
  {
    to: '/manage', label: 'Manage Widgets',
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="w-4.5 h-4.5">
        <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM14 11a1 1 0 011 1v1h1a1 1 0 110 2h-1v1a1 1 0 11-2 0v-1h-1a1 1 0 110-2h1v-1a1 1 0 011-1z" />
      </svg>
    ),
  },
]

const SECONDARY_ITEMS = [
  {
    to: '/notifications', label: 'Notifications',
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="w-4.5 h-4.5">
        <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
      </svg>
    ),
  },
  {
    to: '/music', label: 'Music Library',
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="w-4.5 h-4.5">
        <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
      </svg>
    ),
  },
  {
    to: '/logs', label: 'Logs',
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="w-4.5 h-4.5">
        <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
      </svg>
    ),
  },
  {
    to: '/settings', label: 'Settings',
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="w-4.5 h-4.5">
        <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
      </svg>
    ),
  },
  {
    to: '/about', label: 'About',
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="w-4.5 h-4.5">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
      </svg>
    ),
  },
]

export default function Sidebar() {
  const { widgets, notifications } = useApp()
  const activeWidgets = widgets.filter((w) => w.isActive).length
  const unreadNotifs  = notifications.length

  return (
    <aside className="w-56 flex-shrink-0 bg-bg-raised border-r border-white/5 flex flex-col py-4 overflow-y-auto">
      {/* Primary Nav */}
      <nav className="flex flex-col gap-0.5 px-2">
        <p className="section-header">Main</p>
        {NAV_ITEMS.map((item) => (
          <SidebarItem key={item.to} item={item} />
        ))}
      </nav>

      <div className="divider mx-2" />

      {/* Widget Stats */}
      <div className="px-4 mb-4">
        <div className="glass-sm p-3 rounded-xl space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs text-text-muted">Active Widgets</span>
            <span className="text-xs font-semibold text-brand-400">{activeWidgets}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-text-muted">Total Widgets</span>
            <span className="text-xs font-semibold text-text-secondary">{widgets.length}</span>
          </div>
        </div>
      </div>

      <div className="divider mx-2" />

      {/* Secondary Nav */}
      <nav className="flex flex-col gap-0.5 px-2">
        <p className="section-header">Tools</p>
        {SECONDARY_ITEMS.map((item) => (
          <SidebarItem
            key={item.to}
            item={item}
            badge={item.to === '/notifications' && unreadNotifs > 0 ? unreadNotifs : null}
          />
        ))}
      </nav>

      {/* Bottom spacer */}
      <div className="flex-1" />

      {/* Version info */}
      <div className="px-4 pt-2">
        <p className="text-2xs text-text-muted text-center">WidgetAlert v1.0.0</p>
      </div>
    </aside>
  )
}

function SidebarItem({ item, badge }) {
  return (
    <NavLink
      to={item.to}
      end={item.exact}
      className={({ isActive }) =>
        `nav-item relative ${isActive ? 'active' : ''} ${item.highlight && !false ? 'border border-brand-500/20 bg-brand-500/8' : ''}`
      }
    >
      <span className="flex-shrink-0">{item.icon}</span>
      <span className="flex-1 truncate">{item.label}</span>
      {badge != null && (
        <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center rounded-full bg-red-500 text-white text-2xs font-bold">
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </NavLink>
  )
}
