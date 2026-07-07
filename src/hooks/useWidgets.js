import { useState, useCallback } from 'react'
import { useApp } from '../contexts/AppContext'
import { widgetService } from '../services/ipcService'

export function useWidgets() {
  const { widgets, setWidgets, refreshWidgets } = useApp()
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  const createWidget = useCallback(async (data) => {
    setLoading(true)
    setError(null)
    try {
      const result = await widgetService.create(data)
      if (!result.success) throw new Error(result.error)
      await refreshWidgets()
      // Open the widget window
      await widgetService.open(result.widget)
      return result.widget
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [refreshWidgets])

  const updateWidget = useCallback(async (id, data) => {
    setLoading(true)
    setError(null)
    try {
      const result = await widgetService.update(id, data)
      if (!result.success) throw new Error(result.error)
      await refreshWidgets()
      return result.widget
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [refreshWidgets])

  const deleteWidget = useCallback(async (id) => {
    setLoading(true)
    setError(null)
    try {
      await widgetService.close(id)
      const result = await widgetService.delete(id)
      if (!result.success) throw new Error(result.error)
      await refreshWidgets()
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [refreshWidgets])

  const openWidget = useCallback(async (widget) => {
    await widgetService.open(widget)
  }, [])

  const closeWidget = useCallback(async (id) => {
    await widgetService.close(id)
  }, [])

  return {
    widgets, loading, error,
    createWidget, updateWidget, deleteWidget,
    openWidget, closeWidget,
    refresh: refreshWidgets,
  }
}
