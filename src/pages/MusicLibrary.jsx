import React, { useState, useEffect } from 'react'
import { soundService } from '../services/ipcService'

export default function MusicLibrary() {
  const [sounds, setSounds] = useState([])
  const [playing, setPlaying] = useState(null)
  const [volume, setVolume]   = useState(0.7)
  const [loading, setLoading] = useState(true)

  const loadSounds = async () => {
    try {
      const list = await soundService.getList()
      setSounds(list || [])
    } catch (err) {
      console.error('Failed to load sounds:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSounds()
  }, [])

  const handlePlay = (soundId) => {
    if (playing === soundId) {
      soundService.stop()
      setPlaying(null)
    } else {
      setPlaying(soundId)
      soundService.play(soundId, volume)
      // Automatically reset playing state after 3 seconds
      setTimeout(() => setPlaying(null), 3000)
    }
  }

  const handleUpload = async () => {
    try {
      const result = await window.electronAPI.dialog.openFile({
        title: 'Select Custom Alarm Sound',
        filters: [
          { name: 'Audio Files', extensions: ['mp3', 'wav'] },
          { name: 'All Files', extensions: ['*'] }
        ],
        properties: ['openFile']
      })

      if (result.canceled || result.filePaths.length === 0) return

      const sourcePath = result.filePaths[0]
      const res = await soundService.upload(sourcePath)
      if (res.success) {
        await loadSounds()
      } else {
        alert(`Failed to import sound: ${res.error}`)
      }
    } catch (err) {
      console.error('Error importing file:', err)
    }
  }

  return (
    <div className="p-6 space-y-6 page-enter">
      <div>
        <h1 className="text-2xl font-bold text-text-primary tracking-tight">Music Library</h1>
        <p className="text-sm text-text-muted mt-1">Preview, select, and import sounds for widget notifications</p>
      </div>

      {/* Volume */}
      <div className="glass-sm rounded-2xl p-5 flex items-center gap-4">
        <span className="text-text-muted">🔈</span>
        <input
          type="range"
          id="music-volume"
          min="0" max="1" step="0.05"
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          className="flex-1 accent-brand-500"
        />
        <span className="text-text-muted">🔊</span>
        <span className="text-sm font-mono text-text-secondary w-12 text-right">
          {Math.round(volume * 100)}%
        </span>
      </div>

      {/* Sound grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-2 border-brand-500/20 border-t-brand-500 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {sounds.map((sound) => {
            // Determine icon
            let icon = '🎵'
            if (sound.id === 'bell') icon = '🔔'
            else if (sound.id === 'alarm') icon = '⏰'
            else if (sound.id === 'digital') icon = '📡'
            else if (sound.id === 'piano') icon = '🎹'
            else if (sound.id === 'success') icon = '✅'
            else if (sound.id === 'warning') icon = '⚠️'

            return (
              <button
                key={sound.id}
                id={`sound-${sound.id}`}
                onClick={() => handlePlay(sound.id)}
                className={`
                  glass-sm rounded-2xl p-5 text-left transition-all duration-200 group
                  hover:bg-white/8 hover:border-white/12 active:scale-98
                  ${playing === sound.id ? 'border-brand-500/50 bg-brand-500/10 shadow-glow-sm' : ''}
                `}
              >
                <div className="text-3xl mb-3">{icon}</div>
                <p className="text-sm font-semibold text-text-primary truncate">{sound.name}</p>
                <p className="text-xs text-text-muted mt-1 truncate">
                  {sound.isCustom ? 'Custom audio file' : 'Built-in synthesized tone'}
                </p>
                <div className="flex items-center gap-2 mt-3">
                  <div className={`w-2 h-2 rounded-full transition-all ${playing === sound.id ? 'bg-brand-400 animate-pulse' : 'bg-white/10'}`} />
                  <span className="text-2xs text-text-muted">
                    {playing === sound.id ? 'Playing…' : 'Click to preview'}
                  </span>
                </div>
              </button>
            )
          })}

          {/* Import/Upload Card */}
          <button
            onClick={handleUpload}
            className="border border-dashed border-white/10 hover:border-brand-500/40 hover:bg-brand-500/5 rounded-2xl p-5 text-left transition-all duration-200 flex flex-col items-center justify-center text-center group active:scale-98 min-h-36"
          >
            <div className="w-10 h-10 rounded-full bg-white/5 group-hover:bg-brand-500/10 flex items-center justify-center text-text-secondary group-hover:text-brand-400 transition-colors mb-3">
              <svg viewBox="0 0 16 16" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5}>
                <path d="M8 3v10M3 8h10" strokeLinecap="round" stroke="#a1a1aa" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-text-secondary group-hover:text-brand-400 transition-colors">Import Alarm</p>
            <p className="text-2xs text-text-muted mt-1 px-4">Supports .mp3 and .wav audio formats</p>
          </button>
        </div>
      )}

      <p className="text-xs text-text-muted">
        💡 Assign sounds to specific widgets from the Manage Widgets page.
      </p>
    </div>
  )
}
