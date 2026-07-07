import React from 'react'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'

const FolderIcon = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="w-full h-full">
    <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
  </svg>
)

export default function Step2File({ config, updateConfig, csv, onNext, onBack }) {
  const { pickFile, preview, columns, loading, error } = csv

  const handlePick = async () => {
    const path = await pickFile()
    if (path) {
      updateConfig({ csvPath: path })
    }
  }

  const handleContinue = () => {
    if (config.csvPath) onNext()
  }

  return (
    <div className="max-w-xl space-y-5 animate-fade-in">
      <div>
        <h2 className="text-lg font-semibold text-text-primary">Select CSV File</h2>
        <p className="text-sm text-text-muted mt-1">Choose the CSV file containing your tasks and deadlines</p>
      </div>

      {/* File picker */}
      <div
        id="csv-drop-zone"
        onClick={handlePick}
        className={`
          relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer
          transition-all duration-200 group
          ${config.csvPath
            ? 'border-brand-500/50 bg-brand-500/5'
            : 'border-white/10 hover:border-brand-500/40 hover:bg-white/3'
          }
        `}
      >
        {loading ? (
          <div className="flex flex-col items-center gap-3">
            <Spinner size="lg" />
            <p className="text-sm text-text-muted">Analyzing CSV file…</p>
          </div>
        ) : config.csvPath ? (
          <div className="space-y-2">
            <div className="w-10 h-10 mx-auto rounded-xl bg-brand-500/20 flex items-center justify-center text-brand-400">
              <span className="text-2xl">📄</span>
            </div>
            <p className="text-sm font-semibold text-text-primary">
              {config.csvPath.split(/[/\\]/).pop()}
            </p>
            <p className="text-xs text-text-muted truncate">{config.csvPath}</p>
            <p className="text-xs text-brand-400 mt-1">Click to change file</p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="w-12 h-12 mx-auto rounded-xl bg-white/5 flex items-center justify-center text-text-muted group-hover:text-brand-400 transition-colors">
              <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.5}>
                <path d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <p className="text-sm font-medium text-text-secondary">Click to browse for a CSV file</p>
            <p className="text-xs text-text-muted">Supports .csv and .tsv files</p>
          </div>
        )}
      </div>

      {error && (
        <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
          {error === 'FILE_NOT_FOUND' ? 'File not found or inaccessible.' : error}
        </div>
      )}

      {/* Preview table */}
      {preview && preview.rows?.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">CSV Preview</p>
            <span className="text-xs text-text-muted">{columns.length} columns detected</span>
          </div>
          <div className="rounded-xl overflow-hidden border border-white/8">
            <div className="overflow-x-auto max-h-48">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-white/5 border-b border-white/8">
                    {preview.headers.map((h) => (
                      <th key={h} className="px-3 py-2 text-left font-semibold text-text-secondary whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {preview.rows.slice(0, 5).map((row, i) => (
                    <tr key={i} className="border-b border-white/4 hover:bg-white/3">
                      {preview.headers.map((h) => (
                        <td key={h} className="px-3 py-2 text-text-secondary whitespace-nowrap max-w-32 truncate">
                          {row[h] || '—'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center gap-3 pt-2">
        <Button variant="secondary" onClick={onBack}>Back</Button>
        <Button disabled={!config.csvPath || loading} onClick={handleContinue}>
          Continue
        </Button>
      </div>
    </div>
  )
}
