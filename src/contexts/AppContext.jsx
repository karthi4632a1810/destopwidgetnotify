import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { soundService } from '../services/ipcService'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [widgets, setWidgets]         = useState([])
  const [settings, setSettings]       = useState({})
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading]         = useState(true)

  // Load initial data
  useEffect(() => {
    async function init() {
      try {
        const [allWidgets, allSettings] = await Promise.all([
          window.electronAPI.widgets.getAll(),
          window.electronAPI.settings.getAll(),
        ])
        setWidgets(allWidgets || [])
        setSettings(allSettings || {})
      } catch (err) {
        console.error('AppContext init error:', err)
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [])

  // Listen for notification events
  useEffect(() => {
    const unsub = window.electronAPI.on('notification:fired', (data) => {
      setNotifications((prev) => [data, ...prev].slice(0, 100))
    })
    return () => unsub?.()
  }, [])

  const refreshWidgets = useCallback(async () => {
    const allWidgets = await window.electronAPI.widgets.getAll()
    setWidgets(allWidgets || [])
  }, [])

  const refreshSettings = useCallback(async () => {
    const allSettings = await window.electronAPI.settings.getAll()
    setSettings(allSettings || {})
  }, [])

  const updateSetting = useCallback(async (key, value) => {
    await window.electronAPI.settings.set(key, value)
    setSettings((prev) => ({ ...prev, [key]: String(value) }))
  }, [])

  return (
    <AppContext.Provider value={{
      widgets, setWidgets, refreshWidgets,
      settings, setSettings, refreshSettings, updateSetting,
      notifications, setNotifications,
      loading,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
