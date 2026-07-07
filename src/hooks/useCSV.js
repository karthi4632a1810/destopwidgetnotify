import { useState, useCallback } from 'react'
import { csvService, dialogService } from '../services/ipcService'

export function useCSV() {
  const [csvPath, setCsvPath]       = useState(null)
  const [preview, setPreview]       = useState(null)
  const [columns, setColumns]       = useState([])
  const [suggestions, setSuggestions] = useState({})
  const [loading, setLoading]       = useState(false)
  const [error, setError]           = useState(null)

  const pickFile = useCallback(async () => {
    const result = await dialogService.openCSVFile()
    if (result.canceled || !result.filePaths?.length) return null

    const path = result.filePaths[0]
    setCsvPath(path)
    setError(null)

    setLoading(true)
    try {
      const [previewData, colData] = await Promise.all([
        csvService.preview(path),
        csvService.detectColumns(path),
      ])

      if (previewData.error) {
        setError(previewData.error)
        return null
      }

      setPreview(previewData)
      setColumns(colData.headers || [])
      setSuggestions(colData.suggestions || {})
      return path
    } catch (err) {
      setError(err.message)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  const loadFile = useCallback(async (path) => {
    setCsvPath(path)
    setError(null)
    setLoading(true)
    try {
      const [previewData, colData] = await Promise.all([
        csvService.preview(path),
        csvService.detectColumns(path),
      ])
      setPreview(previewData)
      setColumns(colData.headers || [])
      setSuggestions(colData.suggestions || {})
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  const parse = useCallback(async (path, options) => {
    setLoading(true)
    try {
      return await csvService.parse(path, options)
    } finally {
      setLoading(false)
    }
  }, [])

  const detectDateFormat = useCallback(async (samples) => {
    return csvService.detectDateFormat(samples)
  }, [])

  return {
    csvPath, setCsvPath,
    preview, columns, suggestions,
    loading, error,
    pickFile, loadFile, parse, detectDateFormat,
  }
}
