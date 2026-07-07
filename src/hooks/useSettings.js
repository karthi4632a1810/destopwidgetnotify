import { useApp } from '../contexts/AppContext'

export function useSettings() {
  const { settings, updateSetting, refreshSettings } = useApp()

  const getSetting = (key, fallback = null) => {
    const val = settings[key]
    if (val === undefined || val === null) return fallback
    // Parse boolean strings
    if (val === 'true')  return true
    if (val === 'false') return false
    // Parse number strings if they look numeric
    if (!isNaN(val) && val !== '') return Number(val)
    return val
  }

  return { settings, getSetting, updateSetting, refreshSettings }
}
