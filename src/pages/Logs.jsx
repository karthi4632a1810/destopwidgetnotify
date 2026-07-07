import React, { useState, useEffect, useCallback } from 'react'
import { logService } from '../services/ipcService'
import Button from '../components/ui/Button'
import { formatDateTime } from '../utils/dateUtils'

const LEVELS = ['all', 'info', 'warn', 'error', 'debug']
const LEVEL_COLORS = {
  info:  'text-blue-400  bg-blue-500/10  border-blue-500/20',
  warn:  'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
  error: 'text-red-400   bg-red-500/10   border-red-500/20',
  debug: 'text-gray-400  bg-gray-500/10  border-gray-500/20',
}

export default function Logs() {
  const [logs, setLogs]     = useState([])
  const [level, setLevel]   = useState('all')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const data = await logService.getAll(level !== 'all' ? { level } : {})
    setLogs(data || [])
    setLoading(false)
  }, [level])

  useEffect(() => { load() }, [load])

  const clearLogs = async () => {
    await logService.clear()
    setLogs([])
  }

  const filtered = search
    ? logs.filter((l) => l.message.toLowerCase().includes(search.toLowerCase()) || l.category.toLowerCase().includes(search.toLowerCase()))
    : logs

  return (
    <div className="p-6 space-y-4 h-full flex flex-col page-enter">
      {/* Header */}
      <div className="flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">Application Logs</h1>
          <p className="text-sm text-text-muted mt-1">{filtered.length} entries</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={load}>Refresh</Button>
          <Button variant="ghost" onClick={clearLogs}>Clear</Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <div className="flex gap-1">
          {LEVELS.map((l) => (
            <button
              key={l}
              id={`log-filter-${l}`}
              onClick={() => setLevel(l)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                level === l ? 'bg-brand-500/20 text-brand-400' : 'text-text-muted hover:text-text-primary hover:bg-white/5'
              }`}
            >
              {l}
            </button>
          ))}
        </div>
        <input
          type="search"
          placeholder="Search logs…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input flex-1 py-1.5 text-xs"
        />
      </div>

      {/* Log list */}
      <div className="flex-1 overflow-y-auto rounded-xl border border-white/6 bg-white/2">
        {loading ? (
          <div className="flex items-center justify-center h-20">
            <div className="w-5 h-5 border-2 border-white/10 border-t-brand-400 rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex items-center justify-center h-20">
            <p className="text-sm text-text-muted">No log entries</p>
          </div>
        ) : (
          <div className="divide-y divide-white/4">
            {filtered.map((log, i) => (
              <div key={i} className="flex items-start gap-3 px-4 py-2.5 hover:bg-white/3 group">
                <span className={`flex-shrink-0 mt-0.5 text-2xs px-1.5 py-0.5 rounded border font-medium ${LEVEL_COLORS[log.level] || 'text-gray-400'}`}>
                  {log.level?.toUpperCase()}
                </span>
                <span className="flex-shrink-0 text-2xs text-text-muted w-14">[{log.category}]</span>
                <span className="flex-1 text-xs text-text-secondary font-mono selectable leading-relaxed">
                  {log.message}
                  {log.data && (
                    <span className="text-text-muted ml-2">{log.data}</span>
                  )}
                </span>
                <span className="flex-shrink-0 text-2xs text-text-muted opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  {formatDateTime(log.created_at)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
